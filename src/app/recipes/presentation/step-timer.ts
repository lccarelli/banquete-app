import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { Icon } from '@shared/presentation/icon';
import { timerText } from './kitchen-times';

const SECOND = 1000;

@Component({
  selector: 'app-step-timer',
  imports: [Icon],
  template: `
    <button
      type="button"
      class="chip-temporizador"
      [attr.aria-pressed]="left() !== null"
      (click)="toggle()"
    >
      <app-icon name="clock" [small]="true" />
      @if (left(); as seconds) {
        Quedan {{ clock(seconds) }}
      } @else if (done()) {
        ¡Listo! Tocá para repetir
      } @else {
        Temporizador de {{ label() }}
      }
    </button>
  `,
})
export class StepTimer {
  readonly minutes = input.required<number>();

  protected readonly left = signal<number | null>(null);
  protected readonly done = signal(false);
  private ticking: ReturnType<typeof setInterval> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.ticking));
  }

  protected label(): string {
    return timerText(this.minutes());
  }

  protected clock(seconds: number): string {
    const rest = seconds % 60;
    return `${Math.floor(seconds / 60)}:${String(rest).padStart(2, '0')}`;
  }

  protected toggle(): void {
    clearInterval(this.ticking);
    if (this.left() !== null) {
      this.left.set(null);
      return;
    }
    this.done.set(false);
    this.left.set(this.minutes() * 60);
    this.ticking = setInterval(() => this.tick(), SECOND);
  }

  private tick(): void {
    const next = (this.left() ?? 1) - 1;
    if (next > 0) {
      this.left.set(next);
      return;
    }
    clearInterval(this.ticking);
    this.left.set(null);
    this.done.set(true);
  }
}
