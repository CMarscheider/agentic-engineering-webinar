import { describe, expect, it } from "vitest";
import {
  DOOR_COUNT,
  ORDER_KEY,
  SOLVED_KEY,
  createMemoryStorage,
  availableUpTo,
  doorState,
  isUnlocked,
  isValidOrder,
  loadOrCreateOrder,
  loadSolved,
  resetProgress,
  saveSolved,
  shuffleDays,
} from "./logic";

const allDays = Array.from({ length: DOOR_COUNT }, (_, i) => i + 1);

describe("sequential unlock", () => {
  it("only door 1 is open on a fresh start", () => {
    const solved = new Set<number>();
    expect(doorState(1, solved, 24)).toBe("open");
    expect(doorState(2, solved, 24)).toBe("locked");
    expect(doorState(24, solved, 24)).toBe("locked");
  });

  it("door N+1 unlocks only after door N is solved", () => {
    const solved = new Set<number>([1, 2]);
    expect(isUnlocked(3, solved, 24)).toBe(true);
    expect(isUnlocked(4, solved, 24)).toBe(false);
  });

  it("solved doors report solved even if their predecessor is missing", () => {
    expect(doorState(5, new Set([5]), 24)).toBe("solved");
  });

  it("can be played through from 1 to 24", () => {
    const solved = new Set<number>();
    for (const day of allDays) {
      expect(doorState(day, solved, 24)).toBe("open");
      solved.add(day);
    }
    expect(solved.size).toBe(DOOR_COUNT);
  });
});

describe("date rule", () => {
  const at = (month: number, day: number) => new Date(2026, month, day, 12);

  it("opens no door before December", () => {
    expect(availableUpTo(at(10, 30))).toBe(0);
    expect(availableUpTo(at(0, 1))).toBe(0);
  });

  it("opens doors up to the day of the month in December", () => {
    expect(availableUpTo(at(11, 1))).toBe(1);
    expect(availableUpTo(at(11, 5))).toBe(5);
    expect(availableUpTo(at(11, 12))).toBe(12);
  });

  it("opens all doors from December 25 on", () => {
    expect(availableUpTo(at(11, 25))).toBe(24);
    expect(availableUpTo(at(11, 31))).toBe(24);
  });

  it("keeps future doors locked even when earlier ones are solved", () => {
    const solved = new Set<number>([1, 2, 3, 4]);
    expect(doorState(5, solved, 4)).toBe("locked");
    expect(doorState(5, solved, 5)).toBe("open");
  });

  it("allows catching up on missed days in order", () => {
    const solved = new Set<number>([1]);
    expect(doorState(2, solved, 12)).toBe("open");
    expect(doorState(3, solved, 12)).toBe("locked");
  });
});

describe("shuffleDays", () => {
  it("returns a permutation of the input without mutating it", () => {
    const input = [...allDays];
    const result = shuffleDays(input, () => 0.42);
    expect([...result].sort((a, b) => a - b)).toEqual(allDays);
    expect(input).toEqual(allDays);
  });

  it("is deterministic for a fixed random source", () => {
    expect(shuffleDays(allDays, () => 0.1)).toEqual(shuffleDays(allDays, () => 0.1));
  });
});

describe("session order", () => {
  it("creates and stores an order once", () => {
    const storage = createMemoryStorage();
    const first = loadOrCreateOrder(storage, () => 0.3);
    expect(isValidOrder(first)).toBe(true);
    expect(loadOrCreateOrder(storage, () => 0.9)).toEqual(first);
  });

  it("replaces a corrupt stored order", () => {
    const storage = createMemoryStorage();
    storage.setItem(ORDER_KEY, "{not json");
    const order = loadOrCreateOrder(storage, () => 0.3);
    expect(isValidOrder(order)).toBe(true);
  });

  it("rejects orders with duplicates or missing days", () => {
    expect(isValidOrder([...allDays.slice(1), 1, 1])).toBe(false);
    expect(isValidOrder(allDays.slice(1))).toBe(false);
  });
});

describe("progress persistence", () => {
  it("round-trips solved doors", () => {
    const storage = createMemoryStorage();
    saveSolved(storage, new Set([3, 1, 2]));
    expect(storage.getItem(SOLVED_KEY)).toBe("[1,2,3]");
    expect([...loadSolved(storage)].sort((a, b) => a - b)).toEqual([1, 2, 3]);
  });

  it("ignores corrupt or out-of-range values", () => {
    const storage = createMemoryStorage();
    storage.setItem(SOLVED_KEY, "[0, 25, 4, \"x\"]");
    expect([...loadSolved(storage)]).toEqual([4]);
    storage.setItem(SOLVED_KEY, "nope");
    expect(loadSolved(storage).size).toBe(0);
  });

  it("reset clears all solved doors", () => {
    const storage = createMemoryStorage();
    saveSolved(storage, new Set([1, 2]));
    resetProgress(storage);
    expect(loadSolved(storage).size).toBe(0);
  });
});
