import { describe, expect, it } from "vitest";
import type { Card, CardColor, CardType } from "./cards";
import type { GameState } from "./game";
import {
  toPublicGameState,
  viewFromGameState,
  viewFromPublicState,
  type PublicGameState,
} from "./tableView";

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
      {
        id: "a",
        name: "Ada",
        kind: "human",
        hand: [card("red-7", "red", "number", 7), card("blue-9", "blue", "number", 9), card("wild", "wild", "wild")],
      },
      { id: "b", name: "Bo", kind: "human", hand: [card("green-3", "green", "number", 3)] },
    ],
    drawPile: [card("deck", "blue", "number", 4), card("deck-2", "green", "number", 8)],
    discardPile: [top],
    currentColor: "red",
    currentPlayerIndex: 0,
    direction: 1,
    pendingPenalty: 0,
    drawnCardId: null,
    tresOpen: [],
    tresCalled: [],
    status: "playing",
    winnerIndex: null,
    ...overrides,
  };
}

describe("viewFromGameState", () => {
  it("shows only the viewer's hand and keeps opponents private", () => {
    const view = viewFromGameState(makeState(), "a", "host");
    expect(view.selfTurn).toBe(true);
    expect(view.players.find((player) => player.id === "a")?.hand).toHaveLength(3);
    expect(view.players.find((player) => player.id === "b")?.hand).toEqual([]);
    expect(view.players.find((player) => player.id === "b")?.handCount).toBe(1);
  });

  it("offers only fitting cards to the player whose turn it is", () => {
    const view = viewFromGameState(makeState(), "a", "host");
    expect(view.playableIds).toEqual(["red-7", "wild"]);
    expect(view.canDraw).toBe(false);
  });

  it("does not offer actions when it is not the viewer's turn", () => {
    const view = viewFromGameState(makeState({ currentPlayerIndex: 1 }), "a", "host");
    expect(view.selfTurn).toBe(false);
    expect(view.playableIds).toEqual([]);
    expect(view.canDraw).toBe(false);
  });

  it("blocks actions while the viewer's tres window is open", () => {
    const view = viewFromGameState(makeState({ tresOpen: [0] }), "a", "host");
    expect(view.tresOpen).toBe(true);
    expect(view.selfTurn).toBe(false);
    expect(view.playableIds).toEqual([]);
  });

  it("names the winner and marks a self win", () => {
    const view = viewFromGameState(
      makeState({ status: "finished", winnerIndex: 0 }),
      "a",
      "host",
    );
    expect(view.winnerName).toBe("Ada");
    expect(view.winnerIsSelf).toBe(true);
  });
});

describe("toPublicGameState", () => {
  it("strips every hand and maps indexes to player ids", () => {
    const state = makeState({ tresOpen: [0], tresCalled: [1] });
    const publicState = toPublicGameState(state);
    expect(publicState.players).toEqual([
      { id: "a", name: "Ada", kind: "human", handCount: 3, autoPlay: false },
      { id: "b", name: "Bo", kind: "human", handCount: 1, autoPlay: false },
    ]);
    expect(publicState.tresOpen).toEqual(["a"]);
    expect(publicState.tresCalled).toEqual(["b"]);
    expect(JSON.stringify(publicState)).not.toContain("red-7");
  });
});

describe("viewFromPublicState", () => {
  const publicState = (overrides: Partial<PublicGameState> = {}): PublicGameState => ({
    players: [
      { id: "a", name: "Ada", kind: "human", handCount: 3, autoPlay: false },
      { id: "b", name: "Bo", kind: "human", handCount: 1, autoPlay: false },
    ],
    topCard: top,
    currentColor: "red",
    currentPlayerId: "a",
    direction: 1,
    pendingPenalty: 0,
    drawnCardId: null,
    tresOpen: [],
    tresCalled: [],
    status: "playing",
    winnerId: null,
    drawPileCount: 2,
    ...overrides,
  });

  it("combines public table data with the guest's own hand", () => {
    const hand = [card("red-7", "red", "number", 7), card("blue-9", "blue", "number", 9)];
    const view = viewFromPublicState(publicState(), "a", hand);
    expect(view.selfTurn).toBe(true);
    expect(view.playableIds).toEqual(["red-7"]);
    expect(view.players.find((player) => player.id === "a")?.hand).toEqual(hand);
    expect(view.players.find((player) => player.id === "b")?.hand).toEqual([]);
  });

  it("locks the table while a guest is played by the host", () => {
    const state = publicState({
      players: [
        { id: "a", name: "Ada", kind: "human", handCount: 3, autoPlay: true },
        { id: "b", name: "Bo", kind: "human", handCount: 1, autoPlay: false },
      ],
    });
    const view = viewFromPublicState(state, "a", [card("red-7", "red", "number", 7)]);
    expect(view.autoPlayed).toBe(true);
    expect(view.selfTurn).toBe(false);
    expect(view.playableIds).toEqual([]);
    expect(view.canDraw).toBe(false);
  });

  it("lets the guest draw when nothing fits", () => {
    const view = viewFromPublicState(publicState(), "a", [card("blue-9", "blue", "number", 9)]);
    expect(view.playableIds).toEqual([]);
    expect(view.canDraw).toBe(true);
  });
});
