import { Component, computed, input, output } from '@angular/core';
import { COLOR_LABEL, COLOR_SYMBOL, TYPE_LABEL, type Card } from '../game/cards';

@Component({
  selector: 'app-playing-card',
  templateUrl: './playing-card.html',
  styleUrl: './playing-card.css',
})
export class PlayingCard {
  readonly card = input.required<Card>();
  readonly playable = input(false);
  readonly static = input(false);
  readonly selected = output<void>();

  protected readonly colorName = computed(() => {
    const color = this.card().color;
    return color === 'wild' ? 'Wild' : COLOR_LABEL[color];
  });

  protected readonly corner = computed(() => {
    const color = this.card().color;
    return color === 'wild' ? 'W' : COLOR_SYMBOL[color];
  });

  protected readonly main = computed(() => {
    const card = this.card();
    switch (card.type) {
      case 'number':
        return String(card.value);
      case 'skip':
        return '⊘';
      case 'reverse':
        return '⇄';
      case 'draw-two':
        return '+2';
      case 'wild':
        return 'W';
      case 'wild-draw-four':
        return '+4';
    }
  });

  protected readonly sublabel = computed(() => TYPE_LABEL[this.card().type]);

  protected readonly label = computed(() => {
    const card = this.card();
    if (card.type === 'number') return `${this.colorName()} ${card.value}`;
    return `${this.colorName()} ${TYPE_LABEL[card.type]}`;
  });

  protected readonly classes = computed(
    () =>
      `card--${this.card().color}${this.playable() ? ' card--playable' : ''}${this.static() ? ' card--static' : ''}`,
  );
}
