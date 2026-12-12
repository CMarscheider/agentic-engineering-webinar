export interface BaseDoor {
  day: number;
  question: string;
  reward: string;
  rewardIcon: string;
}

export interface MultipleChoiceDoor extends BaseDoor {
  type: "mc";
  options: string[];
  correctIndex: number;
}

export interface TextDoor extends BaseDoor {
  type: "text";
  answers: string[];
}

export interface SpeedclickDoor extends BaseDoor {
  type: "speedclick";
  giftCount: number;
  timeLimitSeconds: number;
}

export type Door = MultipleChoiceDoor | TextDoor | SpeedclickDoor;

export type DoorState = "locked" | "open" | "solved";

export interface Progress {
  solved: Set<number>;
  finaleSeen: boolean;
}

export const DOOR_COUNT = 24;
export const FINALE_DAY = 24;
export const ORDER_KEY = "adventskalender.order";
export const PROGRESS_KEY = "adventskalender.progress";
export const DATE_LOCK_KEY = "adventskalender.datelock";
export const PROGRESS_VERSION = 1;
/** Epic 1 stored a plain list under this key. It is discarded, not migrated. */
const LEGACY_SOLVED_KEY = "adventskalender.solved";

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
 * With the date rule disabled, every door is date-available.
 * Outside December: 0. December 1 to 24: the day of the month. December 25 to 31: all doors.
 */
export function availableUpTo(today: Date, dateLockEnabled = true): number {
  if (!dateLockEnabled) return DOOR_COUNT;
  const DECEMBER = 11;
  if (today.getMonth() !== DECEMBER) return 0;
  return Math.min(today.getDate(), DOOR_COUNT);
}

/** The date rule is on unless the user turned it off. Unknown values fall back to on. */
export function loadDateLock(storage: KeyValueStorage): boolean {
  return storage.getItem(DATE_LOCK_KEY) !== "off";
}

export function saveDateLock(storage: KeyValueStorage, enabled: boolean): void {
  storage.setItem(DATE_LOCK_KEY, enabled ? "on" : "off");
}

/**
 * A door is playable when it is not solved yet, its date has arrived,
 * and the previous door is solved (door 1 has no predecessor).
 */
export function isUnlocked(day: number, solved: ReadonlySet<number>, maxDay: number): boolean {
  if (day > maxDay) return false;
  return day === 1 || solved.has(day - 1);
}

export function doorState(day: number, solved: ReadonlySet<number>, maxDay: number): DoorState {
  if (solved.has(day)) return "solved";
  return isUnlocked(day, solved, maxDay) ? "open" : "locked";
}

/** Fisher-Yates shuffle of the day numbers, returns a new array. */
export function shuffleDays(days: readonly number[], random: () => number = Math.random): number[] {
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
export function loadOrCreateOrder(storage: KeyValueStorage, random: () => number = Math.random): number[] {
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDay(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 1 && (value as number) <= DOOR_COUNT;
}

/** Loads versioned progress. Unknown versions and corrupt data are discarded. */
export function loadProgress(storage: KeyValueStorage): Progress {
  storage.removeItem(LEGACY_SOLVED_KEY);
  const empty: Progress = { solved: new Set(), finaleSeen: false };
  const raw = storage.getItem(PROGRESS_KEY);
  if (raw === null) return empty;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.version !== PROGRESS_VERSION) return empty;
    const solved = Array.isArray(parsed.solved) ? parsed.solved : [];
    return {
      solved: new Set(solved.filter(isDay)),
      finaleSeen: parsed.finaleSeen === true,
    };
  } catch {
    return empty;
  }
}

export function saveProgress(storage: KeyValueStorage, progress: Progress): void {
  const payload = {
    version: PROGRESS_VERSION,
    solved: [...progress.solved].sort((a, b) => a - b),
    finaleSeen: progress.finaleSeen,
  };
  storage.setItem(PROGRESS_KEY, JSON.stringify(payload));
}

export function resetProgress(storage: KeyValueStorage): void {
  storage.removeItem(PROGRESS_KEY);
}
