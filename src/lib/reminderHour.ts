let hour = 9;

export function getReminderHour(): number {
  return hour;
}

export function setReminderHour(next: number): void {
  hour = Math.min(21, Math.max(5, Math.round(next)));
}
