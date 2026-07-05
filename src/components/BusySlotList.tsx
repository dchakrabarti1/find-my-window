"use client";

import { formatBusySlotRange } from "@/lib/busy-slot-format";
import type { BusySlotRecord } from "@/types/busy-slot";
import { Button } from "@/components/ui/Button";

type BusySlotListProps = {
  busySlots: BusySlotRecord[];
  deletingId: string | null;
  onDelete: (busySlotId: string) => void;
};

export function BusySlotList({
  busySlots,
  deletingId,
  onDelete,
}: BusySlotListProps) {
  if (busySlots.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
        No busy times added yet. Add your unavailable intervals below.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border rounded-lg border border-border">
      {busySlots.map((slot) => {
        const startTime = new Date(slot.startTime);
        const endTime = new Date(slot.endTime);

        return (
          <li
            key={slot.id}
            className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="text-sm text-foreground">
              {formatBusySlotRange(startTime, endTime)}
            </span>
            <Button
              type="button"
              variant="secondary"
              className="w-full sm:w-auto"
              isLoading={deletingId === slot.id}
              loadingText="Removing..."
              onClick={() => onDelete(slot.id)}
            >
              Remove
            </Button>
          </li>
        );
      })}
    </ul>
  );
}
