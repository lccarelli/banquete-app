import { Injectable, computed, signal } from '@angular/core';
import { Session } from '../domain/session';

@Injectable({ providedIn: 'root' })
export class CurrentSession {
  private readonly session = signal<Session | null>(null);

  readonly value = this.session.asReadonly();
  readonly isActive = computed(() => this.session() !== null);
  readonly token = computed(() => this.session()?.token ?? null);

  start(session: Session): void {
    this.session.set(session);
  }

  end(): void {
    this.session.set(null);
  }
}
