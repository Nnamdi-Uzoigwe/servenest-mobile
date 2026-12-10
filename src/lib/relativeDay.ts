import { addDays, formatDate, lagosNow } from "@/lib/lagosTime";

export function relativeDay(
  date: string,
): "Overdue" | "Today" | "Tomorrow" | null {
  const today = lagosNow().date;

  if (date < today) return "Overdue";
  if (date === today) return "Today";
  if (date === addDays(today, 1)) return "Tomorrow";
  return null;
}

// "Today", "Tomorrow", or "Tue 3 Dec"
export function dayText(date: string): string {
  const day = relativeDay(date);
  return day === "Today" || day === "Tomorrow" ? day : formatDate(date);
}
