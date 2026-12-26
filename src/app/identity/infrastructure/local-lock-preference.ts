import { Injectable } from '@angular/core';
import { LockChoice, LockPreference } from '../application/ports/lock-preference';

const keyOf = (cookId: string) => `banquete.bloqueo.${cookId}`;

@Injectable()
export class LocalLockPreference implements LockPreference {
  choiceOf(cookId: string): LockChoice | null {
    const choice = localStorage.getItem(keyOf(cookId));
    return choice === 'on' || choice === 'off' ? choice : null;
  }

  choose(cookId: string, choice: LockChoice): void {
    localStorage.setItem(keyOf(cookId), choice);
  }
}
