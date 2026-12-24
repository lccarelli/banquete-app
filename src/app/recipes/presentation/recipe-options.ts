import { Component, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/presentation/icon';
import { RemoveRecipeButton } from './remove-recipe-button';

@Component({
  selector: 'app-recipe-options',
  imports: [RouterLink, Icon, RemoveRecipeButton],
  host: { class: 'detalle-opciones' },
  template: `
    <button
      type="button"
      class="boton-icono boton-flotante-foto"
      aria-label="Más opciones"
      [attr.aria-expanded]="open()"
      (click)="open.set(!open())"
    >
      <app-icon name="more" />
    </button>
    @if (open()) {
      <div class="opciones-menu" role="group" aria-label="Opciones de la publicación">
        @if (canEdit()) {
          <a class="opciones-item" [routerLink]="['/recipes', recipeId(), 'edit']">
            <app-icon name="pencil" />
            Editar publicación
          </a>
        }
        @if (canRemove()) {
          <app-remove-recipe-button
            [labelled]="true"
            [removing]="removing()"
            (confirmed)="removed.emit()"
          />
        }
      </div>
    }
  `,
})
export class RecipeOptions {
  readonly recipeId = input.required<string>();
  readonly canEdit = input(false);
  readonly canRemove = input(false);
  readonly removing = input(false);
  readonly removed = output<void>();

  protected readonly open = signal(false);
}
