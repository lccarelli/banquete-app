import { Injectable, computed, inject, signal } from '@angular/core';
import { CurrentSession } from './current-session';
import { Biometrics, BiometryKind } from './ports/biometrics';
import { LockChoice, LockPreference } from './ports/lock-preference';

const AWAY_BEFORE_LOCK_MS = 5 * 60_000;
const UNLOCK_REASON = 'Desbloqueá Banquete';

@Injectable({ providedIn: 'root' })
export class AppLock {
  private readonly biometrics = inject(Biometrics);
  private readonly preference = inject(LockPreference);
  private readonly session = inject(CurrentSession);
  private readonly saved = signal(0);
  private readonly choice = computed<LockChoice | null>(() => {
    this.saved();
    const cook = this.session.cook();
    return cook ? this.preference.choiceOf(cook.id) : null;
  });
  private awaySince: number | null = null;

  readonly kind = signal<BiometryKind | null>(null);
  readonly locked = signal(false);
  readonly enabled = computed(() => this.choice() === 'on');
  readonly offered = computed(
    () => this.kind() !== null && this.session.isActive() && this.choice() === null,
  );

  async start(): Promise<void> {
    this.kind.set(await this.biometrics.available());
    this.locked.set(this.enabled() && this.kind() !== null);
  }

  leftApp(now: number): void {
    this.awaySince = now;
  }

  cameBack(now: number): void {
    const away = this.awaySince === null ? 0 : now - this.awaySince;
    this.awaySince = null;
    if (this.enabled() && this.kind() !== null && away >= AWAY_BEFORE_LOCK_MS) {
      this.locked.set(true);
    }
  }

  async unlock(): Promise<boolean> {
    const verified = await this.biometrics.verify(UNLOCK_REASON);
    if (verified) {
      this.locked.set(false);
    }
    return verified;
  }

  async turnOn(): Promise<boolean> {
    const verified = await this.biometrics.verify('Activá el desbloqueo de Banquete');
    if (verified) {
      this.save('on');
    }
    return verified;
  }

  turnOff(): void {
    this.save('off');
  }

  release(): void {
    this.locked.set(false);
  }

  private save(choice: LockChoice): void {
    const cook = this.session.cook();
    if (cook) {
      this.preference.choose(cook.id, choice);
      this.saved.update((count) => count + 1);
    }
  }
}
