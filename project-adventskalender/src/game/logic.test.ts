import { describe, expect, it } from "vitest";
import {
  DATE_LOCK_KEY,
  DOOR_COUNT,
  ORDER_KEY,
  PROGRESS_KEY,
  availableUpTo,
  createMemoryStorage,
  doorState,
  isUnlocked,
  isValidOrder,
  loadDateLock,
  loadOrCreateOrder,
  loadProgress,
  resetProgress,
  saveDateLock,
  saveProgress,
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

  it("opens no door outside December", () => {
    expect(availableUpTo(at(10, 30))).toBe(0);
    expect(availableUpTo(at(0, 1))).toBe(0);
  });

  it("opens doors up to the day of the month in December", () => {
    expect(availableUpTo(at(11, 1))).toBe(1);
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

  it("opens all doors regardless of date when the date rule is off", () => {
    expect(availableUpTo(at(10, 30), false)).toBe(DOOR_COUNT);
    expect(availableUpTo(at(0, 1), false)).toBe(DOOR_COUNT);
    expect(availableUpTo(at(11, 1), false)).toBe(DOOR_COUNT);
  });

  it("still unlocks doors sequentially when the date rule is off", () => {
    const solved = new Set<number>([1]);
    expect(doorState(2, solved, DOOR_COUNT)).toBe("open");
    expect(doorState(3, solved, DOOR_COUNT)).toBe("locked");
  });
});

describe("date rule setting", () => {
  it("defaults to on when nothing is stored", () => {
    expect(loadDateLock(createMemoryStorage())).toBe(true);
  });

  it("round-trips the off and on states", () => {
    const storage = createMemoryStorage();
    saveDateLock(storage, false);
    expect(loadDateLock(storage)).toBe(false);
    saveDateLock(storage, true);
    expect(loadDateLock(storage)).toBe(true);
  });

  it("falls back to on for unknown stored values", () => {
    const storage = createMemoryStorage();
    storage.setItem(DATE_LOCK_KEY, "maybe");
    expect(loadDateLock(storage)).toBe(true);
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
    expect(isValidOrder(loadOrCreateOrder(storage, () => 0.3))).toBe(true);
  });

  it("rejects orders with duplicates or missing days", () => {
    expect(isValidOrder([...allDays.slice(1), 1, 1])).toBe(false);
    expect(isValidOrder(allDays.slice(1))).toBe(false);
  });
});

describe("versioned progress", () => {
  it("round-trips solved doors and the finale flag", () => {
    const storage = createMemoryStorage();
    saveProgress(storage, { solved: new Set([3, 1, 2]), finaleSeen: true });
    const loaded = loadProgress(storage);
    expect([...loaded.solved].sort((a, b) => a - b)).toEqual([1, 2, 3]);
    expect(loaded.finaleSeen).toBe(true);
  });

  it("stores the version number with the data", () => {
    const storage = createMemoryStorage();
    saveProgress(storage, { solved: new Set([1]), finaleSeen: false });
    expect(JSON.parse(storage.getItem(PROGRESS_KEY) ?? "null")).toEqual({
      version: 1,
      solved: [1],
      finaleSeen: false,
    });
  });

  it("discards data with an unknown version", () => {
    const storage = createMemoryStorage();
    storage.setItem(PROGRESS_KEY, JSON.stringify({ version: 99, solved: [1, 2], finaleSeen: true }));
    const loaded = loadProgress(storage);
    expect(loaded.solved.size).toBe(0);
    expect(loaded.finaleSeen).toBe(false);
  });

  it("ignores corrupt or out-of-range values", () => {
    const storage = createMemoryStorage();
    storage.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, solved: [0, 25, 4, "x"], finaleSeen: false }));
    expect([...loadProgress(storage).solved]).toEqual([4]);
    storage.setItem(PROGRESS_KEY, "nope");
    expect(loadProgress(storage).solved.size).toBe(0);
  });

  it("discards the Epic 1 storage format", () => {
    const storage = createMemoryStorage();
    storage.setItem("adventskalender.solved", "[1,2]");
    expect(loadProgress(storage).solved.size).toBe(0);
    expect(storage.getItem("adventskalender.solved")).toBeNull();
  });

  it("reset clears all progress", () => {
    const storage = createMemoryStorage();
    saveProgress(storage, { solved: new Set([1, 2]), finaleSeen: true });
    resetProgress(storage);
    const loaded = loadProgress(storage);
    expect(loaded.solved.size).toBe(0);
    expect(loaded.finaleSeen).toBe(false);
  });
});
