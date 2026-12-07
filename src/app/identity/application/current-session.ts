import { Injectable, computed, signal } from '@angular/core';
import { Cook } from '../domain/cook';

@Injectable({ providedIn: 'root' })
export class CurrentSession {
  private readonly signedInCook = signal<Cook | null>(null);

  readonly cook = this.signedInCook.asReadonly();
  readonly isActive = computed(() => this.signedInCook() !== null);

  start(cook: Cook): void {
    this.signedInCook.set(cook);
  }

  end(): void {
    this.signedInCook.set(null);
  }
}
