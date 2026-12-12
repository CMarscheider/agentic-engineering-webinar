import { describe, expect, it } from "vitest";
import {
  DOOR_COUNT,
  ORDER_KEY,
  SOLVED_KEY,
  type KeyValueStorage,
  doorState,
  isUnlocked,
  isValidOrder,
  loadOrCreateOrder,
  loadSolved,
  resetProgress,
  saveSolved,
  shuffleDays,
} from "./logic";

class MemoryStorage implements KeyValueStorage {
  private data = new Map<string, string>();
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
  removeItem(key: string): void {
    this.data.delete(key);
  }
}

const allDays = Array.from({ length: DOOR_COUNT }, (_, i) => i + 1);

describe("sequential unlock", () => {
  it("only door 1 is open on a fresh start", () => {
    const solved = new Set<number>();
    expect(doorState(1, solved)).toBe("open");
    expect(doorState(2, solved)).toBe("locked");
    expect(doorState(24, solved)).toBe("locked");
  });

  it("door N+1 unlocks only after door N is solved", () => {
    const solved = new Set<number>([1, 2]);
    expect(isUnlocked(3, solved)).toBe(true);
    expect(isUnlocked(4, solved)).toBe(false);
  });

  it("solved doors report solved even if their predecessor is missing", () => {
    expect(doorState(5, new Set([5]))).toBe("solved");
  });

  it("can be played through from 1 to 24", () => {
    const solved = new Set<number>();
    for (const day of allDays) {
      expect(doorState(day, solved)).toBe("open");
      solved.add(day);
    }
    expect(solved.size).toBe(DOOR_COUNT);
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
    const storage = new MemoryStorage();
    const first = loadOrCreateOrder(storage, () => 0.3);
    expect(isValidOrder(first)).toBe(true);
    expect(loadOrCreateOrder(storage, () => 0.9)).toEqual(first);
  });

  it("replaces a corrupt stored order", () => {
    const storage = new MemoryStorage();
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
    const storage = new MemoryStorage();
    saveSolved(storage, new Set([3, 1, 2]));
    expect(storage.getItem(SOLVED_KEY)).toBe("[1,2,3]");
    expect([...loadSolved(storage)].sort((a, b) => a - b)).toEqual([1, 2, 3]);
  });

  it("ignores corrupt or out-of-range values", () => {
    const storage = new MemoryStorage();
    storage.setItem(SOLVED_KEY, "[0, 25, 4, \"x\"]");
    expect([...loadSolved(storage)]).toEqual([4]);
    storage.setItem(SOLVED_KEY, "nope");
    expect(loadSolved(storage).size).toBe(0);
  });

  it("reset clears all solved doors", () => {
    const storage = new MemoryStorage();
    saveSolved(storage, new Set([1, 2]));
    resetProgress(storage);
    expect(loadSolved(storage).size).toBe(0);
  });
});
