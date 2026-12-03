import { SPECIES_SEED, type Species } from "@/data/species";
import { getList } from "@/lib/api";

// Ưu tiên lấy từ API; nếu server chưa có resource /species thì dùng dữ liệu mẫu
export async function fetchSpecies(): Promise<Species[]> {
  const list = await getList<Species>("/species");
  return list.length > 0 ? list : SPECIES_SEED;
}
