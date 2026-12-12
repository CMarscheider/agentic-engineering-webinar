export interface Door {
  day: number;
  type: "mc";
  question: string;
  options: string[];
  correctIndex: number;
  reward: string;
  rewardIcon: string;
}

export type DoorState = "locked" | "open" | "solved";

export const DOOR_COUNT = 24;
export const SOLVED_KEY = "adventskalender.solved";
export const ORDER_KEY = "adventskalender.order";

/** Minimal storage interface so the logic can be tested without a browser. */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** In-memory fallback used when the browser blocks localStorage or sessionStorage. */
export function createMemoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

/**
 * Highest door that may be opened on the given date (local time).
 * Outside December: 0. December 1 to 24: the day of the month. December 25 to 31: all doors.
 */
export function availableUpTo(today: Date): number {
  const DECEMBER = 11;
  if (today.getMonth() !== DECEMBER) return 0;
  return Math.min(today.getDate(), DOOR_COUNT);
}

/**
 * A door is playable when it is not solved yet, its date has arrived,
 * and the previous door is solved (door 1 has no predecessor).
 */
export function isUnlocked(
  day: number,
  solved: ReadonlySet<number>,
  maxDay: number,
): boolean {
  if (day > maxDay) return false;
  return day === 1 || solved.has(day - 1);
}

export function doorState(
  day: number,
  solved: ReadonlySet<number>,
  maxDay: number,
): DoorState {
  if (solved.has(day)) return "solved";
  return isUnlocked(day, solved, maxDay) ? "open" : "locked";
}

/** Fisher-Yates shuffle of the day numbers, returns a new array. */
export function shuffleDays(
  days: readonly number[],
  random: () => number = Math.random,
): number[] {
  const result = [...days];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function isValidOrder(order: unknown): order is number[] {
  if (!Array.isArray(order) || order.length !== DOOR_COUNT) return false;
  const seen = new Set(order);
  if (seen.size !== DOOR_COUNT) return false;
  return order.every((day) => Number.isInteger(day) && day >= 1 && day <= DOOR_COUNT);
}

/** Returns the stored session order for this tab, or creates and stores a new one. */
export function loadOrCreateOrder(
  storage: KeyValueStorage,
  random: () => number = Math.random,
): number[] {
  const days = Array.from({ length: DOOR_COUNT }, (_, i) => i + 1);
  const raw = storage.getItem(ORDER_KEY);
  if (raw !== null) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (isValidOrder(parsed)) return parsed;
    } catch {
      // Corrupt value: fall through and create a new order.
    }
  }
  const order = shuffleDays(days, random);
  storage.setItem(ORDER_KEY, JSON.stringify(order));
  return order;
}

export function loadSolved(storage: KeyValueStorage): Set<number> {
  const raw = storage.getItem(SOLVED_KEY);
  if (raw === null) return new Set();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(
      parsed.filter(
        (day): day is number => Number.isInteger(day) && day >= 1 && day <= DOOR_COUNT,
      ),
    );
  } catch {
    return new Set();
  }
}

export function saveSolved(storage: KeyValueStorage, solved: ReadonlySet<number>): void {
  storage.setItem(SOLVED_KEY, JSON.stringify([...solved].sort((a, b) => a - b)));
}

export function resetProgress(storage: KeyValueStorage): void {
  storage.removeItem(SOLVED_KEY);
}
