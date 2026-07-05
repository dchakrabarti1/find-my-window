import { formatDate, formatTime } from "@/lib/format";
import { toTimeInputValue, toIsoDateString } from "@/lib/validation/busy-slot";

export function formatBusySlotRange(startTime: Date, endTime: Date): string {
  const dateLabel = formatDate(startTime);
  const startLabel = formatTime(toTimeInputValue(startTime));
  const endLabel = formatTime(toTimeInputValue(endTime));
  return `${dateLabel}, ${startLabel} – ${endLabel}`;
}

export function formatBusySlotDateKey(date: Date): string {
  return toIsoDateString(date);
}
