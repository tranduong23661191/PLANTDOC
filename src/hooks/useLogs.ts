import { uploadImage, type PickedImage } from "@/api/cloudinary";
import type { Diagnosis } from "@/api/diagnosisJson";
import { createLog, fetchLogs, type CareLog } from "@/api/logs";
import { updatePlant, type Plant } from "@/api/plants";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useLogs(plantId: string | undefined) {
  return useQuery({
    queryKey: ["logs", plantId],
    queryFn: () => fetchLogs(plantId as string),
    enabled: !!plantId,
  });
}

export type CreateLogInput = {
  plantId: string;
  userId: string;
  note: string;
  image: PickedImage | null;
};

export function useCreateLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateLogInput): Promise<CareLog> => {
      const imageUrl = input.image ? await uploadImage(input.image) : "";
      return createLog({
        plantId: input.plantId,
        userId: input.userId,
        type: "note",
        note: input.note,
        imageUrl,
      });
    },
    onSuccess: (_data, input) =>
      queryClient.invalidateQueries({ queryKey: ["logs", input.plantId] }),
  });
}

export function useSaveDiagnosis() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      plant,
      result,
      image,
    }: {
      plant: Plant;
      result: Diagnosis;
      image: PickedImage | null;
    }) => {
      let imageUrl = "";
      if (image) {
        try {
          imageUrl = await uploadImage(image);
        } catch {
          imageUrl = "";
        }
      }
      const log = await createLog({
        plantId: String(plant.id),
        userId: String(plant.userId),
        type: "diagnosis",
        note: result.disease,
        imageUrl,
        aiResult: result,
      });
      const updated =
        result.severity === "high"
          ? await updatePlant({ ...plant, condition: "sick" })
          : plant;
      return { log, updated };
    },
    onSuccess: async ({ updated }) => {
      queryClient.setQueryData(["plant", String(updated.id)], updated);
      queryClient.setQueriesData<Plant[]>({ queryKey: ["plants"] }, (old) =>
        old?.map((p) => (String(p.id) === String(updated.id) ? updated : p)),
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["plants"] }),
        queryClient.invalidateQueries({ queryKey: ["logs", String(updated.id)] }),
      ]);
    },
  });
}

// Bấm "Đã tưới nước": tạo log + cập nhật lastWatered của cây
export function useWaterPlant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ plant }: { plant: Plant }) => {
      const now = new Date().toISOString();
      const log = await createLog({
        plantId: String(plant.id),
        userId: String(plant.userId),
        type: "watered",
        note: "Đã tưới nước",
        createdAt: now,
      });
      const updated = await updatePlant({ ...plant, lastWatered: now });
      return { log, updated };
    },
    onSuccess: async ({ updated }) => {
      queryClient.setQueryData(["plant", String(updated.id)], updated);
      // Cập nhật ngay danh sách để màn Lịch đổi trạng thái, không chờ refetch
      queryClient.setQueriesData<Plant[]>({ queryKey: ["plants"] }, (old) =>
        old?.map((p) => (String(p.id) === String(updated.id) ? updated : p)),
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["plants"] }),
        queryClient.invalidateQueries({ queryKey: ["logs", String(updated.id)] }),
      ]);
    },
  });
}
