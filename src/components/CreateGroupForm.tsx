"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import {
  type CreateGroupErrors,
  type CreateGroupInput,
  validateCreateGroupInput,
} from "@/lib/validation/group";

const defaultValues: CreateGroupInput = {
  name: "",
  startDate: "",
  endDate: "",
  dayStart: "09:00",
  dayEnd: "17:00",
};

export function CreateGroupForm() {
  const router = useRouter();
  const [values, setValues] = useState<CreateGroupInput>(defaultValues);
  const [errors, setErrors] = useState<CreateGroupErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField<K extends keyof CreateGroupInput>(
    field: K,
    value: CreateGroupInput[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field] && !current.form) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      delete next.form;
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validation = validateCreateGroupInput(values);
    if (!validation.success) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const response = await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = (await response.json()) as {
        id?: string;
        errors?: CreateGroupErrors;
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

      if (!data.id) {
        setErrors({ form: "Group was created but no ID was returned." });
        return;
      }

      router.push(`/group/${data.id}`);
    } catch {
      setErrors({ form: "Network error. Check your connection and try again." });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <form className="space-y-6" onSubmit={handleSubmit} noValidate>
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Create a group
          </h1>
          <p className="text-sm leading-6 text-muted">
            Set the date range and daily meeting window. You&apos;ll get a
            shareable link for participants to enter when they&apos;re busy.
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
          <Label htmlFor="name">Group name</Label>
          <Input
            id="name"
            name="name"
            type="text"
            placeholder="Product Team Sync"
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            error={errors.name}
            autoComplete="off"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="startDate">Start date</Label>
            <Input
              id="startDate"
              name="startDate"
              type="date"
              value={values.startDate}
              onChange={(event) => updateField("startDate", event.target.value)}
              error={errors.startDate}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="endDate">End date</Label>
            <Input
              id="endDate"
              name="endDate"
              type="date"
              value={values.endDate}
              onChange={(event) => updateField("endDate", event.target.value)}
              error={errors.endDate}
              required
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="dayStart">Daily window starts</Label>
            <Input
              id="dayStart"
              name="dayStart"
              type="time"
              value={values.dayStart}
              onChange={(event) => updateField("dayStart", event.target.value)}
              error={errors.dayStart}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dayEnd">Daily window ends</Label>
            <Input
              id="dayEnd"
              name="dayEnd"
              type="time"
              value={values.dayEnd}
              onChange={(event) => updateField("dayEnd", event.target.value)}
              error={errors.dayEnd}
              required
            />
          </div>
        </div>

        <Button type="submit" className="w-full sm:w-auto" isLoading={isSubmitting} loadingText="Creating group...">
          Create group
        </Button>
      </form>
    </Card>
  );
}
