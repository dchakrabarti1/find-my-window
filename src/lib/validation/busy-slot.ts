export type GroupTimeBounds = {
  startDate: string;
  endDate: string;
  dayStart: string;
  dayEnd: string;
};

export type BusySlotInput = {
  date: string;
  startTime: string;
  endTime: string;
};

export type BusySlotField = keyof BusySlotInput;

export type BusySlotErrors = Partial<Record<BusySlotField, string>> & {
  form?: string;
};

export type ParsedBusySlotInput = {
  startTime: Date;
  endTime: Date;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

function parseDateOnly(value: string): Date | null {
  if (!DATE_PATTERN.test(value)) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

function combineDateAndTime(date: string, time: string): Date | null {
  if (!DATE_PATTERN.test(date) || !TIME_PATTERN.test(time)) {
    return null;
  }

  const [year, month, day] = date.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);
  return new Date(Date.UTC(year, month - 1, day, hours, minutes));
}

function toDateString(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function validateBusySlotInput(
  input: BusySlotInput,
  bounds: GroupTimeBounds,
): { success: true; data: ParsedBusySlotInput } | { success: false; errors: BusySlotErrors } {
  const errors: BusySlotErrors = {};
  const date = parseDateOnly(input.date);
  const groupStart = parseDateOnly(bounds.startDate);
  const groupEnd = parseDateOnly(bounds.endDate);

  if (!date) {
    errors.date = "Enter a valid date.";
  }

  if (!TIME_PATTERN.test(input.startTime)) {
    errors.startTime = "Enter a valid start time (HH:MM).";
  }

  if (!TIME_PATTERN.test(input.endTime)) {
    errors.endTime = "Enter a valid end time (HH:MM).";
  }

  if (date && groupStart && groupEnd) {
    if (date < groupStart || date > groupEnd) {
      errors.date = `Date must be between ${bounds.startDate} and ${bounds.endDate}.`;
    }
  }

  if (
    TIME_PATTERN.test(input.startTime) &&
    TIME_PATTERN.test(input.endTime) &&
    input.startTime >= input.endTime
  ) {
    errors.endTime = "End time must be after the start time.";
  }

  if (TIME_PATTERN.test(input.startTime) && input.startTime < bounds.dayStart) {
    errors.startTime = `Start time must be at or after ${bounds.dayStart}.`;
  }

  if (TIME_PATTERN.test(input.endTime) && input.endTime > bounds.dayEnd) {
    errors.endTime = `End time must be at or before ${bounds.dayEnd}.`;
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  const startTime = combineDateAndTime(input.date, input.startTime);
  const endTime = combineDateAndTime(input.date, input.endTime);

  if (!startTime || !endTime) {
    return {
      success: false,
      errors: { form: "Unable to parse the busy interval." },
    };
  }

  return {
    success: true,
    data: { startTime, endTime },
  };
}

export function toIsoDateString(date: Date): string {
  return toDateString(date);
}

export function toTimeInputValue(date: Date): string {
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}
