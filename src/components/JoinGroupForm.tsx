"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import {
  clearParticipantSession,
  getParticipantSession,
  setParticipantSession,
} from "@/lib/participant-session";
import {
  type JoinGroupErrors,
  validateJoinGroupInput,
} from "@/lib/validation/participant";

type JoinGroupFormProps = {
  groupId: string;
};

export function JoinGroupForm({ groupId }: JoinGroupFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [errors, setErrors] = useState<JoinGroupErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [joinedAs, setJoinedAs] = useState<{ id: string; name: string } | null>(
    null,
  );

  useEffect(() => {
    const session = getParticipantSession(groupId);
    if (session) {
      setJoinedAs(session);
    }
  }, [groupId]);

  function handleNameChange(value: string) {
    setName(value);
    setErrors((current) => {
      if (!current.name && !current.form) {
        return current;
      }

      const next = { ...current };
      delete next.name;
      delete next.form;
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validation = validateJoinGroupInput({ name });
    if (!validation.success) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const response = await fetch(`/api/groups/${groupId}/participants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      const data = (await response.json()) as {
        id?: string;
        name?: string;
        errors?: JoinGroupErrors;
        error?: string;
      };

      if (!response.ok) {
        if (data.errors) {
          setErrors(data.errors);
        } else {
          setErrors({
            form: data.error ?? "Something went wrong. Please try again.",
          });
        }
        return;
      }

      if (!data.id || !data.name) {
        setErrors({ form: "Joined successfully but no participant ID was returned." });
        return;
      }

      const participant = { id: data.id, name: data.name };
      setParticipantSession(groupId, participant);
      setJoinedAs(participant);
      setName("");
      router.refresh();
    } catch {
      setErrors({ form: "Network error. Check your connection and try again." });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleJoinAsSomeoneElse() {
    clearParticipantSession(groupId);
    setJoinedAs(null);
    setName("");
    setErrors({});
  }

  if (joinedAs) {
    return (
      <Card className="space-y-4">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">
            You&apos;re in
          </h2>
          <p className="text-sm leading-6 text-muted">
            Joined as <span className="font-medium text-foreground">{joinedAs.name}</span>.
            Add your busy times below.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={handleJoinAsSomeoneElse}
        >
          Join as someone else
        </Button>
      </Card>
    );
  }

  return (
    <Card>
      <form className="space-y-6" onSubmit={handleSubmit} noValidate>
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">Join this group</h2>
          <p className="text-sm leading-6 text-muted">
            Enter your name to participate. No account required.
          </p>
        </div>

        {errors.form ? (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {errors.form}
          </div>
        ) : null}

        <div className="space-y-2">
          <Label htmlFor="participant-name">Your name</Label>
          <Input
            id="participant-name"
            name="name"
            type="text"
            placeholder="Alex Johnson"
            value={name}
            onChange={(event) => handleNameChange(event.target.value)}
            error={errors.name}
            autoComplete="name"
            required
          />
        </div>

        <Button
          type="submit"
          className="w-full sm:w-auto"
          isLoading={isSubmitting}
          loadingText="Joining..."
        >
          Join group
        </Button>
      </form>
    </Card>
  );
}
