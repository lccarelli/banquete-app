import { Component, ElementRef, inject, signal } from '@angular/core';
import { Icon } from './icon';

@Component({
  selector: 'app-password-field',
  imports: [Icon],
  template: `
    <div class="campo-clave">
      <ng-content />
      <button
        type="button"
        class="boton-ojo"
        [attr.aria-label]="visible() ? 'Ocultar clave' : 'Mostrar clave'"
        [attr.aria-pressed]="visible()"
        (click)="toggle()"
      >
        <app-icon [name]="visible() ? 'eyeCrossed' : 'eye'" />
      </button>
    </div>
  `,
})
export class PasswordField {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly visible = signal(false);

  protected toggle(): void {
    this.visible.update((visible) => !visible);
    const input = this.host.nativeElement.querySelector('input');
    if (input) {
      input.type = this.visible() ? 'text' : 'password';
    }
  }
}
