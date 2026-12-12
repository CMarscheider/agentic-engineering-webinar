import { COLORS, isWild, type Card, type CardColor } from "./cards";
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
    return playable.length > 0 ? playMove(playable[0], view) : { kind: "take-penalty" };
  }

  if (playable.length === 0) return { kind: "draw" };

  const colored = playable.find((card) => !isWild(card));
  return playMove(colored ?? playable[0], view);
}

function playMove(card: Card, view: BotView): BotMove {
  if (isWild(card)) {
    return { kind: "play", cardId: card.id, chosenColor: mostCommonColor(view.hand) };
  }
  return { kind: "play", cardId: card.id };
}

function mostCommonColor(hand: readonly Card[]): CardColor {
  const counts = new Map<CardColor, number>();
  for (const card of hand) {
    if (card.color === "wild") continue;
    counts.set(card.color, (counts.get(card.color) ?? 0) + 1);
  }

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
