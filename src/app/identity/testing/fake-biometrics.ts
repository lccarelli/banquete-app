import { Biometrics, BiometryKind } from '../application/ports/biometrics';
import { LockChoice, LockPreference } from '../application/ports/lock-preference';

export class FakeBiometrics implements Biometrics {
  kind: BiometryKind | null = 'face-id';
  answer = true;
  readonly reasons: string[] = [];

  async available(): Promise<BiometryKind | null> {
    return this.kind;
  }

  async verify(reason: string): Promise<boolean> {
    this.reasons.push(reason);
    return this.answer;
  }
}

export class InMemoryLockPreference implements LockPreference {
  readonly choices = new Map<string, LockChoice>();

  choiceOf(cookId: string): LockChoice | null {
    return this.choices.get(cookId) ?? null;
  }

  choose(cookId: string, choice: LockChoice): void {
    this.choices.set(cookId, choice);
  }
}
