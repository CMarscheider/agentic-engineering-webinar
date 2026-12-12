import { Component, ElementRef, computed, effect, input, output, signal, viewChild } from '@angular/core';
import { COLOR_LABEL, COLOR_SYMBOL, COLORS, type Card, type CardColor } from '../game/cards';
import { canDraw as engineCanDraw, playableCards, topCard, type GameState } from '../game/game';
import { PlayingCard } from '../playing-card/playing-card';

@Component({
  selector: 'app-game-table',
  imports: [PlayingCard],
  templateUrl: './game-table.html',
  styleUrl: './game-table.css',
})
export class GameTable {
  readonly state = input.required<GameState>();

  readonly playCard = output<{ cardId: string; color?: CardColor }>();
  readonly draw = output<void>();
  readonly takePenalty = output<void>();
  readonly endTurn = output<void>();
  readonly callTres = output<void>();
  readonly newRound = output<void>();
  readonly toStart = output<void>();

  protected readonly colors = COLORS;
  protected readonly colorLabel = COLOR_LABEL;
  protected readonly colorSymbol = COLOR_SYMBOL;
  protected readonly pendingWild = signal<Card | null>(null);

  private readonly rulesDialog = viewChild.required<ElementRef<HTMLDialogElement>>('rulesDialog');
  private readonly colorDialog = viewChild.required<ElementRef<HTMLDialogElement>>('colorDialog');
  private readonly resultDialog = viewChild<ElementRef<HTMLDialogElement>>('resultDialog');
  private readonly tresButton = viewChild<ElementRef<HTMLButtonElement>>('tresButton');
  private readonly handSection = viewChild<ElementRef<HTMLElement>>('handSection');
  private previousTresPending = false;

  constructor() {
    effect(() => {
      const finished = this.state().status === 'finished';
      const dialog = this.resultDialog()?.nativeElement;
      if (dialog) {
        if (finished && !dialog.open) dialog.showModal();
        if (!finished && dialog.open) dialog.close();
      }
    });

    effect(() => {
      const pending = this.state().tresPending;

      if (pending) {
        this.previousTresPending = true;
        // The panel is rendered after this effect; wait for the DOM before focusing.
        setTimeout(() => this.tresButton()?.nativeElement.focus(), 0);
        return;
      }

      if (this.previousTresPending) {
        this.previousTresPending = false;
        // The call button disappears: keep keyboard focus inside the game.
        setTimeout(() => this.handSection()?.nativeElement.focus(), 0);
      }
    });
  }

  protected readonly human = computed(() => this.state().players[0]);
  protected readonly opponents = computed(() => this.state().players.slice(1));
  protected readonly top = computed(() => topCard(this.state()));
  protected readonly tresPending = computed(() => this.state().status === 'playing' && this.state().tresPending);
  protected readonly humanTurn = computed(
    () =>
      this.state().status === 'playing' &&
      !this.state().tresPending &&
      this.state().players[this.state().currentPlayerIndex].kind === 'human',
  );
  protected readonly playableIds = computed(
    () => new Set(this.humanTurn() ? playableCards(this.state(), 0).map((card) => card.id) : []),
  );
  protected readonly canDraw = computed(() => this.humanTurn() && engineCanDraw(this.state()));
  protected readonly currentColorLabel = computed(() => COLOR_LABEL[this.state().currentColor]);
  protected readonly currentColorSymbol = computed(() => COLOR_SYMBOL[this.state().currentColor]);
  protected readonly hasPenalty = computed(() => this.state().pendingPenalty > 0);
  protected readonly penaltyLabel = computed(
    () => `Strafe aufnehmen (${this.state().pendingPenalty} Karten)`,
  );
  protected readonly winnerName = computed(() => {
    const state = this.state();
    if (state.winnerIndex === null) return '';
    return state.winnerIndex === 0 ? 'Du' : state.players[state.winnerIndex].name;
  });
  protected readonly statusText = computed(() => {
    const state = this.state();
    if (state.status === 'finished') {
      return this.winnerName() === 'Du' ? 'Du hast gewonnen!' : `${this.winnerName()} gewinnt!`;
    }
    if (state.tresPending) return 'Tres! rufen — sonst 2 Strafkarten';
    const player = state.players[state.currentPlayerIndex];
    return player.kind === 'human' ? 'Du bist dran' : `${player.name} ist dran`;
  });

  protected tresCalled(playerIndex: number): boolean {
    return this.state().tresCalled.includes(playerIndex);
  }

  protected isActive(playerId: string): boolean {
    return this.state().players[this.state().currentPlayerIndex].id === playerId;
  }

  protected backs(count: number): number[] {
    return Array.from({ length: Math.min(count, 8) }, (_, index) => index);
  }

  protected selectCard(card: Card): void {
    if (!this.humanTurn() || !this.playableIds().has(card.id)) return;
    if (card.color === 'wild') {
      this.pendingWild.set(card);
      this.openDialog(this.colorDialog());
      return;
    }
    this.playCard.emit({ cardId: card.id });
  }

  protected chooseColor(color: CardColor): void {
    const card = this.pendingWild();
    this.pendingWild.set(null);
    this.closeDialog(this.colorDialog());
    if (card) this.playCard.emit({ cardId: card.id, color });
  }

  protected cancelColor(): void {
    this.pendingWild.set(null);
  }

  protected openRules(): void {
    this.openDialog(this.rulesDialog());
  }

  protected closeRules(): void {
    this.closeDialog(this.rulesDialog());
  }

  protected preventResultClose(event: Event): void {
    event.preventDefault();
  }

  private openDialog(ref: ElementRef<HTMLDialogElement>): void {
    if (!ref.nativeElement.open) ref.nativeElement.showModal();
  }

  private closeDialog(ref: ElementRef<HTMLDialogElement>): void {
    if (ref.nativeElement.open) ref.nativeElement.close();
  }
}
