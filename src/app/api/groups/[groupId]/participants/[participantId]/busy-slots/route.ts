import { NextResponse } from "next/server";
import { toGroupTimeBounds } from "@/lib/group-bounds";
import { prisma } from "@/lib/prisma";
import { validateBusySlotInput } from "@/lib/validation/busy-slot";

type RouteContext = {
  params: Promise<{ groupId: string; participantId: string }>;
};

async function getParticipantContext(groupId: string, participantId: string) {
  return prisma.participant.findFirst({
    where: {
      id: participantId,
      groupId,
    },
    include: {
      group: {
        select: {
          startDate: true,
          endDate: true,
          dayStart: true,
          dayEnd: true,
        },
      },
    },
  });
}

export async function GET(_request: Request, context: RouteContext) {
  const { groupId, participantId } = await context.params;

  try {
    const participant = await getParticipantContext(groupId, participantId);

    if (!participant) {
      return NextResponse.json({ error: "Participant not found." }, { status: 404 });
    }

    const busySlots = await prisma.busySlot.findMany({
      where: { participantId },
      orderBy: [{ startTime: "asc" }, { endTime: "asc" }],
      select: {
        id: true,
        startTime: true,
        endTime: true,
      },
    });

    return NextResponse.json({ busySlots });
  } catch (error) {
    console.error("Failed to fetch busy slots:", error);
    return NextResponse.json(
      { error: "Unable to load busy times. Please try again." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request, context: RouteContext) {
  const { groupId, participantId } = await context.params;

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const input =
    typeof body === "object" && body !== null
      ? {
          date: String((body as Record<string, unknown>).date ?? ""),
          startTime: String((body as Record<string, unknown>).startTime ?? ""),
          endTime: String((body as Record<string, unknown>).endTime ?? ""),
        }
      : { date: "", startTime: "", endTime: "" };

  try {
    const participant = await getParticipantContext(groupId, participantId);

    if (!participant) {
      return NextResponse.json({ error: "Participant not found." }, { status: 404 });
    }

    const bounds = toGroupTimeBounds(participant.group);
    const result = validateBusySlotInput(input, bounds);

    if (!result.success) {
      return NextResponse.json({ errors: result.errors }, { status: 400 });
    }

    const busySlot = await prisma.busySlot.create({
      data: {
        participantId,
        startTime: result.data.startTime,
        endTime: result.data.endTime,
      },
      select: {
        id: true,
        startTime: true,
        endTime: true,
      },
    });

    return NextResponse.json({ busySlot }, { status: 201 });
  } catch (error) {
    console.error("Failed to create busy slot:", error);
    return NextResponse.json(
      { error: "Unable to save busy time. Please try again." },
      { status: 500 },
    );
  }
}
