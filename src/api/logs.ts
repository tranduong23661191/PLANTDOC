import type { Diagnosis } from "@/api/diagnosisJson";
import { toTime } from "@/api/plants";
import { http } from "@/lib/api";
import { storage } from "@/lib/storage";
import { isAxiosError } from "axios";

export type CareLogType = "watered" | "note" | "diagnosis";

export type CareLog = {
  id: string;
  plantId: string;
  userId?: string;
  type: CareLogType;
  note?: string;
  imageUrl?: string;
  aiResult?: Diagnosis;
  createdAt: string;
};

export type NewCareLog = {
  plantId: string;
  userId: string;
  type: CareLogType;
  note?: string;
  imageUrl?: string;
  aiResult?: Diagnosis;
  createdAt?: string;
};

const localKey = (plantId: string) => `care_logs:${plantId}`;

async function readLocal(plantId: string): Promise<CareLog[]> {
  const raw = await storage.get(localKey(plantId)).catch(() => null);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CareLog[]) : [];
  } catch {
    return [];
  }
}

async function writeLocal(plantId: string, logs: CareLog[]): Promise<void> {
  // Bỏ qua lỗi lưu (SecureStore có giới hạn dung lượng) để không chặn UI
  await storage.set(localKey(plantId), JSON.stringify(logs)).catch(() => {});
}

function sortNewestFirst(logs: CareLog[]): CareLog[] {
  return [...logs].sort((a, b) => toTime(b.createdAt) - toTime(a.createdAt));
}

function isMissingLogsResource(e: unknown): boolean {
  if (!isAxiosError(e)) return false;
  const status = e.response?.status;
  // MockAPI: GET resource lạ -> 404, POST resource lạ -> 400
  return status === 404 || status === 400;
}

export async function fetchLogs(plantId: string): Promise<CareLog[]> {
  try {
    const { data } = await http.get<CareLog[]>("/logs", { params: { plantId } });
    const list = Array.isArray(data) ? data : [];
    // MockAPI lọc theo chuỗi con nên lọc lại cho chính xác
    return sortNewestFirst(
      list.filter((l) => String(l.plantId) === String(plantId)),
    );
  } catch (e) {
    if (isMissingLogsResource(e)) return sortNewestFirst(await readLocal(plantId));
    throw e;
  }
}

export async function createLog(body: NewCareLog): Promise<CareLog> {
  const createdAt = body.createdAt ?? new Date().toISOString();

  try {
    const { data } = await http.post<CareLog>("/logs", { ...body, createdAt });
    return data;
  } catch (e) {
    if (!isMissingLogsResource(e)) throw e;

    // Chưa có resource /logs trên MockAPI -> lưu tạm trên máy
    const log: CareLog = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      plantId: body.plantId,
      userId: body.userId,
      type: body.type,
      note: body.note,
      imageUrl: body.imageUrl,
      aiResult: body.aiResult,
      createdAt,
    };
    const current = await readLocal(body.plantId);
    await writeLocal(body.plantId, sortNewestFirst([log, ...current]));
    return log;
  }
}
