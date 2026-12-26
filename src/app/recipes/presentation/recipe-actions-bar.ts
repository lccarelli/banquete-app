import { Component, inject, input, output, signal } from '@angular/core';
import { DomainError } from '@shared/domain/domain-error';
import { Icon } from '@shared/presentation/icon';
import { LikeRecipe } from '../application/like-recipe.use-case';
import { SaveRecipe } from '../application/save-recipe.use-case';
import { UnlikeRecipe } from '../application/unlike-recipe.use-case';
import { Recipe } from '../domain/recipe';
import { SaveToSheet } from './save-to-sheet';
import { ShareButton } from './share-button';

const ACTION_ERROR = 'No pudimos guardar el cambio.';

@Component({
  selector: 'app-recipe-actions-bar',
  imports: [Icon, SaveToSheet, ShareButton],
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
        aria-haspopup="dialog"
        [attr.aria-label]="current.savedByMe ? 'Guardada, elegir dónde' : 'Guardar receta'"
        (click)="save()"
      >
        <app-icon name="bookmark" [filled]="current.savedByMe" />
        {{ current.savedByMe ? 'Guardada' : 'Guardar' }}
      </button>
    </nav>
    @if (choosing()) {
      <app-save-to-sheet
        [recipe]="current"
        (changed)="changed.emit($event)"
        (closed)="choosing.set(false)"
      />
    }
  `,
})
export class RecipeActionsBar {
  private readonly likeRecipe = inject(LikeRecipe);
  private readonly unlikeRecipe = inject(UnlikeRecipe);
  private readonly saveRecipe = inject(SaveRecipe);

  readonly recipe = input.required<Recipe>();
  readonly changed = output<Recipe>();
  readonly failed = output<string | null>();

  protected readonly choosing = signal(false);

  protected toggleLike(): Promise<void> {
    const recipe = this.recipe();
    return this.act(() =>
      recipe.likes.givenByMe
        ? this.unlikeRecipe.execute({ recipe })
        : this.likeRecipe.execute({ recipe }),
    );
  }

  protected async save(): Promise<void> {
    const recipe = this.recipe();
    if (!recipe.savedByMe) {
      await this.act(() => this.saveRecipe.execute({ recipe }));
    }
    this.choosing.set(true);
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
