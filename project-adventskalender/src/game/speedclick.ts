export type ClickResult = "next" | "done" | "wrong";

/**
 * Judges one click in the speedclick round. Gifts carry the numbers 1 to `total`
 * and must be clicked in ascending order.
 */
export function judgeClick(expected: number, clicked: number, total: number): ClickResult {
  if (clicked !== expected) return "wrong";
  return expected === total ? "done" : "next";
}
