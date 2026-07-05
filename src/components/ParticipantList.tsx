"use client";

import { useEffect, useState } from "react";
import { getParticipantSession } from "@/lib/participant-session";

export type ParticipantSummary = {
  id: string;
  name: string;
  busySlotCount?: number;
};

type ParticipantListProps = {
  groupId: string;
  participants: ParticipantSummary[];
};

export function ParticipantList({
  groupId,
  participants,
}: ParticipantListProps) {
  const [currentParticipantId, setCurrentParticipantId] = useState<
    string | null
  >(null);

  useEffect(() => {
    const session = getParticipantSession(groupId);
    if (session && participants.some((participant) => participant.id === session.id)) {
      setCurrentParticipantId(session.id);
    }
  }, [groupId, participants]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-foreground">Participants</h2>
        <span className="text-sm text-muted">
          {participants.length}{" "}
          {participants.length === 1 ? "person" : "people"}
        </span>
      </div>

      {participants.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
          No one has joined yet. Be the first to add your name below.
        </p>
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {participants.map((participant) => {
            const isCurrentUser = participant.id === currentParticipantId;

            return (
              <li
                key={participant.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <span className="text-sm font-medium text-foreground">
                    {participant.name}
                  </span>
                  {typeof participant.busySlotCount === "number" ? (
                    <p className="text-xs text-muted">
                      {participant.busySlotCount} busy time
                      {participant.busySlotCount === 1 ? "" : "s"}
                    </p>
                  ) : null}
                </div>
                {isCurrentUser ? (
                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                    You
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
