import { Injectable, inject } from '@angular/core';
import { CurrentSession } from '@identity/application/current-session';
import { GetCookRecipes } from '@recipes/application/get-cook-recipes.use-case';
import { GetFeed } from '@recipes/application/get-feed.use-case';
import { GetSavedRecipes } from '@recipes/application/get-saved-recipes.use-case';
import { GetSharedRecipes } from '@recipes/application/get-shared-recipes.use-case';
import { FeedOrder } from '@recipes/domain/feed-order';
import { RecipeKind } from '@recipes/domain/recipe-kind';
import { RecipeSource } from '@recipes/presentation/recipe-list.store';

@Injectable({ providedIn: 'root' })
export class RecipeSources {
  private readonly session = inject(CurrentSession);
  private readonly getCookRecipes = inject(GetCookRecipes);
  private readonly getSavedRecipes = inject(GetSavedRecipes);
  private readonly getSharedRecipes = inject(GetSharedRecipes);
  private readonly getFeed = inject(GetFeed);

  ofCook(username: string): RecipeSource {
    return (after) => this.getCookRecipes.execute({ username, after });
  }

  mine(): RecipeSource {
    return this.ofCook(this.session.cook()?.username ?? '');
  }

  saved(): RecipeSource {
    return (after) => this.getSavedRecipes.execute({ after });
  }

  shared(): RecipeSource {
    return async (after) => {
      const page = await this.getSharedRecipes.execute(after);
      return { recipes: page.shares.map((share) => share.recipe), next: page.next };
    };
  }

  feed(order: FeedOrder, kind: RecipeKind | null = null): RecipeSource {
    return (after) => this.getFeed.execute({ order, kind, after });
  }
}
