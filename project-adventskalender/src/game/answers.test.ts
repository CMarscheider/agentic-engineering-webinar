import { describe, expect, it } from "vitest";
import { isCorrectText, normalizeAnswer } from "./answers";

describe("normalizeAnswer", () => {
  it("ignores case, outer and repeated whitespace", () => {
    expect(normalizeAnswer("  Rudolf   der  Rote ")).toBe("rudolf der rote");
  });
});

describe("isCorrectText", () => {
  const accepted = ["Rudolf", "Rudolph"];

  it("accepts any accepted spelling, regardless of case and spaces", () => {
    expect(isCorrectText("rudolf", accepted)).toBe(true);
    expect(isCorrectText("  RUDOLPH ", accepted)).toBe(true);
  });

  it("rejects wrong answers and empty input", () => {
    expect(isCorrectText("Dasher", accepted)).toBe(false);
    expect(isCorrectText("   ", accepted)).toBe(false);
  });
});
