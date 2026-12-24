import { Component, input, output, signal } from '@angular/core';
import { Icon } from '@shared/presentation/icon';

@Component({
  selector: 'app-remove-recipe-button',
  imports: [Icon],
  template: `
    @if (confirming()) {
      <div class="eliminar-publicacion" role="group" aria-labelledby="confirmar-eliminar-receta">
        <span id="confirmar-eliminar-receta" class="eliminar-publicacion-pregunta">
          ¿Eliminar?
          <span class="eliminar-publicacion-aviso">No se puede deshacer</span>
        </span>
        <button
          type="button"
          class="boton-peligro"
          [disabled]="removing()"
          aria-label="Sí, eliminar la receta"
          (click)="confirmed.emit()"
        >
          {{ removing() ? 'Eliminando…' : 'Sí' }}
        </button>
        <button
          type="button"
          class="boton-secundario"
          [disabled]="removing()"
          aria-label="No eliminar, cancelar"
          (click)="confirming.set(false)"
        >
          No
        </button>
      </div>
    } @else {
      <button
        type="button"
        class="boton-icono boton-icono-peligro"
        title="Eliminar receta"
        (click)="confirming.set(true)"
      >
        <app-icon name="trash" />
        <span [class.texto-oculto]="!labelled()">Eliminar receta</span>
      </button>
    }
  `,
})
export class RemoveRecipeButton {
  readonly removing = input(false);
  readonly labelled = input(false);
  readonly confirmed = output<void>();

  protected readonly confirming = signal(false);
}
