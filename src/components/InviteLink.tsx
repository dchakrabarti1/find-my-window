"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

type InviteLinkProps = {
  url: string;
};

export function InviteLink({ url }: InviteLinkProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-2">
      <h2 className="text-sm font-medium text-foreground">Invite link</h2>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-foreground break-all">
          {url}
        </div>
        <Button
          type="button"
          variant="secondary"
          className="shrink-0"
          onClick={handleCopy}
        >
          {copied ? "Copied!" : "Copy link"}
        </Button>
      </div>
      <p className="text-sm text-muted">
        Share this link so others can join and enter when they&apos;re busy.
      </p>
    </div>
  );
}
