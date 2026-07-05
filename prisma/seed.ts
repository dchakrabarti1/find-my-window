import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "../src/generated/prisma/client";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

function dateOnly(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month - 1, day));
}

function dateTime(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
): Date {
  return new Date(Date.UTC(year, month - 1, day, hour, minute));
}

async function main() {
  console.log("Seeding database...");

  await prisma.busySlot.deleteMany();
  await prisma.participant.deleteMany();
  await prisma.group.deleteMany();

  const group = await prisma.group.create({
    data: {
      name: "Product Team Sync",
      startDate: dateOnly(2026, 6, 15),
      endDate: dateOnly(2026, 6, 17),
      dayStart: "09:00",
      dayEnd: "17:00",
      participants: {
        create: [
          {
            name: "Alice Chen",
            busySlots: {
              create: [
                {
                  startTime: dateTime(2026, 6, 15, 9, 0),
                  endTime: dateTime(2026, 6, 15, 11, 0),
                },
                {
                  startTime: dateTime(2026, 6, 15, 14, 0),
                  endTime: dateTime(2026, 6, 15, 16, 0),
                },
                {
                  startTime: dateTime(2026, 6, 16, 10, 0),
                  endTime: dateTime(2026, 6, 16, 12, 0),
                },
              ],
            },
          },
          {
            name: "Bob Martinez",
            busySlots: {
              create: [
                {
                  startTime: dateTime(2026, 6, 15, 10, 0),
                  endTime: dateTime(2026, 6, 15, 12, 0),
                },
                {
                  startTime: dateTime(2026, 6, 16, 9, 0),
                  endTime: dateTime(2026, 6, 16, 11, 0),
                },
                {
                  startTime: dateTime(2026, 6, 17, 13, 0),
                  endTime: dateTime(2026, 6, 17, 15, 0),
                },
              ],
            },
          },
          {
            name: "Carol Williams",
            busySlots: {
              create: [
                {
                  startTime: dateTime(2026, 6, 15, 13, 0),
                  endTime: dateTime(2026, 6, 15, 15, 0),
                },
                {
                  startTime: dateTime(2026, 6, 16, 14, 0),
                  endTime: dateTime(2026, 6, 16, 16, 0),
                },
              ],
            },
          },
        ],
      },
    },
    include: {
      participants: {
        include: {
          busySlots: true,
        },
      },
    },
  });

  console.log(`Created group: ${group.name} (${group.id})`);
  console.log(`  Participants: ${group.participants.length}`);
  console.log(
    `  Busy slots: ${group.participants.reduce((sum, p) => sum + p.busySlots.length, 0)}`,
  );
  console.log(`  View at: ${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/group/${group.id}`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
