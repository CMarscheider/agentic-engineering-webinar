/** Lowercase, trim, and collapse inner whitespace. */
export function normalizeAnswer(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLocaleLowerCase("de-DE");
}

/** True when the input matches one of the accepted answers after normalizing. */
export function isCorrectText(input: string, accepted: readonly string[]): boolean {
  const normalized = normalizeAnswer(input);
  if (normalized.length === 0) return false;
  return accepted.some((answer) => normalizeAnswer(answer) === normalized);
}
