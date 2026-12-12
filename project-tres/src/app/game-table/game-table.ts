import { Component, ElementRef, computed, effect, input, output, signal, viewChild } from '@angular/core';
import { COLOR_LABEL, COLOR_SYMBOL, COLORS, type Card, type CardColor } from '../game/cards';
import { selfPlayer, type TablePlayerView, type TableView } from '../game/tableView';
import { PlayingCard } from '../playing-card/playing-card';

@Component({
  selector: 'app-game-table',
  imports: [PlayingCard],
  templateUrl: './game-table.html',
  styleUrl: './game-table.css',
})
export class GameTable {
  readonly view = input.required<TableView>();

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
      const finished = this.view().status === 'finished';
      const dialog = this.resultDialog()?.nativeElement;
      if (dialog) {
        if (finished && !dialog.open) dialog.showModal();
        if (!finished && dialog.open) dialog.close();
      }
    });

    effect(() => {
      const pending = this.view().tresOpen;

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

  protected readonly self = computed(() => selfPlayer(this.view()));
  protected readonly opponents = computed(() => this.view().players.filter((player) => !player.isSelf));
  protected readonly top = computed(() => this.view().topCard);
  protected readonly tresPending = computed(() => this.view().status === 'playing' && this.view().tresOpen);
  protected readonly humanTurn = computed(() => this.view().selfTurn);
  protected readonly playableIds = computed(() => new Set(this.view().playableIds));
  protected readonly canDraw = computed(() => this.view().canDraw);
  protected readonly currentColorLabel = computed(() => COLOR_LABEL[this.view().currentColor]);
  protected readonly currentColorSymbol = computed(() => COLOR_SYMBOL[this.view().currentColor]);
  protected readonly hasPenalty = computed(() => this.view().pendingPenalty > 0);
  protected readonly penaltyLabel = computed(
    () => `Strafe aufnehmen (${this.view().pendingPenalty} Karten)`,
  );
  protected readonly winnerName = computed(() => this.view().winnerName);
  protected readonly showNewRound = computed(() => this.view().resultActions !== 'guest');
  protected readonly currentPlayer = computed(() =>
    this.view().players.find((player) => player.id === this.view().currentPlayerId),
  );
  protected readonly statusText = computed(() => {
    const view = this.view();
    if (view.status === 'finished') {
      return view.winnerIsSelf ? 'Du hast gewonnen!' : `${view.winnerName} gewinnt!`;
    }
    if (view.tresOpen) return 'Tres! rufen — sonst 2 Strafkarten';
    if (view.autoPlayed) return 'Der Host spielt für deinen Platz';
    return view.selfTurn ? 'Du bist dran' : `${this.currentPlayer()?.name ?? ''} ist dran`;
  });

  protected tresCalled(playerId: string): boolean {
    return this.view().tresCalledIds.includes(playerId);
  }

  protected isActive(player: TablePlayerView): boolean {
    return this.view().currentPlayerId === player.id;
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
