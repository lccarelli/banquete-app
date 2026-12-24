import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { DomainError } from '@shared/domain/domain-error';
import { GetRecipe } from '../application/get-recipe.use-case';
import { LikeRecipe } from '../application/like-recipe.use-case';
import { CurrentCook } from '../application/ports/current-cook';
import { RemoveRecipe } from '../application/remove-recipe.use-case';
import { SaveRecipe } from '../application/save-recipe.use-case';
import { UnlikeRecipe } from '../application/unlike-recipe.use-case';
import { UnsaveRecipe } from '../application/unsave-recipe.use-case';
import { Recipe } from '../domain/recipe';
import { RecipeNotFound } from '../domain/recipe-not-found';
import { Remover } from '../domain/remover';
import { RemovedRecipes } from './removed-recipes';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/presentation/icon';
import { Notice } from '@shared/presentation/notice';
import { RelativeDatePipe } from '@shared/presentation/relative-date.pipe';
import { KIND_LABELS } from './recipe-labels';
import { RecipeSheet } from './recipe-sheet';
import { RemoveRecipeButton } from './remove-recipe-button';
import { ShareButton } from './share-button';

const LOAD_ERROR = 'No pudimos traer la receta.';
const ACTION_ERROR = 'No pudimos guardar el cambio.';

@Component({
  selector: 'app-recipe-detail',
  imports: [
    DatePipe,
    RouterLink,
    Icon,
    Notice,
    RelativeDatePipe,
    RecipeSheet,
    RemoveRecipeButton,
    ShareButton,
  ],
  templateUrl: './recipe-detail.html',
})
export class RecipeDetail implements OnInit {
  private readonly getRecipe = inject(GetRecipe);
  private readonly likeRecipe = inject(LikeRecipe);
  private readonly unlikeRecipe = inject(UnlikeRecipe);
  private readonly saveRecipe = inject(SaveRecipe);
  private readonly unsaveRecipe = inject(UnsaveRecipe);
  private readonly removeRecipe = inject(RemoveRecipe);
  private readonly currentCook = inject(CurrentCook);
  private readonly removedRecipes = inject(RemovedRecipes);

  readonly recipeId = input.required<string>();
  readonly removed = output<void>();
  readonly missing = output<void>();
  readonly commentsRequested = output<void>();

  protected readonly recipe = signal<Recipe | null>(null);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly remover = signal<Remover | null>(null);
  protected readonly gone = signal(false);
  protected readonly removing = signal(false);
  protected readonly actionError = signal<string | null>(null);
  protected readonly kindLabels = KIND_LABELS;

  ngOnInit(): void {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.errorMessage.set(null);
    this.remover.set(await this.currentCook.asRemover().catch(() => null));
    try {
      this.recipe.set(await this.getRecipe.execute({ recipeId: this.recipeId() }));
    } catch (error) {
      this.errorMessage.set(error instanceof DomainError ? error.message : LOAD_ERROR);
      if (error instanceof RecipeNotFound) {
        this.gone.set(true);
        this.missing.emit();
      }
    }
  }

  protected async remove(recipe: Recipe): Promise<void> {
    this.removing.set(true);
    await this.act(async () => {
      await this.removeRecipe.execute({ recipe });
      this.removedRecipes.add(recipe.id);
      this.removed.emit();
    });
    this.removing.set(false);
  }

  protected async toggleLike(recipe: Recipe): Promise<void> {
    await this.act(async () =>
      this.recipe.set(
        recipe.likes.givenByMe
          ? await this.unlikeRecipe.execute({ recipe })
          : await this.likeRecipe.execute({ recipe }),
      ),
    );
  }

  protected async toggleSave(recipe: Recipe): Promise<void> {
    await this.act(async () =>
      this.recipe.set(
        recipe.savedByMe
          ? await this.unsaveRecipe.execute({ recipe })
          : await this.saveRecipe.execute({ recipe }),
      ),
    );
  }

  private async act(action: () => Promise<void>): Promise<void> {
    this.actionError.set(null);
    try {
      await action();
    } catch (error) {
      this.actionError.set(error instanceof DomainError ? error.message : ACTION_ERROR);
    }
  }
}
