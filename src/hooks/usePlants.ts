import { fetchPlant, fetchPlants, type Plant } from "@/api/plants";
import { useAuth } from "@/context/AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export function usePlants() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["plants", user?.id],
    queryFn: () => fetchPlants(user!.id),
    enabled: !!user,
  });
}

export function usePlant(id: string | undefined) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: ["plant", id],
    queryFn: () => fetchPlant(id as string),
    enabled: !!id && !!user,
    // Có sẵn trong danh sách thì hiện ngay, rồi tải lại ở nền để cập nhật
    initialData: () =>
      queryClient
        .getQueryData<Plant[]>(["plants", user?.id])
        ?.find((p) => String(p.id) === id),
  });
}