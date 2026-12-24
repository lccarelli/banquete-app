import { Component } from '@angular/core';

const DISHES = ['locro-y-empanadas', 'asado', 'locro', 'alfajores', 'humitas', 'guiso'];

@Component({
  selector: 'app-access-photo-panel',
  host: { class: 'panel-publicaciones' },
  template: `
    <div class="panel-fotos" aria-hidden="true">
      @for (dish of dishes; track dish; let first = $first) {
        <span class="panel-foto" [class.panel-foto-ancha]="first">
          <img class="panel-imagen" [src]="'comidas/' + dish + '.jpg'" alt="" />
        </span>
      }
    </div>
  `,
})
export class AccessPhotoPanel {
  protected readonly dishes = DISHES;
}
