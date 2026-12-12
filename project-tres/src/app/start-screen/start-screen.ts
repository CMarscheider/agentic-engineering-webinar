import { Component, output, signal } from '@angular/core';

@Component({
  selector: 'app-start-screen',
  templateUrl: './start-screen.html',
  styleUrl: './start-screen.css',
})
export class StartScreen {
  readonly start = output<number>();
  readonly multiplayer = output<void>();

  protected readonly choices = [1, 2, 3];
  protected readonly selected = signal(2);

  protected choose(count: number): void {
    this.selected.set(count);
  }

  protected begin(): void {
    this.start.emit(this.selected());
  }

  protected openMultiplayer(): void {
    this.multiplayer.emit();
  }
}
