import { Component, computed, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { CardColor } from '../game/cards';
import { GameTable } from '../game-table/game-table';
import { RoomService } from './room.service';
import type { PlayerRow } from './types';

@Component({
  selector: 'app-multiplayer',
  imports: [FormsModule, GameTable],
  templateUrl: './multiplayer-screen.html',
  styleUrl: './multiplayer-screen.css',
})
export class MultiplayerScreen {
  readonly exit = output<void>();

  protected readonly rooms = inject(RoomService);
  protected readonly name = signal(this.rooms.savedName());
  protected readonly code = signal('');
  protected readonly copied = signal(false);

  protected readonly seats = computed(() =>
    [0, 1, 2, 3].map(
      (seat) => this.rooms.players().find((player) => player.seat === seat) ?? null,
    ),
  );
  protected readonly joinedCount = computed(() => this.rooms.players().length);
  protected readonly canStart = computed(
    () => this.rooms.isHost() && this.joinedCount() >= 2 && !this.rooms.busy(),
  );
  protected readonly isSelf = (player: PlayerRow) => player.id === this.rooms.selfPlayerId();

  protected createRoom(): void {
    if (!this.name().trim()) {
      this.rooms.error.set('Bitte gib zuerst deinen Namen ein.');
      return;
    }
    void this.rooms.createRoom(this.name());
  }

  protected joinRoom(): void {
    if (!this.name().trim()) {
      this.rooms.error.set('Bitte gib zuerst deinen Namen ein.');
      return;
    }
    if (!/^\d{6}$/.test(this.code().trim())) {
      this.rooms.error.set('Der Raum-Code besteht aus 6 Ziffern.');
      return;
    }
    void this.rooms.joinRoom(this.code(), this.name());
  }

  protected resumeRoom(): void {
    void this.rooms.resume();
  }

  protected async copyCode(): Promise<void> {
    const code = this.rooms.room()?.code;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1800);
    } catch {
      this.copied.set(false);
    }
  }

  protected start(): void {
    void this.rooms.startRound();
  }

  protected addBot(): void {
    void this.rooms.addBot();
  }

  protected remove(player: PlayerRow): void {
    void this.rooms.removePlayer(player.id);
  }

  protected takeOver(player: PlayerRow): void {
    void this.rooms.setAutoPlay(player.id, true);
  }

  protected giveBack(player: PlayerRow): void {
    void this.rooms.setAutoPlay(player.id, false);
  }

  protected play(cardId: string, color?: CardColor): void {
    void this.rooms.perform('play', cardId, color);
  }

  protected draw(): void {
    void this.rooms.perform('draw');
  }

  protected takePenalty(): void {
    void this.rooms.perform('take-penalty');
  }

  protected endTurn(): void {
    void this.rooms.perform('end-turn');
  }

  protected callTres(): void {
    void this.rooms.perform('call-tres');
  }

  protected newRound(): void {
    void this.rooms.startRound();
  }

  protected async leaveRoom(): Promise<void> {
    await this.rooms.leave();
    this.exit.emit();
  }

  protected backToMenu(): void {
    this.rooms.backToEntry();
    this.exit.emit();
  }

  protected goToMenu(): void {
    this.exit.emit();
  }
}
