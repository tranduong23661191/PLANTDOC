import { create, isAxiosError } from "axios";

export const http = create({
  baseURL: process.env.EXPO_PUBLIC_API_URL ?? "",
  timeout: 10000,
});

export type User = {
  id: number | string;
  name: string;
  email: string;
  password?: string;
};

export type SafeUser = Omit<User, "password">;

// MockAPI trả 404 khi lọc không có kết quả, nên coi 404 là danh sách rỗng
export async function getList<T>(
  path: string,
  params?: Record<string, string | number>,
): Promise<T[]> {
  try {
    const { data } = await http.get<T[]>(path, { params });
    return Array.isArray(data) ? data : [];
  } catch (e) {
    if (isAxiosError(e) && e.response?.status === 404) return [];
    throw e;
  }
}

// MockAPI lọc theo "chứa chuỗi", nên phải so sánh chính xác lại ở đây
export async function findUserByEmail(email: string): Promise<User | null> {
  const target = email.trim().toLowerCase();
  const list = await getList<User>("/users", { email: target });
  return list.find((u) => u.email?.toLowerCase() === target) ?? null;
}

export async function findUserByCredentials(
  email: string,
  password: string,
): Promise<User | null> {
  const user = await findUserByEmail(email);
  return user && user.password === password ? user : null;
}

export async function createUser(body: {
  name: string;
  email: string;
  password: string;
}): Promise<User> {
  const { data } = await http.post<User>("/users", body);
  return data;
}

export function errorMessage(e: unknown): string {
  if (!process.env.EXPO_PUBLIC_API_URL) {
    return "Chưa cấu hình EXPO_PUBLIC_API_URL trong file .env.";
  }
  if (isAxiosError(e) && !e.response) {
    return "Không kết nối được máy chủ. Kiểm tra mạng và địa chỉ MockAPI trong .env.";
  }
  return e instanceof Error ? e.message : "Có lỗi xảy ra, thử lại sau";
}