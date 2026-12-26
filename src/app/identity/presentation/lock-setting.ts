import { Component, computed, inject } from '@angular/core';
import { AppLock } from '../application/app-lock';
import { BIOMETRY_NAMES } from '../application/ports/biometrics';

@Component({
  selector: 'app-lock-setting',
  template: `
    @if (lock.kind()) {
      <label class="ajuste-bloqueo">
        <span>
          <span class="block font-medium">Abrir Banquete con {{ name() }}</span>
          <span class="texto-suave text-sm"
            >Se pide al abrir la app y después de 5 minutos afuera.</span
          >
        </span>
        <input
          type="checkbox"
          role="switch"
          class="interruptor"
          [checked]="lock.enabled()"
          (change)="toggle($event)"
        />
      </label>
    }
  `,
})
export class LockSetting {
  protected readonly lock = inject(AppLock);
  protected readonly name = computed(() => BIOMETRY_NAMES[this.lock.kind() ?? 'face-id']);

  protected async toggle(event: Event): Promise<void> {
    const box = event.target as HTMLInputElement;
    if (!box.checked) {
      this.lock.turnOff();
      return;
    }
    box.checked = await this.lock.turnOn();
  }
}
