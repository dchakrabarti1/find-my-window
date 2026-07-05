import type { GroupTimeBounds } from "@/lib/validation/busy-slot";

export function toIsoDateString(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function toGroupTimeBounds(group: {
  startDate: Date;
  endDate: Date;
  dayStart: string;
  dayEnd: string;
}): GroupTimeBounds {
  return {
    startDate: toIsoDateString(group.startDate),
    endDate: toIsoDateString(group.endDate),
    dayStart: group.dayStart,
    dayEnd: group.dayEnd,
  };
}
