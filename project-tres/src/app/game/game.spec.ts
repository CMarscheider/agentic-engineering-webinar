import { describe, expect, it } from "vitest";
import type { Card, CardColor, CardType } from "./cards";
import {
  applyTresPenalty,
  callTres,
  createGame,
  drawCard,
  endTurn,
  isCardPlayable,
  isPlayable,
  playableCards,
  playCard,
  takePenalty,
  topCard,
  type GameState,
  type PlayContext,
} from "./game";

const card = (id: string, color: CardColor | "wild", type: CardType, value: number | null = null): Card => ({
  id,
  color,
  type,
  value,
});

const top: Card = card("top", "red", "number", 5);

function makePlayer(hand: Card[], kind: "human" | "bot" = "human") {
  return { id: kind === "human" ? "human" : `bot-${hand.length}`, name: kind === "human" ? "Du" : "Bot", kind, hand };
}

function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    players: [makePlayer([]), makePlayer([], "bot")],
    drawPile: [],
    discardPile: [top],
    currentColor: "red",
    currentPlayerIndex: 0,
    direction: 1,
    pendingPenalty: 0,
    drawnCardId: null,
    status: "playing",
    winnerIndex: null,
    tresOpen: [],
    tresCalled: [],
    ...overrides,
  };
}

const context = (topCard: Card, currentColor = topCard.color as CardColor, pendingPenalty = 0): PlayContext => ({
  topCard,
  currentColor,
  pendingPenalty,
});

/** Deterministic random source for reproducible shuffles. */
function seeded(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("createGame", () => {
  it("deals seven cards to the human and every bot", () => {
    const state = createGame({ botCount: 2, random: seeded(1) });
    expect(state.players).toHaveLength(3);
    expect(state.players[0].kind).toBe("human");
    expect(state.players.every((player) => player.hand.length === 7)).toBe(true);
    expect(state.drawPile).toHaveLength(108 - 21 - 1);
  });

  it("starts with an open number card and its color", () => {
    const state = createGame({ botCount: 1, random: seeded(2) });
    expect(topCard(state).type).toBe("number");
    expect(state.currentColor).toBe(topCard(state).color);
  });

  it("starts with the human, direction 1 and no penalty", () => {
    const state = createGame({ botCount: 3, random: seeded(3) });
    expect(state.currentPlayerIndex).toBe(0);
    expect(state.direction).toBe(1);
    expect(state.pendingPenalty).toBe(0);
    expect(state.status).toBe("playing");
    expect(state.tresOpen).toEqual([]);
    expect(state.tresCalled).toEqual([]);
  });

  it("rejects an unsupported bot count", () => {
    expect(() => createGame({ botCount: 0 })).toThrow();
    expect(() => createGame({ botCount: 4 })).toThrow();
  });
});

describe("matching", () => {
  it("accepts the same color", () => {
    expect(isCardPlayable(card("a", "red", "number", 9), context(top))).toBe(true);
    expect(isCardPlayable(card("b", "red", "skip"), context(top))).toBe(true);
  });

  it("accepts the same number", () => {
    expect(isCardPlayable(card("a", "blue", "number", 5), context(top))).toBe(true);
  });

  it("accepts the same symbol", () => {
    const skipTop = card("skip-top", "red", "skip");
    expect(isCardPlayable(card("a", "blue", "skip"), context(skipTop))).toBe(true);
    expect(isCardPlayable(card("b", "blue", "reverse"), context(skipTop))).toBe(false);
  });

  it("rejects cards that match neither color nor value", () => {
    expect(isCardPlayable(card("a", "blue", "number", 9), context(top))).toBe(false);
  });

  it("always accepts wild cards", () => {
    expect(isCardPlayable(card("w", "wild", "wild"), context(top))).toBe(true);
    expect(isCardPlayable(card("w4", "wild", "wild-draw-four"), context(top))).toBe(true);
  });

  it("uses the chosen color after a wild card", () => {
    const wildTop = card("wild-top", "wild", "wild");
    expect(isCardPlayable(card("green", "green", "number", 2), context(wildTop, "green"))).toBe(true);
    expect(isCardPlayable(card("red", "red", "number", 2), context(wildTop, "green"))).toBe(false);
  });

  it("only allows stackable draw cards during an open penalty", () => {
    const penalty = context(top, "red", 2);
    expect(isCardPlayable(card("two", "blue", "draw-two"), penalty)).toBe(true);
    expect(isCardPlayable(card("four", "wild", "wild-draw-four"), penalty)).toBe(true);
    expect(isCardPlayable(card("wild", "wild", "wild"), penalty)).toBe(false);
    expect(isCardPlayable(card("red", "red", "number", 7), penalty)).toBe(false);
  });

  it("does not allow a draw two on top of a wild draw four", () => {
    expect(isCardPlayable(card("two", "red", "draw-two"), context(top, "red", 4))).toBe(false);
    expect(isCardPlayable(card("four", "wild", "wild-draw-four"), context(top, "red", 4))).toBe(true);
  });
});

describe("playing cards", () => {
  it("advances to the next player after a number card", () => {
    const state = makeState({ players: [makePlayer([card("seven", "red", "number", 7), card("blue", "blue", "number", 2)]), makePlayer([], "bot")] });
    const next = playCard(state, "seven");
    expect(next.currentPlayerIndex).toBe(1);
    expect(next.players[0].hand).toHaveLength(1);
    expect(topCard(next).id).toBe("seven");
  });

  it("advances two players after a skip", () => {
    const state = makeState({
      players: [makePlayer([card("skip", "red", "skip"), card("blue", "blue", "number", 2)]), makePlayer([], "bot"), makePlayer([], "bot")],
    });
    expect(playCard(state, "skip").currentPlayerIndex).toBe(2);
  });

  it("reverses direction for more than two players", () => {
    const state = makeState({
      players: [makePlayer([card("rev", "red", "reverse"), card("blue", "blue", "number", 2)]), makePlayer([], "bot"), makePlayer([], "bot")],
    });
    const next = playCard(state, "rev");
    expect(next.direction).toBe(-1);
    expect(next.currentPlayerIndex).toBe(2);
  });

  it("acts as a skip with two players", () => {
    const state = makeState({
      players: [makePlayer([card("rev", "red", "reverse"), card("blue", "blue", "number", 2)]), makePlayer([], "bot")],
    });
    const next = playCard(state, "rev");
    expect(next.direction).toBe(-1);
    expect(next.currentPlayerIndex).toBe(0);
  });

  it("opens a two-card penalty after a draw two", () => {
    const state = makeState({ players: [makePlayer([card("two", "red", "draw-two"), card("blue", "blue", "number", 2)]), makePlayer([], "bot")] });
    const next = playCard(state, "two");
    expect(next.pendingPenalty).toBe(2);
    expect(next.currentColor).toBe("red");
    expect(next.currentPlayerIndex).toBe(1);
  });

  it("requires a color for wild cards and applies it", () => {
    const state = makeState({ players: [makePlayer([card("wild", "wild", "wild"), card("blue", "blue", "number", 2)]), makePlayer([], "bot")] });
    expect(() => playCard(state, "wild")).toThrow();
    const next = playCard(state, "wild", "green");
    expect(next.currentColor).toBe("green");
    expect(next.currentPlayerIndex).toBe(1);
  });

  it("opens a four-card penalty after a wild draw four", () => {
    const state = makeState({ players: [makePlayer([card("four", "wild", "wild-draw-four"), card("blue", "blue", "number", 2)]), makePlayer([], "bot")] });
    const next = playCard(state, "four", "yellow");
    expect(next.pendingPenalty).toBe(4);
    expect(next.currentColor).toBe("yellow");
  });

  it("rejects cards that do not match and unknown ids", () => {
    const state = makeState({ players: [makePlayer([card("blue", "blue", "number", 9)]), makePlayer([], "bot")] });
    expect(() => playCard(state, "blue")).toThrow();
    expect(() => playCard(state, "missing")).toThrow();
  });

  it("does not mutate the previous state", () => {
    const state = makeState({ players: [makePlayer([card("seven", "red", "number", 7), card("blue", "blue", "number", 2)]), makePlayer([], "bot")] });
    playCard(state, "seven");
    expect(state.players[0].hand).toHaveLength(2);
    expect(topCard(state).id).toBe("top");
  });
});

describe("stacking", () => {
  it("adds a draw two onto an open penalty", () => {
    const state = makeState({
      players: [makePlayer([]), makePlayer([card("two", "blue", "draw-two"), card("blue", "blue", "number", 2)], "bot"), makePlayer([], "bot")],
      currentPlayerIndex: 1,
      pendingPenalty: 2,
    });
    const next = playCard(state, "two");
    expect(next.pendingPenalty).toBe(4);
    expect(next.currentColor).toBe("blue");
    expect(next.currentPlayerIndex).toBe(2);
  });

  it("adds a wild draw four onto an open penalty with a chosen color", () => {
    const state = makeState({
      players: [makePlayer([]), makePlayer([card("four", "wild", "wild-draw-four"), card("blue", "blue", "number", 2)], "bot"), makePlayer([], "bot")],
      currentPlayerIndex: 1,
      pendingPenalty: 2,
    });
    const next = playCard(state, "four", "green");
    expect(next.pendingPenalty).toBe(6);
    expect(next.currentColor).toBe("green");
  });

  it("rejects a draw two on top of a wild draw four", () => {
    const state = makeState({
      players: [makePlayer([]), makePlayer([card("two", "blue", "draw-two"), card("blue", "blue", "number", 2)], "bot")],
      currentPlayerIndex: 1,
      pendingPenalty: 4,
    });
    expect(() => playCard(state, "two")).toThrow();
  });

  it("draws the penalty, clears it and skips the player", () => {
    const state = makeState({
      players: [makePlayer([]), makePlayer([], "bot"), makePlayer([], "bot")],
      drawPile: [card("a", "red", "number", 1), card("b", "blue", "number", 2)],
      currentPlayerIndex: 1,
      pendingPenalty: 2,
    });
    const next = takePenalty(state);
    expect(next.players[1].hand).toHaveLength(2);
    expect(next.pendingPenalty).toBe(0);
    expect(next.currentPlayerIndex).toBe(2);
  });

  it("draws only as many cards as are available", () => {
    const state = makeState({
      players: [makePlayer([]), makePlayer([], "bot"), makePlayer([], "bot")],
      drawPile: [card("a", "red", "number", 1)],
      currentPlayerIndex: 1,
      pendingPenalty: 4,
    });
    const next = takePenalty(state);
    expect(next.players[1].hand).toHaveLength(1);
    expect(next.pendingPenalty).toBe(0);
  });
});

describe("drawing", () => {
  it("is not allowed while a card fits", () => {
    const state = makeState({ players: [makePlayer([card("red", "red", "number", 7)]), makePlayer([], "bot")] });
    expect(() => drawCard(state)).toThrow();
  });

  it("is not allowed during an open penalty", () => {
    const state = makeState({ players: [makePlayer([]), makePlayer([], "bot")], pendingPenalty: 2 });
    expect(() => drawCard(state)).toThrow();
  });

  it("keeps the turn when the drawn card fits", () => {
    const state = makeState({
      players: [makePlayer([card("blue", "blue", "number", 2)]), makePlayer([], "bot")],
      drawPile: [card("drawn", "red", "number", 9)],
    });
    const next = drawCard(state);
    expect(next.drawnCardId).toBe("drawn");
    expect(next.currentPlayerIndex).toBe(0);
    expect(next.players[0].hand).toHaveLength(2);
  });

  it("ends the turn when the drawn card does not fit", () => {
    const state = makeState({
      players: [makePlayer([card("blue", "blue", "number", 2)]), makePlayer([], "bot")],
      drawPile: [card("drawn", "blue", "number", 9)],
    });
    const next = drawCard(state);
    expect(next.drawnCardId).toBeNull();
    expect(next.currentPlayerIndex).toBe(1);
  });

  it("reshuffles the discard pile when the draw pile is empty", () => {
    const state = makeState({
      players: [makePlayer([card("blue", "blue", "number", 2)]), makePlayer([], "bot")],
      drawPile: [],
      discardPile: [card("old", "green", "number", 3), card("top", "red", "number", 5)],
    });
    const next = drawCard(state, seeded(4));
    expect(topCard(next).id).toBe("top");
    expect(next.discardPile).toHaveLength(1);
    expect(next.players[0].hand).toHaveLength(2);
  });

  it("ends the turn without a card when nothing is left", () => {
    const state = makeState({
      players: [makePlayer([card("blue", "blue", "number", 2)]), makePlayer([], "bot")],
      drawPile: [],
      discardPile: [top],
    });
    const next = drawCard(state);
    expect(next.players[0].hand).toHaveLength(1);
    expect(next.currentPlayerIndex).toBe(1);
  });

  it("lets the player end the turn after drawing a fitting card", () => {
    const state = makeState({
      players: [makePlayer([card("blue", "blue", "number", 2)]), makePlayer([], "bot")],
      drawPile: [card("drawn", "red", "number", 9)],
    });
    const afterDraw = drawCard(state);
    const next = endTurn(afterDraw);
    expect(next.drawnCardId).toBeNull();
    expect(next.currentPlayerIndex).toBe(1);
    expect(() => endTurn(makeState())).toThrow();
  });
});

describe("playable cards in the UI", () => {
  it("only offers stackable draw cards during a penalty", () => {
    const state = makeState({
      players: [
        makePlayer([
          card("red", "red", "number", 7),
          card("wild", "wild", "wild"),
          card("two", "blue", "draw-two"),
          card("four", "wild", "wild-draw-four"),
        ]),
        makePlayer([], "bot"),
      ],
      pendingPenalty: 2,
    });
    expect(playableCards(state).map((entry) => entry.id)).toEqual(["two", "four"]);
  });

  it("restricts play to the freshly drawn card", () => {
    const state = makeState({
      players: [makePlayer([card("four", "red", "number", 4), card("seven", "red", "number", 7)]), makePlayer([], "bot")],
      drawnCardId: "four",
    });
    expect(playableCards(state).map((entry) => entry.id)).toEqual(["four"]);
    expect(isPlayable(state, card("seven", "red", "number", 7))).toBe(false);
  });
});

describe("round end", () => {
  it("finishes when the last card is played", () => {
    const state = makeState({
      players: [makePlayer([card("seven", "red", "number", 7)]), makePlayer([], "bot")],
    });
    const next = playCard(state, "seven");
    expect(next.status).toBe("finished");
    expect(next.winnerIndex).toBe(0);
  });

  it("lets the penalty expire when the last card is a draw card", () => {
    const state = makeState({
      players: [makePlayer([card("two", "red", "draw-two")]), makePlayer([], "bot")],
    });
    const next = playCard(state, "two");
    expect(next.status).toBe("finished");
    expect(next.pendingPenalty).toBe(0);
    expect(next.winnerIndex).toBe(0);
    expect(next.tresOpen).toEqual([]);
  });
});

describe("tres call", () => {
  it("asks the human to call after playing the second-to-last card", () => {
    const state = makeState({
      players: [
        makePlayer([card("seven", "red", "number", 7), card("blue", "blue", "number", 2)]),
        makePlayer([], "bot"),
      ],
    });
    const next = playCard(state, "seven");
    expect(next.players[0].hand).toHaveLength(1);
    expect(next.tresOpen).toContain(0);
    expect(next.tresCalled).not.toContain(0);
  });

  it("lets bots call automatically", () => {
    const state = makeState({
      players: [
        makePlayer([]),
        makePlayer([card("seven", "red", "number", 7), card("blue", "blue", "number", 2)], "bot"),
      ],
      currentPlayerIndex: 1,
    });
    const next = playCard(state, "seven");
    expect(next.players[1].hand).toHaveLength(1);
    expect(next.tresOpen).toEqual([]);
    expect(next.tresCalled).toContain(1);
  });

  it("clears the pending call when the human calls tres", () => {
    const pending = makeState({
      players: [makePlayer([card("blue", "blue", "number", 2)]), makePlayer([], "bot")],
      tresOpen: [0],
    });
    const next = callTres(pending);
    expect(next.tresOpen).toEqual([]);
    expect(next.tresCalled).toContain(0);
  });

  it("rejects a call without a pending warning", () => {
    expect(() => callTres(makeState())).toThrow();
  });

  it("draws two penalty cards when the call expires", () => {
    const pending = makeState({
      players: [makePlayer([card("blue", "blue", "number", 2)]), makePlayer([], "bot")],
      drawPile: [card("a", "red", "number", 1), card("b", "green", "number", 2)],
      tresOpen: [0],
    });
    const next = applyTresPenalty(pending, 0, seeded(5));
    expect(next.players[0].hand).toHaveLength(3);
    expect(next.tresOpen).toEqual([]);
    expect(next.tresCalled).not.toContain(0);
  });

  it("draws only the cards that are available for the penalty", () => {
    const pending = makeState({
      players: [makePlayer([card("blue", "blue", "number", 2)]), makePlayer([], "bot")],
      drawPile: [card("a", "red", "number", 1)],
      tresOpen: [0],
    });
    expect(applyTresPenalty(pending).players[0].hand).toHaveLength(2);
  });

  it("does nothing when no call is pending", () => {
    const state = makeState({
      players: [makePlayer([card("blue", "blue", "number", 2)]), makePlayer([], "bot")],
    });
    expect(applyTresPenalty(state).players[0].hand).toHaveLength(1);
  });

  it("drops the call when the hand grows before the next turn", () => {
    const state = makeState({
      players: [makePlayer([card("blue", "blue", "number", 2)]), makePlayer([], "bot")],
      drawPile: [card("a", "red", "number", 1), card("b", "green", "number", 2)],
      pendingPenalty: 2,
      tresOpen: [0],
      tresCalled: [0],
    });
    const next = takePenalty(state, seeded(6));
    expect(next.players[0].hand).toHaveLength(3);
    expect(next.tresOpen).toEqual([]);
    expect(next.tresCalled).not.toContain(0);
  });
});

describe("tres windows for multiple humans", () => {
  it("opens a window for whichever human plays down to one card", () => {
    const state = makeState({
      players: [
        makePlayer([]),
        makePlayer([card("seven", "red", "number", 7), card("blue", "blue", "number", 2)]),
      ],
      currentPlayerIndex: 1,
    });
    const next = playCard(state, "seven");
    expect(next.tresOpen).toContain(1);
    expect(next.tresCalled).toEqual([]);
  });

  it("lets each human close only their own window", () => {
    const state = makeState({
      players: [
        makePlayer([card("blue", "blue", "number", 2)]),
        makePlayer([card("green", "green", "number", 3)]),
      ],
      tresOpen: [0, 1],
    });
    const next = callTres(state, 1);
    expect(next.tresOpen).toEqual([0]);
    expect(next.tresCalled).toEqual([1]);
  });

  it("applies the penalty to the player whose window expired", () => {
    const state = makeState({
      players: [
        makePlayer([card("blue", "blue", "number", 2)]),
        makePlayer([card("green", "green", "number", 3)]),
      ],
      drawPile: [card("a", "red", "number", 1), card("b", "red", "number", 2)],
      tresOpen: [0, 1],
    });
    const next = applyTresPenalty(state, 1, seeded(7));
    expect(next.players[1].hand).toHaveLength(3);
    expect(next.players[0].hand).toHaveLength(1);
    expect(next.tresOpen).toEqual([0]);
  });
});
