import { COLORS, isWild, penaltyOf, type Card, type CardColor } from "./cards";
import { isCardPlayable, topCard, type GameState, type PlayContext } from "./game";

/**
 * What a bot is allowed to know: its own hand plus public table information.
 * Other players' hands are deliberately not part of this view.
 */
export interface BotView extends PlayContext {
  hand: readonly Card[];
  drawnCardId: string | null;
}

export type BotMove =
  | { kind: "play"; cardId: string; chosenColor?: CardColor }
  | { kind: "take-penalty" }
  | { kind: "draw" };

export function botView(state: GameState, playerIndex: number): BotView {
  return {
    hand: state.players[playerIndex].hand,
    topCard: topCard(state),
    currentColor: state.currentColor,
    pendingPenalty: state.pendingPenalty,
    drawnCardId: state.drawnCardId,
  };
}

export function chooseBotMove(view: BotView): BotMove {
  const playable = view.hand.filter(
    (card) =>
      (view.drawnCardId === null || card.id === view.drawnCardId) && isCardPlayable(card, view),
  );

  if (view.pendingPenalty > 0) {
    if (playable.length === 0) return { kind: "take-penalty" };
    const cheapest = [...playable].sort((a, b) => penaltyOf(a) - penaltyOf(b))[0];
    return playMove(cheapest, view);
  }

  if (playable.length === 0) return { kind: "draw" };

  return playMove(chooseBest(playable, view.hand), view);
}

/** Specials first, then the color the bot holds most often; wilds only as a last resort. */
function chooseBest(playable: readonly Card[], hand: readonly Card[]): Card {
  const colored = playable.filter((card) => !isWild(card));
  const pool = colored.length > 0 ? colored : playable;
  const counts = colorCounts(hand);

  const score = (card: Card): number => {
    const special = card.type === "number" ? 0 : 10;
    const color = card.color === "wild" ? 0 : (counts.get(card.color) ?? 0);
    return special + color;
  };

  return pool.reduce((best, card) => (score(card) > score(best) ? card : best), pool[0]);
}

function playMove(card: Card, view: BotView): BotMove {
  if (isWild(card)) {
    return { kind: "play", cardId: card.id, chosenColor: mostCommonColor(view.hand) };
  }
  return { kind: "play", cardId: card.id };
}

function mostCommonColor(hand: readonly Card[]): CardColor {
  const counts = colorCounts(hand);

  let best: CardColor = COLORS[0];
  let bestCount = 0;
  for (const color of COLORS) {
    const count = counts.get(color) ?? 0;
    if (count > bestCount) {
      best = color;
      bestCount = count;
    }
  }
  return best;
}

function colorCounts(hand: readonly Card[]): Map<CardColor, number> {
  const counts = new Map<CardColor, number>();
  for (const card of hand) {
    if (card.color === "wild") continue;
    counts.set(card.color, (counts.get(card.color) ?? 0) + 1);
  }
  return counts;
}
