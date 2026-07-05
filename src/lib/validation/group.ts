export type CreateGroupInput = {
  name: string;
  startDate: string;
  endDate: string;
  dayStart: string;
  dayEnd: string;
};

export type CreateGroupField = keyof CreateGroupInput;

export type CreateGroupErrors = Partial<Record<CreateGroupField, string>> & {
  form?: string;
};

export type ParsedCreateGroupInput = {
  name: string;
  startDate: Date;
  endDate: Date;
  dayStart: string;
  dayEnd: string;
};

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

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

export function validateCreateGroupInput(
  input: CreateGroupInput,
): { success: true; data: ParsedCreateGroupInput } | { success: false; errors: CreateGroupErrors } {
  const errors: CreateGroupErrors = {};
  const name = input.name.trim();

  if (!name) {
    errors.name = "Group name is required.";
  } else if (name.length > 100) {
    errors.name = "Group name must be 100 characters or fewer.";
  }

  const startDate = parseDateOnly(input.startDate);
  if (!startDate) {
    errors.startDate = "Enter a valid start date.";
  }

  const endDate = parseDateOnly(input.endDate);
  if (!endDate) {
    errors.endDate = "Enter a valid end date.";
  }

  if (startDate && endDate && startDate > endDate) {
    errors.endDate = "End date must be on or after the start date.";
  }

  if (!TIME_PATTERN.test(input.dayStart)) {
    errors.dayStart = "Enter a valid start time (HH:MM).";
  }

  if (!TIME_PATTERN.test(input.dayEnd)) {
    errors.dayEnd = "Enter a valid end time (HH:MM).";
  }

  if (
    TIME_PATTERN.test(input.dayStart) &&
    TIME_PATTERN.test(input.dayEnd) &&
    input.dayStart >= input.dayEnd
  ) {
    errors.dayEnd = "End time must be after the start time.";
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      name,
      startDate: startDate!,
      endDate: endDate!,
      dayStart: input.dayStart,
      dayEnd: input.dayEnd,
    },
  };
}
