import { toIsoDateString } from "@/lib/group-bounds";
import {
  type Interval,
  clipInterval,
  mergeIntervals,
} from "@/lib/scheduling/intervals";
import type {
  MeetingSuggestion,
  ParticipantAvailability,
  SchedulingInput,
  SchedulingResult,
} from "@/lib/scheduling/types";

const MS_PER_MINUTE = 60_000;

type TimeParts = { hours: number; minutes: number };

function parseTimeParts(value: string): TimeParts {
  const [hours, minutes] = value.split(":").map(Number);
  return { hours, minutes };
}

/**
 * Every UTC calendar date from start to end, inclusive.
 */
function eachUtcDate(start: Date, end: Date): Date[] {
  const dates: Date[] = [];
  const cursor = new Date(
    Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()),
  );
  const last = Date.UTC(
    end.getUTCFullYear(),
    end.getUTCMonth(),
    end.getUTCDate(),
  );

  while (cursor.getTime() <= last) {
    dates.push(new Date(cursor.getTime()));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return dates;
}

type ParticipantDayBusy = {
  id: string;
  intervals: Interval[];
};

type DaySegment = {
  start: number;
  end: number;
  availableIds: string[];
  busyIds: string[];
};

/**
 * Compute ranked meeting suggestions for a group.
 *
 * For each day in the group's date range, busy intervals from every
 * participant are clipped to the daily meeting window and merged. The day is
 * then split at every busy-interval boundary into segments where the set of
 * available participants is constant. Adjacent segments with the same
 * available set are merged into a single window.
 *
 * Windows are ranked by:
 *   1. Highest participant availability
 *   2. Longest duration
 *   3. Earliest start
 */
export function computeSchedule(input: SchedulingInput): SchedulingResult {
  const totalParticipants = input.participants.length;
  const { hours: startHours, minutes: startMinutes } = parseTimeParts(
    input.dayStart,
  );
  const { hours: endHours, minutes: endMinutes } = parseTimeParts(input.dayEnd);

  const suggestions: MeetingSuggestion[] = [];
  const busyMinutesById = new Map<string, number>();
  input.participants.forEach((participant) => {
    busyMinutesById.set(participant.id, 0);
  });

  let totalWindowMinutes = 0;

  for (const date of eachUtcDate(input.startDate, input.endDate)) {
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth();
    const day = date.getUTCDate();
    const windowStart = Date.UTC(year, month, day, startHours, startMinutes);
    const windowEnd = Date.UTC(year, month, day, endHours, endMinutes);

    if (windowEnd <= windowStart) {
      continue;
    }

    totalWindowMinutes += (windowEnd - windowStart) / MS_PER_MINUTE;

    const participantBusy: ParticipantDayBusy[] = input.participants.map(
      (participant) => {
        const clipped: Interval[] = [];

        for (const slot of participant.busySlots) {
          const interval = clipInterval(
            { start: slot.startTime.getTime(), end: slot.endTime.getTime() },
            windowStart,
            windowEnd,
          );
          if (interval) {
            clipped.push(interval);
          }
        }

        const intervals = mergeIntervals(clipped);
        const busyMinutes = intervals.reduce(
          (total, interval) =>
            total + (interval.end - interval.start) / MS_PER_MINUTE,
          0,
        );
        busyMinutesById.set(
          participant.id,
          (busyMinutesById.get(participant.id) ?? 0) + busyMinutes,
        );

        return { id: participant.id, intervals };
      },
    );

    const boundaries = collectBoundaries(participantBusy, windowStart, windowEnd);
    const segments = buildSegments(participantBusy, boundaries);

    for (const segment of mergeAdjacentSegments(segments)) {
      const availableCount = segment.availableIds.length;
      if (availableCount === 0) {
        continue;
      }

      suggestions.push({
        date: toIsoDateString(date),
        start: new Date(segment.start),
        end: new Date(segment.end),
        durationMinutes: Math.round(
          (segment.end - segment.start) / MS_PER_MINUTE,
        ),
        availableCount,
        totalParticipants,
        availableParticipantIds: segment.availableIds,
        busyParticipantIds: segment.busyIds,
      });
    }
  }

  suggestions.sort((left, right) => {
    if (right.availableCount !== left.availableCount) {
      return right.availableCount - left.availableCount;
    }
    if (right.durationMinutes !== left.durationMinutes) {
      return right.durationMinutes - left.durationMinutes;
    }
    return left.start.getTime() - right.start.getTime();
  });

  const roundedWindowMinutes = Math.round(totalWindowMinutes);
  const participantAvailability: ParticipantAvailability[] =
    input.participants.map((participant) => {
      const busyMinutes = Math.round(busyMinutesById.get(participant.id) ?? 0);
      return {
        id: participant.id,
        name: participant.name,
        busyMinutes,
        freeMinutes: Math.max(0, roundedWindowMinutes - busyMinutes),
      };
    });

  return {
    totalParticipants,
    totalWindowMinutes: roundedWindowMinutes,
    bestAvailableCount: suggestions[0]?.availableCount ?? 0,
    suggestions,
    participantAvailability,
  };
}

function collectBoundaries(
  participantBusy: ParticipantDayBusy[],
  windowStart: number,
  windowEnd: number,
): number[] {
  const boundaries = new Set<number>([windowStart, windowEnd]);

  for (const participant of participantBusy) {
    for (const interval of participant.intervals) {
      if (interval.start > windowStart && interval.start < windowEnd) {
        boundaries.add(interval.start);
      }
      if (interval.end > windowStart && interval.end < windowEnd) {
        boundaries.add(interval.end);
      }
    }
  }

  return [...boundaries].sort((left, right) => left - right);
}

function buildSegments(
  participantBusy: ParticipantDayBusy[],
  boundaries: number[],
): DaySegment[] {
  const segments: DaySegment[] = [];

  for (let index = 0; index < boundaries.length - 1; index += 1) {
    const start = boundaries[index];
    const end = boundaries[index + 1];
    if (end <= start) {
      continue;
    }

    const midpoint = (start + end) / 2;
    const availableIds: string[] = [];
    const busyIds: string[] = [];

    for (const participant of participantBusy) {
      const isBusy = participant.intervals.some(
        (interval) => interval.start <= midpoint && midpoint < interval.end,
      );
      if (isBusy) {
        busyIds.push(participant.id);
      } else {
        availableIds.push(participant.id);
      }
    }

    segments.push({ start, end, availableIds, busyIds });
  }

  return segments;
}

function mergeAdjacentSegments(segments: DaySegment[]): DaySegment[] {
  const merged: DaySegment[] = [];

  for (const segment of segments) {
    const last = merged[merged.length - 1];

    if (
      last &&
      last.end === segment.start &&
      last.busyIds.join(",") === segment.busyIds.join(",")
    ) {
      last.end = segment.end;
    } else {
      merged.push({
        start: segment.start,
        end: segment.end,
        availableIds: [...segment.availableIds],
        busyIds: [...segment.busyIds],
      });
    }
  }

  return merged;
}
