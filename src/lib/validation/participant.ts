export type JoinGroupInput = {
  name: string;
};

export type JoinGroupErrors = {
  name?: string;
  form?: string;
};

export type ParsedJoinGroupInput = {
  name: string;
};

export function validateJoinGroupInput(
  input: JoinGroupInput,
): { success: true; data: ParsedJoinGroupInput } | { success: false; errors: JoinGroupErrors } {
  const name = input.name.trim();

  if (!name) {
    return { success: false, errors: { name: "Your name is required." } };
  }

  if (name.length > 100) {
    return {
      success: false,
      errors: { name: "Name must be 100 characters or fewer." },
    };
  }

  return { success: true, data: { name } };
}
