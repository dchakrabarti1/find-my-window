import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateCreateGroupInput } from "@/lib/validation/group";

export async function POST(request: Request) {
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
          name: String((body as Record<string, unknown>).name ?? ""),
          startDate: String((body as Record<string, unknown>).startDate ?? ""),
          endDate: String((body as Record<string, unknown>).endDate ?? ""),
          dayStart: String((body as Record<string, unknown>).dayStart ?? ""),
          dayEnd: String((body as Record<string, unknown>).dayEnd ?? ""),
        }
      : {
          name: "",
          startDate: "",
          endDate: "",
          dayStart: "",
          dayEnd: "",
        };

  const result = validateCreateGroupInput(input);

  if (!result.success) {
    return NextResponse.json({ errors: result.errors }, { status: 400 });
  }

  try {
    const group = await prisma.group.create({
      data: result.data,
    });

    return NextResponse.json({ id: group.id }, { status: 201 });
  } catch (error) {
    console.error("Failed to create group:", error);
    return NextResponse.json(
      { error: "Unable to create group. Please try again." },
      { status: 500 },
    );
  }
}
