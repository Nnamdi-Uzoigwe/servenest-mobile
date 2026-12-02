import type { BookingStatus, BookingWindow, QuoteStatus } from "@/types/api";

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

// Customers can cancel until a technician is on the way. The server enforces the same rule.
export const CANCELLABLE: readonly BookingStatus[] = [
  "pending_review",
  "awaiting_quotation",
  "quote_sent",
  "awaiting_payment",
  "confirmed",
  "assigned",
];

// The groups on the Bookings tab. A null list means every booking.
export const BOOKING_TABS: {
  key: string;
  label: string;
  statuses: BookingStatus[] | null;
}[] = [
  { key: "all", label: "All", statuses: null },
  { key: "reply", label: "Needs reply", statuses: ["quote_sent"] },
  {
    key: "review",
    label: "In review",
    statuses: ["pending_review", "awaiting_quotation"],
  },
  { key: "payment", label: "Payment", statuses: ["awaiting_payment"] },
  {
    key: "active",
    label: "Active",
    statuses: ["confirmed", "assigned", "ongoing"],
  },
  { key: "done", label: "Completed", statuses: ["completed"] },
  { key: "closed", label: "Closed", statuses: ["cancelled", "rejected"] },
];

// The sentence shown at the top of a booking
export const STATUS_MESSAGE: Record<
  BookingStatus,
  { title: string; text: string }
> = {
  pending_review: {
    title: "We are reviewing your request",
    text: "You will see it move forward here as soon as it is approved.",
  },
  awaiting_quotation: {
    title: "Preparing your quote",
    text: "Your request is approved. We are working out the price and will send you a quote.",
  },
  quote_sent: {
    title: "Your quote is ready",
    text: "Look through it below, then accept or decline.",
  },
  awaiting_payment: {
    title: "Quote accepted",
    text: "Online payment is coming soon. We will tell you here when it opens.",
  },
  confirmed: {
    title: "Booking confirmed",
    text: "We will assign a technician and let you know here.",
  },
  assigned: {
    title: "Technician assigned",
    text: "Your technician will come in the time window you chose.",
  },
  ongoing: {
    title: "Work in progress",
    text: "Your technician is working on the job.",
  },
  completed: {
    title: "Job complete",
    text: "Thank you for choosing ServeNest.",
  },
  cancelled: {
    title: "Booking cancelled",
    text: "This booking is closed.",
  },
  rejected: {
    title: "We could not take this request",
    text: "You are welcome to send a new request.",
  },
};

export const QUOTE_LABEL: Record<QuoteStatus, string> = {
  sent: "Waiting for your reply",
  accepted: "Accepted",
  declined: "Declined",
  expired: "Expired",
  withdrawn: "Withdrawn",
};
