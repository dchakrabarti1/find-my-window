import { notFound } from "next/navigation";
import { BusyTimeSection } from "@/components/BusyTimeSection";
import { InviteLink } from "@/components/InviteLink";
import { JoinGroupForm } from "@/components/JoinGroupForm";
import { ParticipantList } from "@/components/ParticipantList";
import { SiteHeader } from "@/components/SiteHeader";
import { Card } from "@/components/ui/Card";
import { formatDate, formatTime } from "@/lib/format";
import { toGroupTimeBounds } from "@/lib/group-bounds";
import { prisma } from "@/lib/prisma";

type GroupPageProps = {
  params: Promise<{ groupId: string }>;
};

export default async function GroupPage({ params }: GroupPageProps) {
  const { groupId } = await params;

  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: {
      participants: {
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          _count: {
            select: { busySlots: true },
          },
        },
      },
    },
  });

  if (!group) {
    notFound();
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const inviteLink = `${appUrl}/group/${group.id}`;
  const bounds = toGroupTimeBounds(group);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-10 sm:px-6 sm:py-14">
        <Card className="space-y-6">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">
              Scheduling group
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              {group.name}
            </h1>
            <p className="text-sm text-muted">
              {formatDate(group.startDate)} – {formatDate(group.endDate)} ·{" "}
              {formatTime(group.dayStart)} – {formatTime(group.dayEnd)} daily
            </p>
          </div>

          <InviteLink url={inviteLink} />
        </Card>

        <Card>
          <ParticipantList
            groupId={group.id}
            participants={group.participants.map((participant) => ({
              id: participant.id,
              name: participant.name,
              busySlotCount: participant._count.busySlots,
            }))}
          />
        </Card>

        <JoinGroupForm groupId={group.id} />

        <BusyTimeSection groupId={group.id} bounds={bounds} />
      </main>
    </>
  );
}
