"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import {
  type BusySlotErrors,
  type BusySlotInput,
  type GroupTimeBounds,
  validateBusySlotInput,
} from "@/lib/validation/busy-slot";

type BusyTimeFormProps = {
  bounds: GroupTimeBounds;
  onSubmit: (input: BusySlotInput) => Promise<boolean>;
};

const defaultValues = (bounds: GroupTimeBounds): BusySlotInput => ({
  date: bounds.startDate,
  startTime: bounds.dayStart,
  endTime: bounds.dayEnd,
});

export function BusyTimeForm({ bounds, onSubmit }: BusyTimeFormProps) {
  const [values, setValues] = useState<BusySlotInput>(() => defaultValues(bounds));
  const [errors, setErrors] = useState<BusySlotErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField<K extends keyof BusySlotInput>(
    field: K,
    value: BusySlotInput[K],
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

    const validation = validateBusySlotInput(values, bounds);
    if (!validation.success) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    const saved = await onSubmit(values);
    if (saved) {
      setValues(defaultValues(bounds));
    }

    setIsSubmitting(false);
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit} noValidate>
      {errors.form ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {errors.form}
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="busy-date">Date</Label>
        <Input
          id="busy-date"
          name="date"
          type="date"
          min={bounds.startDate}
          max={bounds.endDate}
          value={values.date}
          onChange={(event) => updateField("date", event.target.value)}
          error={errors.date}
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="busy-start">Busy from</Label>
          <Input
            id="busy-start"
            name="startTime"
            type="time"
            min={bounds.dayStart}
            max={bounds.dayEnd}
            value={values.startTime}
            onChange={(event) => updateField("startTime", event.target.value)}
            error={errors.startTime}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="busy-end">Busy until</Label>
          <Input
            id="busy-end"
            name="endTime"
            type="time"
            min={bounds.dayStart}
            max={bounds.dayEnd}
            value={values.endTime}
            onChange={(event) => updateField("endTime", event.target.value)}
            error={errors.endTime}
            required
          />
        </div>
      </div>

      <Button
        type="submit"
        className="w-full sm:w-auto"
        isLoading={isSubmitting}
        loadingText="Saving..."
      >
        Add busy time
      </Button>
    </form>
  );
}
