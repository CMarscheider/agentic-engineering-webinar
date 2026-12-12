export const COLORS = ["red", "yellow", "green", "blue"] as const;

export type CardColor = (typeof COLORS)[number];
export type CardColorOrWild = CardColor | "wild";
export type CardType = "number" | "skip" | "reverse" | "draw-two" | "wild" | "wild-draw-four";
export type Random = () => number;

export interface Card {
  id: string;
  color: CardColorOrWild;
  type: CardType;
  value: number | null;
}

export const DECK_SIZE = 108;
export const CARDS_PER_PLAYER = 7;

const SPECIAL_TYPES = ["skip", "reverse", "draw-two"] as const;

export const COLOR_LABEL: Record<CardColor, string> = {
  red: "Rot",
  yellow: "Gelb",
  green: "Grün",
  blue: "Blau",
};

export const COLOR_SYMBOL: Record<CardColor, string> = {
  red: "●",
  yellow: "★",
  green: "▲",
  blue: "■",
};

export const TYPE_LABEL: Record<CardType, string> = {
  number: "Zahl",
  skip: "Aussetzen",
  reverse: "Drehen",
  "draw-two": "+2",
  wild: "Farbwahl",
  "wild-draw-four": "+4 Farbwahl",
};

export function buildDeck(): Card[] {
  const cards: Card[] = [];

  for (const color of COLORS) {
    cards.push({ id: `${color}-number-0`, color, type: "number", value: 0 });
    for (let value = 1; value <= 9; value++) {
      cards.push({ id: `${color}-number-${value}-a`, color, type: "number", value });
      cards.push({ id: `${color}-number-${value}-b`, color, type: "number", value });
    }
    for (const type of SPECIAL_TYPES) {
      cards.push({ id: `${color}-${type}-a`, color, type, value: null });
      cards.push({ id: `${color}-${type}-b`, color, type, value: null });
    }
  }

  for (let index = 1; index <= 4; index++) {
    cards.push({ id: `wild-${index}`, color: "wild", type: "wild", value: null });
    cards.push({ id: `wild-draw-four-${index}`, color: "wild", type: "wild-draw-four", value: null });
  }

  return cards;
}

/** Fisher-Yates shuffle. Returns a new array and leaves the input untouched. */
export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const target = Math.floor(random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

export function penaltyOf(card: Card): number {
  if (card.type === "draw-two") return 2;
  if (card.type === "wild-draw-four") return 4;
  return 0;
}

export function isWild(card: Card): boolean {
  return card.color === "wild";
}
