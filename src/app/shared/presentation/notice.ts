import { Component, input, output } from '@angular/core';
import { Icon } from './icon';

@Component({
  selector: 'app-notice',
  imports: [Icon],
  template: `
    <div class="aviso" role="alert">
      <div>
        <p class="aviso-titulo">{{ title() }}</p>
        <div class="whitespace-pre-line"><ng-content /></div>
      </div>
      <button type="button" class="boton-icono" aria-label="Cerrar" (click)="closed.emit()">
        <app-icon name="close" />
      </button>
    </div>
  `,
})
export class Notice {
  readonly title = input.required<string>();
  readonly closed = output<void>();
}
