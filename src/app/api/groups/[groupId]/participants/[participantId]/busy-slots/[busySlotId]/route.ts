import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    groupId: string;
    participantId: string;
    busySlotId: string;
  }>;
};

export async function DELETE(_request: Request, context: RouteContext) {
  const { groupId, participantId, busySlotId } = await context.params;

  try {
    const participant = await prisma.participant.findFirst({
      where: {
        id: participantId,
        groupId,
      },
      select: { id: true },
    });

    if (!participant) {
      return NextResponse.json({ error: "Participant not found." }, { status: 404 });
    }

    const deleted = await prisma.busySlot.deleteMany({
      where: {
        id: busySlotId,
        participantId,
      },
    });

    if (deleted.count === 0) {
      return NextResponse.json({ error: "Busy time not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete busy slot:", error);
    return NextResponse.json(
      { error: "Unable to delete busy time. Please try again." },
      { status: 500 },
    );
  }
}
