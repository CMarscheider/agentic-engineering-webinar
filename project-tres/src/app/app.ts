import { Component, effect, signal } from '@angular/core';
import { botView, chooseBotMove } from './game/bot';
import type { CardColor } from './game/cards';
import {
  applyTresPenalty as applyTresPenaltyCards,
  callTres as callTresMove,
  createGame,
  drawCard,
  endTurn as finishTurn,
  playCard as playMove,
  takePenalty as takePenaltyCards,
  type GameState,
} from './game/game';
import { GameTable } from './game-table/game-table';
import { StartScreen } from './start-screen/start-screen';

const BOT_DELAY_MS = 700;
const TRES_WINDOW_MS = 3000;

@Component({
  selector: 'app-root',
  imports: [StartScreen, GameTable],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly state = signal<GameState | null>(null);
  protected readonly announcement = signal('');
  private readonly botCount = signal(2);

  constructor() {
    effect((onCleanup) => {
      const state = this.state();
      if (!state || state.status !== 'playing') return;

      if (state.tresPending) {
        const timer = setTimeout(() => this.expireTres(), TRES_WINDOW_MS);
        onCleanup(() => clearTimeout(timer));
        return;
      }

      if (state.players[state.currentPlayerIndex].kind !== 'bot') return;

      const timer = setTimeout(() => this.runBotTurn(), BOT_DELAY_MS);
      onCleanup(() => clearTimeout(timer));
    });
  }

  protected start(botCount: number): void {
    this.botCount.set(botCount);
    this.state.set(createGame({ botCount }));
  }

  protected newRound(): void {
    this.state.set(createGame({ botCount: this.botCount() }));
  }

  protected toStart(): void {
    this.state.set(null);
  }

  protected play(cardId: string, color?: CardColor): void {
    this.update((state) => playMove(state, cardId, color));
  }

  protected draw(): void {
    this.update((state) => drawCard(state));
  }

  protected takePenalty(): void {
    this.update((state) => takePenaltyCards(state));
  }

  protected endTurn(): void {
    this.update((state) => finishTurn(state));
  }

  protected callTres(): void {
    this.update((state) => callTresMove(state));
    this.announce('Tres gerufen!');
  }

  private expireTres(): void {
    const state = this.state();
    if (!state || !state.tresPending) return;

    const before = state.players[0].hand.length;
    const next = applyTresPenaltyCards(state);
    this.state.set(next);
    if (next.players[0].hand.length > before) {
      this.announce('2 Strafkarten gezogen.');
    }
  }

  private announce(message: string): void {
    this.announcement.set(message);
    setTimeout(() => {
      if (this.announcement() === message) this.announcement.set('');
    }, 4000);
  }

  private runBotTurn(): void {
    const state = this.state();
    if (!state || state.status !== 'playing') return;
    if (state.players[state.currentPlayerIndex].kind !== 'bot') return;

    const move = chooseBotMove(botView(state, state.currentPlayerIndex));
    if (move.kind === 'play') {
      this.play(move.cardId, move.chosenColor);
    } else if (move.kind === 'take-penalty') {
      this.takePenalty();
    } else {
      this.draw();
    }
  }

  private update(action: (state: GameState) => GameState): void {
    const state = this.state();
    if (!state) return;
    try {
      this.state.set(action(state));
    } catch (error) {
      console.error('Ungültige Spielaktion', error);
    }
  }
}
