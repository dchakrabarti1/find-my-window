import { computeSchedule } from "@/lib/scheduling";
import type { SchedulingParticipant } from "@/lib/scheduling";

let failures = 0;

function assert(label: string, condition: boolean) {
  if (condition) {
    console.log(`  ok   ${label}`);
  } else {
    failures += 1;
    console.error(`  FAIL ${label}`);
  }
}

function utc(year: number, month: number, day: number, hour = 0, minute = 0) {
  return new Date(Date.UTC(year, month - 1, day, hour, minute));
}

console.log("Scenario 1: two participants, single day");
{
  const participants: SchedulingParticipant[] = [
    {
      id: "a",
      name: "Alice",
      busySlots: [{ startTime: utc(2026, 6, 15, 9, 0), endTime: utc(2026, 6, 15, 11, 0) }],
    },
    {
      id: "b",
      name: "Bob",
      busySlots: [{ startTime: utc(2026, 6, 15, 10, 0), endTime: utc(2026, 6, 15, 12, 0) }],
    },
  ];

  const result = computeSchedule({
    startDate: utc(2026, 6, 15),
    endDate: utc(2026, 6, 15),
    dayStart: "09:00",
    dayEnd: "17:00",
    participants,
  });

  const best = result.suggestions[0];
  assert("best window has everyone available", best.availableCount === 2);
  assert("best window starts at 12:00", best.start.getTime() === utc(2026, 6, 15, 12, 0).getTime());
  assert("best window ends at 17:00", best.end.getTime() === utc(2026, 6, 15, 17, 0).getTime());
  assert("best window is 300 minutes", best.durationMinutes === 300);
  assert(
    "exactly one full-availability window",
    result.suggestions.filter((s) => s.availableCount === 2).length === 1,
  );
  assert("no zero-availability windows are returned", result.suggestions.every((s) => s.availableCount > 0));
  assert("bestAvailableCount is 2", result.bestAvailableCount === 2);

  const alice = result.participantAvailability.find((p) => p.id === "a")!;
  assert("Alice busy 120 minutes", alice.busyMinutes === 120);
  assert("Alice free 360 minutes", alice.freeMinutes === 360);
}

console.log("Scenario 2: overlapping intervals for one participant are merged");
{
  const result = computeSchedule({
    startDate: utc(2026, 6, 15),
    endDate: utc(2026, 6, 15),
    dayStart: "09:00",
    dayEnd: "17:00",
    participants: [
      {
        id: "a",
        name: "Alice",
        busySlots: [
          { startTime: utc(2026, 6, 15, 9, 0), endTime: utc(2026, 6, 15, 11, 0) },
          { startTime: utc(2026, 6, 15, 10, 0), endTime: utc(2026, 6, 15, 12, 0) },
        ],
      },
    ],
  });

  const alice = result.participantAvailability.find((p) => p.id === "a")!;
  assert("merged busy time is 180 minutes (not 240)", alice.busyMinutes === 180);
  const first = result.suggestions[0];
  assert("single free window from 12:00", first.start.getTime() === utc(2026, 6, 15, 12, 0).getTime());
  assert("single free window until 17:00", first.end.getTime() === utc(2026, 6, 15, 17, 0).getTime());
}

console.log("Scenario 3: multiple days, ranking by count then duration then date");
{
  const result = computeSchedule({
    startDate: utc(2026, 6, 15),
    endDate: utc(2026, 6, 16),
    dayStart: "09:00",
    dayEnd: "17:00",
    participants: [
      {
        id: "a",
        name: "Alice",
        busySlots: [{ startTime: utc(2026, 6, 15, 9, 0), endTime: utc(2026, 6, 15, 17, 0) }],
      },
      {
        id: "b",
        name: "Bob",
        busySlots: [{ startTime: utc(2026, 6, 16, 9, 0), endTime: utc(2026, 6, 16, 10, 0) }],
      },
    ],
  });

  const best = result.suggestions[0];
  assert("top window has both available on day 2", best.availableCount === 2);
  assert("top window is on 2026-06-16", best.date === "2026-06-16");
  assert("top window starts at 10:00", best.start.getTime() === utc(2026, 6, 16, 10, 0).getTime());
  assert(
    "day-1 windows only ever have 1 available",
    result.suggestions
      .filter((s) => s.date === "2026-06-15")
      .every((s) => s.availableCount === 1),
  );
}

console.log("Scenario 4: no participants yields no suggestions");
{
  const result = computeSchedule({
    startDate: utc(2026, 6, 15),
    endDate: utc(2026, 6, 15),
    dayStart: "09:00",
    dayEnd: "17:00",
    participants: [],
  });
  assert("no suggestions", result.suggestions.length === 0);
  assert("bestAvailableCount is 0", result.bestAvailableCount === 0);
}

if (failures > 0) {
  console.error(`\n${failures} assertion(s) failed.`);
  process.exit(1);
}

console.log("\nAll scheduling assertions passed.");
