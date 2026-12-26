export type LockChoice = 'on' | 'off';

export abstract class LockPreference {
  abstract choiceOf(cookId: string): LockChoice | null;
  abstract choose(cookId: string, choice: LockChoice): void;
}
