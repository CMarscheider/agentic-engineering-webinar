import { describe, expect, it } from "vitest";
import type { Card, CardColor, CardType } from "./cards";
import { botView, chooseBotMove } from "./bot";
import type { GameState } from "./game";

const card = (id: string, color: CardColor | "wild", type: CardType, value: number | null = null): Card => ({
  id,
  color,
  type,
  value,
});

const top: Card = card("top", "red", "number", 5);

function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    players: [
      { id: "human", name: "Du", kind: "human", hand: [card("human-card", "red", "number", 7)] },
      { id: "bot-1", name: "Bot 1", kind: "bot", hand: [] },
      { id: "bot-2", name: "Bot 2", kind: "bot", hand: [] },
    ],
    drawPile: [card("deck", "blue", "number", 4)],
    discardPile: [top],
    currentColor: "red",
    currentPlayerIndex: 1,
    direction: 1,
    pendingPenalty: 0,
    drawnCardId: null,
    tresPending: false,
    tresCalled: [],
    status: "playing",
    winnerIndex: null,
    ...overrides,
  };
}

describe("botView", () => {
  it("contains only the bot's own hand and public information", () => {
    const state = makeState();
    const view = botView(state, 1);
    expect(view.hand).toBe(state.players[1].hand);
    expect(view.topCard).toBe(top);
    expect(view.currentColor).toBe("red");
    expect(view.pendingPenalty).toBe(0);
    expect(JSON.stringify(view)).not.toContain("human-card");
    expect("players" in view).toBe(false);
  });
});

describe("chooseBotMove", () => {
  it("plays a matching card", () => {
    const view = { hand: [card("blue", "blue", "number", 2), card("red", "red", "number", 9)], topCard: top, currentColor: "red" as CardColor, pendingPenalty: 0, drawnCardId: null };
    expect(chooseBotMove(view)).toEqual({ kind: "play", cardId: "red" });
  });

  it("keeps wild cards for later when a colored card fits", () => {
    const view = {
      hand: [card("wild", "wild", "wild"), card("red", "red", "number", 9)],
      topCard: top,
      currentColor: "red" as CardColor,
      pendingPenalty: 0,
      drawnCardId: null,
    };
    expect(chooseBotMove(view)).toEqual({ kind: "play", cardId: "red" });
  });

  it("picks the most common color for a wild card", () => {
    const view = {
      hand: [
        card("wild", "wild", "wild"),
        card("blue-1", "blue", "number", 1),
        card("blue-2", "blue", "number", 2),
        card("red-3", "red", "number", 3),
      ],
      topCard: card("green-top", "green", "number", 5),
      currentColor: "green" as CardColor,
      pendingPenalty: 0,
      drawnCardId: null,
    };
    expect(chooseBotMove(view)).toEqual({ kind: "play", cardId: "wild", chosenColor: "blue" });
  });

  it("stacks a draw card onto an open penalty", () => {
    const view = {
      hand: [card("two", "blue", "draw-two"), card("red", "red", "number", 9)],
      topCard: top,
      currentColor: "red" as CardColor,
      pendingPenalty: 2,
      drawnCardId: null,
    };
    expect(chooseBotMove(view)).toEqual({ kind: "play", cardId: "two" });
  });

  it("takes the penalty when it cannot stack", () => {
    const view = {
      hand: [card("red", "red", "number", 9)],
      topCard: top,
      currentColor: "red" as CardColor,
      pendingPenalty: 4,
      drawnCardId: null,
    };
    expect(chooseBotMove(view)).toEqual({ kind: "take-penalty" });
  });

  it("draws when no card fits", () => {
    const view = {
      hand: [card("blue", "blue", "number", 2)],
      topCard: top,
      currentColor: "red" as CardColor,
      pendingPenalty: 0,
      drawnCardId: null,
    };
    expect(chooseBotMove(view)).toEqual({ kind: "draw" });
  });

  it("plays only the freshly drawn card when one is marked", () => {
    const view = {
      hand: [card("drawn", "red", "number", 9), card("other", "red", "number", 8)],
      topCard: top,
      currentColor: "red" as CardColor,
      pendingPenalty: 0,
      drawnCardId: "drawn",
    };
    expect(chooseBotMove(view)).toEqual({ kind: "play", cardId: "drawn" });
  });

  it("prefers a special card over a number", () => {
    const view = {
      hand: [card("seven", "red", "number", 7), card("skip", "red", "skip")],
      topCard: top,
      currentColor: "red" as CardColor,
      pendingPenalty: 0,
      drawnCardId: null,
    };
    expect(chooseBotMove(view)).toEqual({ kind: "play", cardId: "skip" });
  });

  it("prefers the color it holds most often", () => {
    const view = {
      hand: [card("blue-5", "blue", "number", 5), card("red-7", "red", "number", 7), card("red-2", "red", "number", 2)],
      topCard: top,
      currentColor: "red" as CardColor,
      pendingPenalty: 0,
      drawnCardId: null,
    };
    expect(chooseBotMove(view)).toEqual({ kind: "play", cardId: "red-7" });
  });

  it("stacks the draw two before the wild draw four", () => {
    const view = {
      hand: [card("four", "wild", "wild-draw-four"), card("two", "blue", "draw-two")],
      topCard: top,
      currentColor: "red" as CardColor,
      pendingPenalty: 2,
      drawnCardId: null,
    };
    expect(chooseBotMove(view)).toEqual({ kind: "play", cardId: "two" });
  });
});
