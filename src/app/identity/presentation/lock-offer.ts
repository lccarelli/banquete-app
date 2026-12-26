import { Component, computed, inject } from '@angular/core';
import { AppLock } from '../application/app-lock';
import { BIOMETRY_NAMES } from '../application/ports/biometrics';

@Component({
  selector: 'app-lock-offer',
  template: `
    @if (lock.offered()) {
      <aside class="oferta-bloqueo" aria-label="Abrir con {{ name() }}">
        <p class="font-medium">¿Querés abrir Banquete con {{ name() }}?</p>
        <p class="texto-suave text-sm">
          Así, si alguien usa tu teléfono, no puede entrar a tu cuenta. Lo podés cambiar desde
          Editar mi perfil.
        </p>
        <div class="oferta-bloqueo-acciones">
          <button type="button" class="boton-secundario" (click)="lock.turnOff()">Ahora no</button>
          <button type="button" class="boton-principal" (click)="turnOn()">Activar</button>
        </div>
      </aside>
    }
  `,
})
export class LockOffer {
  protected readonly lock = inject(AppLock);
  protected readonly name = computed(() => BIOMETRY_NAMES[this.lock.kind() ?? 'face-id']);

  protected turnOn(): void {
    void this.lock.turnOn();
  }
}
