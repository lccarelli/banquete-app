import { Injectable, computed, signal } from '@angular/core';

const MINIMUM_SHIFT = 8;
const TOP_ZONE = 64;
const BOTTOM_ZONE = 8;

@Injectable({ providedIn: 'root' })
export class ScrollDirection {
  private position = 0;
  private readonly goingUp = signal(false);
  private readonly atTop = signal(true);
  private readonly atBottom = signal(false);

  readonly showBars = computed(() => this.atTop() || this.goingUp() || this.atBottom());

  constructor() {
    window.addEventListener('scroll', () => this.onScroll(), { passive: true });
  }

  private onScroll(): void {
    const current = Math.max(0, window.scrollY);
    const height = document.documentElement.scrollHeight;
    this.atTop.set(current <= TOP_ZONE);
    this.atBottom.set(
      height > window.innerHeight && current + window.innerHeight >= height - BOTTOM_ZONE,
    );
    const shift = current - this.position;
    if (Math.abs(shift) < MINIMUM_SHIFT) {
      return;
    }
    this.goingUp.set(shift < 0);
    this.position = current;
  }
}
