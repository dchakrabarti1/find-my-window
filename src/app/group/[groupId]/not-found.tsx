import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { Card } from "@/components/ui/Card";

export default function GroupNotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-10 sm:px-6 sm:py-14">
        <Card className="space-y-4 text-center sm:text-left">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold text-foreground">
              Group not found
            </h1>
            <p className="text-sm leading-6 text-muted">
              This group may have been removed, or the link might be incorrect.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-background sm:w-auto"
          >
            Create a new group
          </Link>
        </Card>
      </main>
    </>
  );
}
