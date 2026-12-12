import type { Card, CardColor } from "./cards";
import {
  canDraw as engineCanDraw,
  isCardPlayable,
  playableCards,
  topCard,
  type GameState,
  type PlayContext,
} from "./game";

export type ResultActions = "single" | "host" | "guest";

export interface TablePlayerView {
  id: string;
  name: string;
  kind: "human" | "bot";
  handCount: number;
  /** Cards are only included for the person looking at the table. */
  hand: readonly Card[];
  isSelf: boolean;
}

export interface TableView {
  selfId: string;
  selfTurn: boolean;
  currentPlayerId: string;
  players: TablePlayerView[];
  topCard: Card;
  currentColor: CardColor;
  pendingPenalty: number;
  drawnCardId: string | null;
  playableIds: readonly string[];
  canDraw: boolean;
  tresOpen: boolean;
  autoPlayed: boolean;
  tresCalledIds: readonly string[];
  status: "playing" | "finished";
  winnerName: string;
  winnerIsSelf: boolean;
  drawPileCount: number;
  resultActions: ResultActions;
}

/** Builds the view for the host (or the local single-player round) from the full state. */
export function viewFromGameState(
  state: GameState,
  selfId: string,
  resultActions: ResultActions = "single",
): TableView {
  const selfIndex = state.players.findIndex((player) => player.id === selfId);
  const selfTurn =
    state.status === "playing" &&
    selfIndex === state.currentPlayerIndex &&
    !state.tresOpen.includes(selfIndex);
  const top = topCard(state);
  const winner = state.winnerIndex === null ? null : state.players[state.winnerIndex];

  return {
    selfId,
    selfTurn,
    currentPlayerId: state.players[state.currentPlayerIndex].id,
    players: state.players.map((player) => ({
      id: player.id,
      name: player.name,
      kind: player.kind,
      handCount: player.hand.length,
      hand: player.id === selfId ? player.hand : [],
      isSelf: player.id === selfId,
    })),
    topCard: top,
    currentColor: state.currentColor,
    pendingPenalty: state.pendingPenalty,
    drawnCardId: state.drawnCardId,
    playableIds:
      selfTurn && selfIndex >= 0 ? playableCards(state, selfIndex).map((card) => card.id) : [],
    canDraw: selfTurn && engineCanDraw(state),
    tresOpen: selfIndex >= 0 && state.tresOpen.includes(selfIndex),
    autoPlayed: false,
    tresCalledIds: state.tresCalled.map((index) => state.players[index].id),
    status: state.status,
    winnerName: winner?.name ?? "",
    winnerIsSelf: winner?.id === selfId,
    drawPileCount: state.drawPile.length,
    resultActions,
  };
}

/** Public information about a multiplayer round (never contains other hands). */
export interface PublicPlayerState {
  id: string;
  name: string;
  kind: "human" | "bot";
  handCount: number;
  autoPlay: boolean;
}

export interface PublicGameState {
  players: PublicPlayerState[];
  topCard: Card;
  currentColor: CardColor;
  currentPlayerId: string;
  direction: 1 | -1;
  pendingPenalty: number;
  drawnCardId: string | null;
  tresOpen: string[];
  tresCalled: string[];
  status: "playing" | "finished";
  winnerId: string | null;
  drawPileCount: number;
}

/** Strips every hand from the state so it can be shared with all room members. */
export function toPublicGameState(state: GameState): PublicGameState {
  return {
    players: state.players.map((player) => ({
      id: player.id,
      name: player.name,
      kind: player.kind,
      handCount: player.hand.length,
      autoPlay: false,
    })),
    topCard: topCard(state),
    currentColor: state.currentColor,
    currentPlayerId: state.players[state.currentPlayerIndex].id,
    direction: state.direction,
    pendingPenalty: state.pendingPenalty,
    drawnCardId: state.drawnCardId,
    tresOpen: state.tresOpen.map((index) => state.players[index].id),
    tresCalled: state.tresCalled.map((index) => state.players[index].id),
    status: state.status,
    winnerId: state.winnerIndex === null ? null : state.players[state.winnerIndex].id,
    drawPileCount: state.drawPile.length,
  };
}

/** Builds the view for a guest from public table data plus their own hand. */
export function viewFromPublicState(
  state: PublicGameState,
  selfId: string,
  selfHand: readonly Card[],
  resultActions: ResultActions = "guest",
): TableView {
  const self = state.players.find((player) => player.id === selfId);
  const autoPlayed = self?.autoPlay ?? false;
  const selfTurn =
    !autoPlayed &&
    state.status === "playing" &&
    state.currentPlayerId === selfId &&
    !state.tresOpen.includes(selfId);
  const context: PlayContext = {
    topCard: state.topCard,
    currentColor: state.currentColor,
    pendingPenalty: state.pendingPenalty,
  };
  const fitting = selfHand.filter(
    (card) => (state.drawnCardId === null || card.id === state.drawnCardId) && isCardPlayable(card, context),
  );
  const winner = state.winnerId === null ? null : state.players.find((player) => player.id === state.winnerId);

  return {
    selfId,
    selfTurn,
    currentPlayerId: state.currentPlayerId,
    players: state.players.map((player) => ({
      id: player.id,
      name: player.name,
      kind: player.kind,
      handCount: player.handCount,
      hand: player.id === selfId ? selfHand : [],
      isSelf: player.id === selfId,
    })),
    topCard: state.topCard,
    currentColor: state.currentColor,
    pendingPenalty: state.pendingPenalty,
    drawnCardId: state.drawnCardId,
    playableIds: selfTurn ? fitting.map((card) => card.id) : [],
    canDraw:
      selfTurn &&
      state.pendingPenalty === 0 &&
      state.drawnCardId === null &&
      fitting.length === 0,
    tresOpen: state.tresOpen.includes(selfId),
    autoPlayed,
    tresCalledIds: state.tresCalled,
    status: state.status,
    winnerName: winner?.name ?? "",
    winnerIsSelf: winner?.id === selfId,
    drawPileCount: state.drawPileCount,
    resultActions,
  };
}

export function selfPlayer(view: TableView): TablePlayerView | undefined {
  return view.players.find((player) => player.isSelf);
}
