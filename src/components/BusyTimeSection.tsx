"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { BusySlotList } from "@/components/BusySlotList";
import { BusyTimeForm } from "@/components/BusyTimeForm";
import { Card } from "@/components/ui/Card";
import { getParticipantSession } from "@/lib/participant-session";
import type { BusySlotInput, GroupTimeBounds } from "@/lib/validation/busy-slot";
import type { BusySlotRecord } from "@/types/busy-slot";

type BusyTimeSectionProps = {
  groupId: string;
  bounds: GroupTimeBounds;
};

type ParticipantSession = {
  id: string;
  name: string;
};

export function BusyTimeSection({ groupId, bounds }: BusyTimeSectionProps) {
  const router = useRouter();
  const [participant, setParticipant] = useState<ParticipantSession | null>(null);
  const [busySlots, setBusySlots] = useState<BusySlotRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadBusySlots = useCallback(
    async (participantId: string) => {
      setLoadError(null);

      try {
        const response = await fetch(
          `/api/groups/${groupId}/participants/${participantId}/busy-slots`,
        );
        const data = (await response.json()) as {
          busySlots?: BusySlotRecord[];
          error?: string;
        };

        if (!response.ok) {
          setLoadError(data.error ?? "Unable to load busy times.");
          setBusySlots([]);
          return;
        }

        setBusySlots(data.busySlots ?? []);
      } catch {
        setLoadError("Network error while loading busy times.");
        setBusySlots([]);
      }
    },
    [groupId],
  );

  const syncParticipant = useCallback(async () => {
    const session = getParticipantSession(groupId);
    setParticipant(session);

    if (!session) {
      setBusySlots([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    await loadBusySlots(session.id);
    setIsLoading(false);
  }, [groupId, loadBusySlots]);

  useEffect(() => {
    void syncParticipant();

    function handleParticipantUpdated(event: Event) {
      const customEvent = event as CustomEvent<{ groupId: string }>;
      if (customEvent.detail.groupId === groupId) {
        void syncParticipant();
      }
    }

    window.addEventListener("wnm:participant-updated", handleParticipantUpdated);
    return () => {
      window.removeEventListener("wnm:participant-updated", handleParticipantUpdated);
    };
  }, [groupId, syncParticipant]);

  async function handleAddBusyTime(input: BusySlotInput): Promise<boolean> {
    if (!participant) {
      return false;
    }

    try {
      const response = await fetch(
        `/api/groups/${groupId}/participants/${participant.id}/busy-slots`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        },
      );

      const data = (await response.json()) as {
        busySlot?: BusySlotRecord;
        errors?: { form?: string };
        error?: string;
      };

      if (!response.ok) {
        setLoadError(
          data.errors?.form ?? data.error ?? "Unable to save busy time.",
        );
        return false;
      }

      if (data.busySlot) {
        setBusySlots((current) =>
          [...current, data.busySlot!].sort(
            (left, right) =>
              new Date(left.startTime).getTime() -
              new Date(right.startTime).getTime(),
          ),
        );
      } else {
        await loadBusySlots(participant.id);
      }

      setLoadError(null);
      router.refresh();
      return true;
    } catch {
      setLoadError("Network error while saving busy time.");
      return false;
    }
  }

  async function handleDelete(busySlotId: string) {
    if (!participant) {
      return;
    }

    setDeletingId(busySlotId);
    setLoadError(null);

    try {
      const response = await fetch(
        `/api/groups/${groupId}/participants/${participant.id}/busy-slots/${busySlotId}`,
        { method: "DELETE" },
      );

      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setLoadError(data.error ?? "Unable to delete busy time.");
        return;
      }

      setBusySlots((current) => current.filter((slot) => slot.id !== busySlotId));
      router.refresh();
    } catch {
      setLoadError("Network error while deleting busy time.");
    } finally {
      setDeletingId(null);
    }
  }

  if (!participant) {
    return (
      <Card className="space-y-2">
        <h2 className="text-lg font-semibold text-foreground">Your busy times</h2>
        <p className="text-sm leading-6 text-muted">
          Join the group first to add the times when you&apos;re unavailable.
        </p>
      </Card>
    );
  }

  return (
    <Card className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-foreground">Your busy times</h2>
        <p className="text-sm leading-6 text-muted">
          Add one or more intervals when you can&apos;t meet as{" "}
          <span className="font-medium text-foreground">{participant.name}</span>.
        </p>
      </div>

      {loadError ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {loadError}
        </div>
      ) : null}

      {isLoading ? (
        <p className="text-sm text-muted">Loading busy times...</p>
      ) : (
        <BusySlotList
          busySlots={busySlots}
          deletingId={deletingId}
          onDelete={handleDelete}
        />
      )}

      <BusyTimeForm bounds={bounds} onSubmit={handleAddBusyTime} />
    </Card>
  );
}
