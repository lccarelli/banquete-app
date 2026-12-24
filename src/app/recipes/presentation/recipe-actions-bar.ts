import { Component, inject, input, output } from '@angular/core';
import { DomainError } from '@shared/domain/domain-error';
import { Icon } from '@shared/presentation/icon';
import { LikeRecipe } from '../application/like-recipe.use-case';
import { SaveRecipe } from '../application/save-recipe.use-case';
import { UnlikeRecipe } from '../application/unlike-recipe.use-case';
import { UnsaveRecipe } from '../application/unsave-recipe.use-case';
import { Recipe } from '../domain/recipe';
import { ShareButton } from './share-button';

const ACTION_ERROR = 'No pudimos guardar el cambio.';

@Component({
  selector: 'app-recipe-actions-bar',
  imports: [Icon, ShareButton],
  host: { class: 'detalle-barra' },
  template: `
    @let current = recipe();
    <nav class="detalle-barra-contenido" aria-label="Acciones de la publicación">
      <button
        type="button"
        class="barra-me-gusta"
        [class.activa]="current.likes.givenByMe"
        [attr.aria-pressed]="current.likes.givenByMe"
        [attr.aria-label]="
          (current.likes.givenByMe ? 'Quitar me gusta' : 'Dar me gusta') +
          ' (' +
          current.likes.count +
          ')'
        "
        (click)="toggleLike()"
      >
        <app-icon name="heart" [filled]="current.likes.givenByMe" />
        <span aria-hidden="true">{{ current.likes.count }}</span>
      </button>
      <app-share-button [recipeId]="current.id" buttonClass="barra-compartir" />
      <button
        type="button"
        class="barra-guardar"
        [class.guardada]="current.savedByMe"
        [attr.aria-pressed]="current.savedByMe"
        [attr.aria-label]="current.savedByMe ? 'Quitar de guardadas' : 'Guardar receta'"
        (click)="toggleSave()"
      >
        <app-icon name="bookmark" [filled]="current.savedByMe" />
        {{ current.savedByMe ? 'Guardada' : 'Guardar' }}
      </button>
    </nav>
  `,
})
export class RecipeActionsBar {
  private readonly likeRecipe = inject(LikeRecipe);
  private readonly unlikeRecipe = inject(UnlikeRecipe);
  private readonly saveRecipe = inject(SaveRecipe);
  private readonly unsaveRecipe = inject(UnsaveRecipe);

  readonly recipe = input.required<Recipe>();
  readonly changed = output<Recipe>();
  readonly failed = output<string | null>();

  protected toggleLike(): Promise<void> {
    const recipe = this.recipe();
    return this.act(() =>
      recipe.likes.givenByMe
        ? this.unlikeRecipe.execute({ recipe })
        : this.likeRecipe.execute({ recipe }),
    );
  }

  protected toggleSave(): Promise<void> {
    const recipe = this.recipe();
    return this.act(() =>
      recipe.savedByMe
        ? this.unsaveRecipe.execute({ recipe })
        : this.saveRecipe.execute({ recipe }),
    );
  }

  private async act(action: () => Promise<Recipe>): Promise<void> {
    this.failed.emit(null);
    try {
      this.changed.emit(await action());
    } catch (error) {
      this.failed.emit(error instanceof DomainError ? error.message : ACTION_ERROR);
    }
  }
}
