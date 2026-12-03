import { fetchSpecies } from "@/api/species";
import { useQuery } from "@tanstack/react-query";

export function useSpecies() {
  return useQuery({
    queryKey: ["species"],
    queryFn: fetchSpecies,
    // Dữ liệu loại cây ít thay đổi, giữ cache lâu một chút
    staleTime: 1000 * 60 * 10,
  });
}
