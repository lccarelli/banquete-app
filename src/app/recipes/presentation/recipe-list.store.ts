import { Injectable, computed, inject, signal } from '@angular/core';
import { DomainError } from '@shared/domain/domain-error';
import { CurrentCook } from '../application/ports/current-cook';
import { RemoveRecipe } from '../application/remove-recipe.use-case';
import { LikeRecipe } from '../application/like-recipe.use-case';
import { SaveRecipe } from '../application/save-recipe.use-case';
import { UnlikeRecipe } from '../application/unlike-recipe.use-case';
import { UnsaveRecipe } from '../application/unsave-recipe.use-case';
import { Recipe } from '../domain/recipe';
import { FeedCursor, RecipePage } from '../domain/recipe-page';
import { Remover } from '../domain/remover';
import { RemovedRecipes } from './removed-recipes';

const LOAD_ERROR = 'No pudimos traer las recetas.';
const LIKE_ERROR = 'No pudimos guardar tu me gusta.';
const SAVE_ERROR = 'No pudimos guardar la receta.';
const REMOVE_ERROR = 'No pudimos borrar la receta.';

export type RecipeSource = (after: FeedCursor | null) => Promise<RecipePage>;

@Injectable()
export class RecipeListStore {
  private readonly likeRecipe = inject(LikeRecipe);
  private readonly unlikeRecipe = inject(UnlikeRecipe);
  private readonly saveRecipe = inject(SaveRecipe);
  private readonly unsaveRecipe = inject(UnsaveRecipe);
  private readonly removeRecipe = inject(RemoveRecipe);
  private readonly currentCook = inject(CurrentCook);
  private readonly removedRecipes = inject(RemovedRecipes);
  private readonly remover = signal<Remover | null>(null);

  private readonly recipeList = signal<readonly Recipe[]>([]);
  private readonly next = signal<FeedCursor | null>(null);
  private source: RecipeSource = async () => ({ recipes: [], next: null });

  readonly recipes = computed(() =>
    this.recipeList().filter((recipe) => !this.removedRecipes.has(recipe.id)),
  );
  readonly hasMore = signal(true);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly isEmpty = computed(() => !this.loading() && this.recipes().length === 0);

  async reload(source: RecipeSource = this.source): Promise<void> {
    this.source = source;
    this.recipeList.set([]);
    this.next.set(null);
    this.hasMore.set(true);
    this.remover.set(await this.currentCook.asRemover().catch(() => null));
    await this.loadMore();
  }

  async loadMore(): Promise<void> {
    if (this.loading() || !this.hasMore()) {
      return;
    }
    this.loading.set(true);
    try {
      const page = await this.source(this.next());
      this.recipeList.update((recipes) => [...recipes, ...page.recipes]);
      this.next.set(page.next);
      this.hasMore.set(page.next !== null);
    } catch {
      this.errorMessage.set(LOAD_ERROR);
    } finally {
      this.loading.set(false);
    }
  }

  async toggleLike(recipe: Recipe): Promise<void> {
    try {
      const updated = recipe.likes.givenByMe
        ? await this.unlikeRecipe.execute({ recipe })
        : await this.likeRecipe.execute({ recipe });
      this.replace(updated);
    } catch {
      this.errorMessage.set(LIKE_ERROR);
    }
  }

  async toggleSave(recipe: Recipe): Promise<void> {
    try {
      const updated = recipe.savedByMe
        ? await this.unsaveRecipe.execute({ recipe })
        : await this.saveRecipe.execute({ recipe });
      this.replace(updated);
    } catch {
      this.errorMessage.set(SAVE_ERROR);
    }
  }

  canRemove(recipe: Recipe): boolean {
    return recipe.canBeRemovedBy(this.remover());
  }

  async remove(recipe: Recipe): Promise<void> {
    try {
      await this.removeRecipe.execute({ recipe });
      this.removedRecipes.add(recipe.id);
    } catch (error) {
      this.errorMessage.set(error instanceof DomainError ? error.message : REMOVE_ERROR);
    }
  }

  dismissError(): void {
    this.errorMessage.set(null);
  }

  private replace(updated: Recipe): void {
    this.recipeList.update((recipes) => recipes.map((r) => (r.id === updated.id ? updated : r)));
  }
}
