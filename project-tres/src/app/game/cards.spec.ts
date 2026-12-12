import { describe, expect, it } from "vitest";
import { COLORS, DECK_SIZE, buildDeck, penaltyOf, shuffle, type Card } from "./cards";

describe("buildDeck", () => {
  const deck = buildDeck();

  it("creates the full deck with unique ids", () => {
    expect(deck).toHaveLength(DECK_SIZE);
    expect(new Set(deck.map((card) => card.id)).size).toBe(DECK_SIZE);
  });

  it("creates 25 cards per color", () => {
    for (const color of COLORS) {
      const cards = deck.filter((card) => card.color === color);
      expect(cards).toHaveLength(25);
      expect(cards.filter((card) => card.type === "number" && card.value === 0)).toHaveLength(1);
      for (let value = 1; value <= 9; value++) {
        expect(cards.filter((card) => card.type === "number" && card.value === value)).toHaveLength(2);
      }
      for (const type of ["skip", "reverse", "draw-two"] as const) {
        expect(cards.filter((card) => card.type === type)).toHaveLength(2);
      }
    }
  });

  it("creates four wild and four wild draw four cards", () => {
    expect(deck.filter((card) => card.type === "wild")).toHaveLength(4);
    expect(deck.filter((card) => card.type === "wild-draw-four")).toHaveLength(4);
  });
});

describe("penaltyOf", () => {
  const card = (type: Card["type"]): Card => ({ id: "x", color: "red", type, value: null });

  it("returns 2 for draw two", () => expect(penaltyOf(card("draw-two"))).toBe(2));
  it("returns 4 for wild draw four", () => expect(penaltyOf(card("wild-draw-four"))).toBe(4));
  it("returns 0 for other cards", () => {
    expect(penaltyOf(card("number"))).toBe(0);
    expect(penaltyOf(card("skip"))).toBe(0);
    expect(penaltyOf(card("reverse"))).toBe(0);
    expect(penaltyOf(card("wild"))).toBe(0);
  });
});

describe("shuffle", () => {
  const cards = Array.from({ length: 10 }, (_, index) => ({ id: String(index) }) as Card);

  it("returns a permutation without mutating the input", () => {
    const result = shuffle(cards, () => 0.42);
    expect([...result].sort((a, b) => a.id.localeCompare(b.id))).toEqual(cards);
    expect(cards.map((card) => card.id)).toEqual(["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]);
  });

  it("is deterministic for a fixed random source", () => {
    expect(shuffle(cards, () => 0.1)).toEqual(shuffle(cards, () => 0.1));
  });
});
