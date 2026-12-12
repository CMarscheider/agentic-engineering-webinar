import {
  CARDS_PER_PLAYER,
  COLORS,
  buildDeck,
  isWild,
  penaltyOf,
  shuffle,
  type Card,
  type CardColor,
  type Random,
} from "./cards";

export type PlayerKind = "human" | "bot";
export type Direction = 1 | -1;
export type GameStatus = "playing" | "finished";

export interface Player {
  id: string;
  name: string;
  kind: PlayerKind;
  hand: Card[];
}

export interface PlayContext {
  topCard: Card;
  currentColor: CardColor;
  pendingPenalty: number;
}

export interface GameState {
  players: Player[];
  drawPile: Card[];
  discardPile: Card[];
  currentColor: CardColor;
  currentPlayerIndex: number;
  direction: Direction;
  pendingPenalty: number;
  /** Set right after drawing a fitting card: only this card may be played. */
  drawnCardId: string | null;
  /** Player indexes with one card left whose tres window is still open. */
  tresOpen: number[];
  /** Player indexes with one card left who already called "Tres!". */
  tresCalled: number[];
  status: GameStatus;
  winnerIndex: number | null;
}

export interface PlayerSetup {
  id: string;
  name: string;
  kind: PlayerKind;
}

export interface CreateGameOptions {
  botCount: number;
  random?: Random;
}

export const MIN_BOTS = 1;
export const MAX_BOTS = 3;
export const TRES_PENALTY = 2;

export function createGame({ botCount, random = Math.random }: CreateGameOptions): GameState {
  if (!Number.isInteger(botCount) || botCount < MIN_BOTS || botCount > MAX_BOTS) {
    throw new Error(`botCount must be between ${MIN_BOTS} and ${MAX_BOTS}`);
  }

  const setups: PlayerSetup[] = [{ id: "human", name: "Du", kind: "human" }];
  for (let index = 1; index <= botCount; index++) {
    setups.push({ id: `bot-${index}`, name: `Bot ${index}`, kind: "bot" });
  }

  return createGameWithPlayers(setups, random);
}

/** Creates a round for any mix of human and bot seats (used by multiplayer). */
export function createGameWithPlayers(
  setups: readonly PlayerSetup[],
  random: Random = Math.random,
): GameState {
  if (setups.length < 2 || setups.length > 4) {
    throw new Error("A round needs between 2 and 4 players");
  }
  if (setups.some((setup) => !setup.id || !setup.name)) {
    throw new Error("Every player needs an id and a name");
  }

  const players: Player[] = setups.map((setup) => ({ ...setup, hand: [] }));

  let drawPile = shuffle(buildDeck(), random);

  for (let round = 0; round < CARDS_PER_PLAYER; round++) {
    for (const player of players) {
      player.hand.push(drawPile.pop()!);
    }
  }

  let top = drawPile.pop()!;
  let attempts = 0;
  while (top.type !== "number" && attempts < 100) {
    drawPile.push(top);
    drawPile = shuffle(drawPile, random);
    top = drawPile.pop()!;
    attempts++;
  }

  // A pathological random source could keep returning the same special card.
  if (top.type !== "number") {
    const numberIndex = drawPile.findIndex((card) => card.type === "number");
    if (numberIndex >= 0) {
      drawPile.push(top);
      [drawPile[numberIndex], drawPile[drawPile.length - 1]] = [
        drawPile[drawPile.length - 1],
        drawPile[numberIndex],
      ];
      top = drawPile.pop()!;
    }
  }

  return {
    players,
    drawPile,
    discardPile: [top],
    currentColor: top.color as CardColor,
    currentPlayerIndex: 0,
    direction: 1,
    pendingPenalty: 0,
    drawnCardId: null,
    tresOpen: [],
    tresCalled: [],
    status: "playing",
    winnerIndex: null,
  };
}

export function topCard(state: GameState): Card {
  const card = state.discardPile[state.discardPile.length - 1];
  if (!card) throw new Error("Discard pile is empty");
  return card;
}

export function currentPlayer(state: GameState): Player {
  return state.players[state.currentPlayerIndex];
}

export function playContext(state: GameState): PlayContext {
  return {
    topCard: topCard(state),
    currentColor: state.currentColor,
    pendingPenalty: state.pendingPenalty,
  };
}

/** Rules that only need public information — safe to hand to a bot. */
export function isCardPlayable(card: Card, context: PlayContext): boolean {
  if (context.pendingPenalty > 0) {
    return penaltyOf(card) >= context.pendingPenalty;
  }
  if (isWild(card)) return true;
  if (card.color === context.currentColor) return true;

  const top = context.topCard;
  if (card.type === "number" && top.type === "number") {
    return card.value === top.value;
  }
  return card.type !== "number" && card.type === top.type;
}

export function isPlayable(state: GameState, card: Card): boolean {
  if (state.drawnCardId !== null && card.id !== state.drawnCardId) return false;
  return isCardPlayable(card, playContext(state));
}

export function playableCards(state: GameState, playerIndex = state.currentPlayerIndex): Card[] {
  return state.players[playerIndex].hand.filter((card) => isPlayable(state, card));
}

export function canDraw(state: GameState): boolean {
  return (
    state.status === "playing" &&
    state.pendingPenalty === 0 &&
    state.drawnCardId === null &&
    playableCards(state).length === 0
  );
}

export function playCard(state: GameState, cardId: string, chosenColor?: CardColor): GameState {
  assertPlaying(state);
  const next = cloneState(state);
  const playerIndex = next.currentPlayerIndex;
  const player = next.players[playerIndex];
  const cardIndex = player.hand.findIndex((card) => card.id === cardId);
  if (cardIndex === -1) throw new Error(`Card ${cardId} is not in the current hand`);
  const card = player.hand[cardIndex];

  if (!isPlayable(next, card)) throw new Error(`Card ${cardId} is not playable`);
  if (isWild(card) && !isColor(chosenColor)) throw new Error("Wild cards require a chosen color");

  player.hand.splice(cardIndex, 1);
  next.discardPile.push(card);
  next.drawnCardId = null;

  if (player.hand.length === 1) {
    if (player.kind === "bot") {
      if (!next.tresCalled.includes(playerIndex)) next.tresCalled.push(playerIndex);
    } else if (!next.tresCalled.includes(playerIndex) && !next.tresOpen.includes(playerIndex)) {
      next.tresOpen.push(playerIndex);
    }
  } else {
    clearTresFor(next, playerIndex);
  }

  if (player.hand.length === 0) {
    next.status = "finished";
    next.winnerIndex = playerIndex;
    next.pendingPenalty = 0;
    clearTresFor(next, playerIndex);
    return next;
  }

  if (next.pendingPenalty > 0) {
    next.pendingPenalty += penaltyOf(card);
    next.currentColor = isWild(card) ? chosenColor! : (card.color as CardColor);
    advance(next, 1);
    return next;
  }

  switch (card.type) {
    case "number":
      next.currentColor = card.color as CardColor;
      advance(next, 1);
      break;
    case "skip":
      advance(next, 2);
      break;
    case "reverse":
      next.direction = next.direction === 1 ? -1 : 1;
      advance(next, next.players.length === 2 ? 2 : 1);
      break;
    case "draw-two":
      next.pendingPenalty = 2;
      next.currentColor = card.color as CardColor;
      advance(next, 1);
      break;
    case "wild":
      next.currentColor = chosenColor!;
      advance(next, 1);
      break;
    case "wild-draw-four":
      next.pendingPenalty = 4;
      next.currentColor = chosenColor!;
      advance(next, 1);
      break;
  }

  return next;
}

export function drawCard(state: GameState, random: Random = Math.random): GameState {
  assertPlaying(state);
  if (state.pendingPenalty > 0) throw new Error("Take the penalty or stack a draw card first");
  if (state.drawnCardId !== null) throw new Error("Play the drawn card or end the turn");
  if (playableCards(state).length > 0) throw new Error("A card in hand already fits");

  const next = cloneState(state);
  const card = drawOne(next, random);

  if (!card) {
    advance(next, 1);
    return next;
  }

  next.players[next.currentPlayerIndex].hand.push(card);
  syncTres(next);
  if (isCardPlayable(card, playContext(next))) {
    next.drawnCardId = card.id;
  } else {
    advance(next, 1);
  }

  return next;
}

export function takePenalty(state: GameState, random: Random = Math.random): GameState {
  assertPlaying(state);
  if (state.pendingPenalty <= 0) throw new Error("There is no open penalty");

  const next = cloneState(state);
  const player = next.players[next.currentPlayerIndex];

  for (let index = 0; index < state.pendingPenalty; index++) {
    const card = drawOne(next, random);
    if (!card) break;
    player.hand.push(card);
  }

  next.pendingPenalty = 0;
  syncTres(next);
  advance(next, 1);
  return next;
}

/** A human confirms the call during their own three-second window. */
export function callTres(state: GameState, playerIndex = 0): GameState {
  if (!state.tresOpen.includes(playerIndex)) {
    throw new Error("There is no tres call pending for this player");
  }

  const next = cloneState(state);
  next.tresOpen = next.tresOpen.filter((index) => index !== playerIndex);
  if (next.players[playerIndex].hand.length === 1 && !next.tresCalled.includes(playerIndex)) {
    next.tresCalled.push(playerIndex);
  }
  return next;
}

/** The window passed without a call: that player draws two penalty cards. */
export function applyTresPenalty(
  state: GameState,
  playerIndex = 0,
  random: Random = Math.random,
): GameState {
  if (!state.tresOpen.includes(playerIndex)) return state;

  const next = cloneState(state);
  for (let index = 0; index < TRES_PENALTY; index++) {
    const card = drawOne(next, random);
    if (!card) break;
    next.players[playerIndex].hand.push(card);
  }

  next.tresOpen = next.tresOpen.filter((entry) => entry !== playerIndex);
  syncTres(next);
  return next;
}

export function endTurn(state: GameState): GameState {
  assertPlaying(state);
  if (state.drawnCardId === null) throw new Error("There is no drawn card to end the turn with");

  const next = cloneState(state);
  next.drawnCardId = null;
  advance(next, 1);
  return next;
}

function drawOne(state: GameState, random: Random): Card | null {
  if (state.drawPile.length === 0) {
    if (state.discardPile.length <= 1) return null;
    const top = state.discardPile[state.discardPile.length - 1];
    const rest = state.discardPile.slice(0, -1);
    state.discardPile = [top];
    state.drawPile = shuffle(rest, random);
  }
  return state.drawPile.pop() ?? null;
}

function advance(state: GameState, steps: number): void {
  const count = state.players.length;
  state.currentPlayerIndex = ((state.currentPlayerIndex + state.direction * steps) % count + count) % count;
}

function cloneState(state: GameState): GameState {
  return {
    ...state,
    players: state.players.map((player) => ({ ...player, hand: [...player.hand] })),
    drawPile: [...state.drawPile],
    discardPile: [...state.discardPile],
    tresOpen: [...state.tresOpen],
    tresCalled: [...state.tresCalled],
  };
}

/** A player with anything other than one card cannot be under a tres call. */
function syncTres(state: GameState): void {
  const stillAtOne = (index: number) => state.players[index]?.hand.length === 1;
  state.tresCalled = state.tresCalled.filter(stillAtOne);
  state.tresOpen = state.tresOpen.filter(
    (index) => stillAtOne(index) && !state.tresCalled.includes(index),
  );
}

function clearTresFor(state: GameState, playerIndex: number): void {
  state.tresCalled = state.tresCalled.filter((index) => index !== playerIndex);
  state.tresOpen = state.tresOpen.filter((index) => index !== playerIndex);
}

function assertPlaying(state: GameState): void {
  if (state.status !== "playing") throw new Error("The round is already finished");
}

function isColor(value: unknown): value is CardColor {
  return typeof value === "string" && (COLORS as readonly string[]).includes(value);
}
