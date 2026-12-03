import { uploadImage } from "@/api/cloudinary";
import { deletePlant, updatePlant, type Plant } from "@/api/plants";
import type { PlantFormValues } from "@/components/PlantForm";
import { cancelWateringReminder } from "@/lib/notifications";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useUpdatePlant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ plant, values }: { plant: Plant; values: PlantFormValues }) => {
      // Chọn ảnh mới thì upload, không thì giữ ảnh cũ
      const imageUrl = values.image
        ? await uploadImage(values.image)
        : (plant.imageUrl ?? "");

      return updatePlant({
        ...plant,
        name: values.name,
        species: values.species,
        location: values.location,
        wateringDays: values.wateringDays,
        imageUrl,
        condition: values.condition,
      });
    },
    onSuccess: async (updated) => {
      // Cập nhật ngay màn chi tiết + danh sách (màn Lịch dựa vào danh sách)
      queryClient.setQueryData(["plant", String(updated.id)], updated);
      queryClient.setQueriesData<Plant[]>({ queryKey: ["plants"] }, (old) =>
        old?.map((p) => (String(p.id) === String(updated.id) ? updated : p)),
      );
      await queryClient.invalidateQueries({ queryKey: ["plants"] });
    },
  });
}

export function useDeletePlant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number | string) => deletePlant(id),
    onSuccess: async (_data, id) => {
      // Gỡ cache chi tiết để màn hình không nháy "Không tìm thấy cây này"
      queryClient.removeQueries({ queryKey: ["plant", String(id)] });
      await cancelWateringReminder(String(id));
      await queryClient.invalidateQueries({ queryKey: ["plants"] });
    },
  });
}