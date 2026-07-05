import { CreateGroupForm } from "@/components/CreateGroupForm";
import { SiteHeader } from "@/components/SiteHeader";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-10 sm:px-6 sm:py-14">
        <section className="mb-8 space-y-3">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">
            Scheduling made simple
          </p>
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Find meeting times by collecting when people can&apos;t meet.
          </h2>
          <p className="max-w-2xl text-base leading-7 text-muted">
            Instead of asking everyone for their availability, share a link and
            let participants enter the times they&apos;re busy. We&apos;ll find
            the best windows for everyone.
          </p>
        </section>

        <CreateGroupForm />
      </main>
    </>
  );
}
