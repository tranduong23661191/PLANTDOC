import { getList, http } from "@/lib/api";
import { isAxiosError } from "axios";

export type Plant = {
  id: number | string;
  userId: number | string;
  name: string;
  species?: string;
  location?: string;
  wateringDays?: number | string;
  note?: string;
  imageUrl?: string;
  condition?: string;
  lastWatered?: string;
  createdAt?: string | number;
};

export type NewPlant = {
  userId: string;
  name: string;
  species: string;
  location: string;
  wateringDays: number;
  imageUrl: string;
  condition: string;
};

// Đổi createdAt (chuỗi ngày, số giây hoặc mili giây) thành mili giây; 0 nếu không đọc được
export function toTime(v?: string | number): number {
  if (v == null || v === "") return 0;
  const n = Number(v);
  if (!isNaN(n)) return n < 1e12 ? n * 1000 : n;
  const t = new Date(v).getTime();
  return isNaN(t) ? 0 : t;
}

export async function fetchPlants(userId: number | string): Promise<Plant[]> {
  const list = await getList<Plant>("/plants", { userId });

  // Lọc chính xác lại (MockAPI lọc theo chuỗi con: userId "1" khớp cả "10", "11")
  return list
    .filter((p) => String(p.userId) === String(userId))
    .sort((a, b) => toTime(b.createdAt) - toTime(a.createdAt));
}

// MockAPI trả 404 khi không có cây với id đó => coi là null
export async function fetchPlant(id: string): Promise<Plant | null> {
  try {
    const { data } = await http.get<Plant>(`/plants/${encodeURIComponent(id)}`);
    return data;
  } catch (e) {
    if (isAxiosError(e) && e.response?.status === 404) return null;
    throw e;
  }
}

export async function createPlant(body: NewPlant): Promise<Plant> {
  const { data } = await http.post<Plant>("/plants", body);
  return data;
}

// Gửi cả đối tượng cây (đã gộp thay đổi) để không phụ thuộc cách PUT của server
export async function updatePlant(plant: Plant): Promise<Plant> {
  const { data } = await http.put<Plant>(
    `/plants/${encodeURIComponent(String(plant.id))}`,
    plant,
  );
  return data;
}

export async function deletePlant(id: number | string): Promise<void> {
  await http.delete(`/plants/${encodeURIComponent(String(id))}`);
}