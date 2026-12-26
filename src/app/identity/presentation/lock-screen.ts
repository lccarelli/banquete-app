import { Component, DestroyRef, computed, effect, inject, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { AppLock } from '../application/app-lock';
import { CurrentSession } from '../application/current-session';
import { BIOMETRY_NAMES } from '../application/ports/biometrics';
import { SignOut } from '../application/sign-out.use-case';

@Component({
  selector: 'app-lock-screen',
  template: `
    @if (lock.locked()) {
      <section class="bloqueo" aria-label="Banquete bloqueado">
        @if (session.cook(); as cook) {
          <img class="bloqueo-avatar" [src]="cook.avatarUrl ?? 'avatar.svg'" alt="" />
          <p class="titulo">Hola, {{ cook.displayName }}</p>
        }
        <p class="texto-suave">Banquete está bloqueado.</p>
        <button type="button" class="boton-principal w-full" (click)="unlock()">
          Desbloquear con {{ name() }}
        </button>
        <button type="button" class="enlace" (click)="leave()">Salir de la cuenta</button>
      </section>
    }
  `,
})
export class LockScreen {
  protected readonly lock = inject(AppLock);
  protected readonly session = inject(CurrentSession);
  private readonly signOut = inject(SignOut);
  private readonly router = inject(Router);
  protected readonly name = computed(() => BIOMETRY_NAMES[this.lock.kind() ?? 'face-id']);

  constructor() {
    effect(() => {
      if (this.lock.locked()) {
        untracked(() => void this.lock.unlock());
      }
    });
    const follow = () =>
      document.hidden ? this.lock.leftApp(Date.now()) : this.lock.cameBack(Date.now());
    document.addEventListener('visibilitychange', follow);
    inject(DestroyRef).onDestroy(() => document.removeEventListener('visibilitychange', follow));
  }

  protected unlock(): void {
    void this.lock.unlock();
  }

  protected async leave(): Promise<void> {
    await this.signOut.execute();
    this.lock.release();
    await this.router.navigateByUrl('/sign-in', { replaceUrl: true });
  }
}
