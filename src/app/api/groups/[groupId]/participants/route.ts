import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateJoinGroupInput } from "@/lib/validation/participant";

type RouteContext = {
  params: Promise<{ groupId: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  const { groupId } = await context.params;

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const name =
    typeof body === "object" && body !== null
      ? String((body as Record<string, unknown>).name ?? "")
      : "";

  const result = validateJoinGroupInput({ name });

  if (!result.success) {
    return NextResponse.json({ errors: result.errors }, { status: 400 });
  }

  try {
    const group = await prisma.group.findUnique({
      where: { id: groupId },
      select: { id: true },
    });

    if (!group) {
      return NextResponse.json({ error: "Group not found." }, { status: 404 });
    }

    const participant = await prisma.participant.create({
      data: {
        name: result.data.name,
        groupId,
      },
      select: {
        id: true,
        name: true,
      },
    });

    return NextResponse.json(participant, { status: 201 });
  } catch (error) {
    console.error("Failed to join group:", error);
    return NextResponse.json(
      { error: "Unable to join group. Please try again." },
      { status: 500 },
    );
  }
}
