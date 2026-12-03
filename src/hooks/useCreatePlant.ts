import { uploadImage, type PickedImage } from "@/api/cloudinary";
import { createPlant } from "@/api/plants";
import { useAuth } from "@/context/AuthContext";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export type NewPlantInput = {
  name: string;
  species: string;
  location: string;
  wateringDays: number;
  condition: string;
  image: PickedImage | null;
};

export function useCreatePlant() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (input: NewPlantInput) => {
      if (!user) throw new Error("Bạn chưa đăng nhập");

      // Bước 1: upload ảnh (nếu có) lấy link; bước 2: tạo cây với link đó
      const imageUrl = input.image ? await uploadImage(input.image) : "";

      return createPlant({
        userId: String(user.id),
        name: input.name,
        species: input.species,
        location: input.location,
        wateringDays: input.wateringDays,
        imageUrl,
        condition: input.condition,
      });
    },
    // Trả về promise để mutation chờ danh sách tải lại xong
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["plants"] }),
  });
}