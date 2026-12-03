import { toTime, type Plant } from "@/api/plants";
import { getReminderHour } from "@/lib/reminderHour";

export type ScheduleBucket = "overdue" | "today" | "upcoming";

export type PlantSchedule = {
  plant: Plant;
  due: Date; // 00:00 ngày đến hạn (giờ máy)
  dueTime: number;
  bucket: ScheduleBucket;
  daysDiff: number; // <0: quá hạn, 0: hôm nay, >0: sắp tới
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

// Ngày tưới kế tiếp = ngày của lastWatered + wateringDays.
// Chưa từng tưới thì tính từ ngày thêm cây (createdAt).
export function nextWateringDate(plant: Plant): Date | null {
  const days = Math.round(Number(plant.wateringDays));
  if (!Number.isFinite(days) || days < 1) return null;

  const base = toTime(plant.lastWatered) || toTime(plant.createdAt);
  if (!base) return null;

  const d = new Date(base);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
}

export function getPlantSchedule(plant: Plant, now: Date = new Date()): PlantSchedule | null {
  const due = nextWateringDate(plant);
  if (!due) return null;

  const today = startOfDay(now);
  const daysDiff = Math.round((due.getTime() - today.getTime()) / DAY_MS);
  const bucket: ScheduleBucket =
    daysDiff < 0 ? "overdue" : daysDiff === 0 ? "today" : "upcoming";

  return { plant, due, dueTime: due.getTime(), bucket, daysDiff };
}

// Giờ nhắc lấy từ Cài đặt (mặc định 9:00) vào ngày đến hạn.
// Nếu giờ đó đã qua thì dời sang cùng giờ của sáng hôm sau.
export function wateringReminderTime(due: Date, now: Date = new Date()): Date {
  const hour = getReminderHour();
  const target = new Date(due);
  target.setHours(hour, 0, 0, 0);
  if (target.getTime() > now.getTime()) return target;

  const next = startOfDay(now);
  next.setDate(next.getDate() + 1);
  next.setHours(hour, 0, 0, 0);
  return next;
}
