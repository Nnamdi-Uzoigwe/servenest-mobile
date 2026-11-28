import type { BookingStatus, BookingWindow } from "@/types/api";

// The same windows the server uses, in Nigerian time
export const WINDOWS: {
  value: BookingWindow;
  label: string;
  range: string;
  end: number;
}[] = [
  { value: "morning", label: "Morning", range: "8:00 AM to 12:00 PM", end: 12 },
  {
    value: "afternoon",
    label: "Afternoon",
    range: "12:00 PM to 4:00 PM",
    end: 16,
  },
  { value: "evening", label: "Evening", range: "4:00 PM to 7:00 PM", end: 19 },
];

export const MAX_DAYS_AHEAD = 60;

export const windowLabel = (value: BookingWindow) =>
  WINDOWS.find((w) => w.value === value)?.label ?? value;

export type StatusTone = "warning" | "info" | "success" | "danger" | "muted";

// What the customer reads, in plain words
export const STATUS_INFO: Record<
  BookingStatus,
  { label: string; tone: StatusTone }
> = {
  pending_review: { label: "Waiting for review", tone: "warning" },
  awaiting_quotation: { label: "Preparing your quote", tone: "warning" },
  quote_sent: { label: "Quote ready", tone: "info" },
  awaiting_payment: { label: "Awaiting payment", tone: "warning" },
  confirmed: { label: "Confirmed", tone: "success" },
  assigned: { label: "Technician assigned", tone: "success" },
  ongoing: { label: "In progress", tone: "info" },
  completed: { label: "Completed", tone: "success" },
  cancelled: { label: "Cancelled", tone: "muted" },
  rejected: { label: "Not accepted", tone: "danger" },
};
