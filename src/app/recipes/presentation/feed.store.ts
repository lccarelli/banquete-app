import { Injectable, computed, inject, signal } from '@angular/core';
import { GetFeed } from '../application/get-feed.use-case';
import { LikeRecipe } from '../application/like-recipe.use-case';
import { UnlikeRecipe } from '../application/unlike-recipe.use-case';
import { FeedOrder } from '../domain/feed-order';
import { Recipe } from '../domain/recipe';
import { FeedCursor } from '../domain/recipe-page';

const LOAD_ERROR = 'No pudimos traer las recetas.';
const LIKE_ERROR = 'No pudimos guardar tu me gusta.';

@Injectable()
export class FeedStore {
  private readonly getFeed = inject(GetFeed);
  private readonly likeRecipe = inject(LikeRecipe);
  private readonly unlikeRecipe = inject(UnlikeRecipe);

  private readonly recipeList = signal<readonly Recipe[]>([]);
  private readonly next = signal<FeedCursor | null>(null);

  readonly recipes = this.recipeList.asReadonly();
  readonly order = signal<FeedOrder>('newest');
  readonly hasMore = signal(true);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly isEmpty = computed(() => !this.loading() && this.recipeList().length === 0);

  async reload(order: FeedOrder = this.order()): Promise<void> {
    this.order.set(order);
    this.recipeList.set([]);
    this.next.set(null);
    this.hasMore.set(true);
    await this.loadMore();
  }

  async loadMore(): Promise<void> {
    if (this.loading() || !this.hasMore()) {
      return;
    }
    this.loading.set(true);
    try {
      const page = await this.getFeed.execute({ order: this.order(), after: this.next() });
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
      this.recipeList.update((recipes) => recipes.map((r) => (r.id === updated.id ? updated : r)));
    } catch {
      this.errorMessage.set(LIKE_ERROR);
    }
  }

  dismissError(): void {
    this.errorMessage.set(null);
  }
}
