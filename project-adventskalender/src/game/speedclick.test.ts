import { describe, expect, it } from "vitest";
import { judgeClick } from "./speedclick";

describe("judgeClick", () => {
  it("accepts the expected gift and advances", () => {
    expect(judgeClick(1, 1, 6)).toBe("next");
    expect(judgeClick(5, 5, 6)).toBe("next");
  });

  it("finishes on the last gift", () => {
    expect(judgeClick(6, 6, 6)).toBe("done");
  });

  it("fails on any other gift", () => {
    expect(judgeClick(2, 3, 6)).toBe("wrong");
    expect(judgeClick(1, 6, 6)).toBe("wrong");
  });
});
