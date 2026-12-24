import { Injectable, inject } from '@angular/core';
import { Recipe } from '../domain/recipe';
import { RecipeRepository } from '../domain/recipe-repository';
import { LikeRecipeCommand } from './like-recipe.command';
import { RecipeActivity } from './ports/recipe-activity';

@Injectable({ providedIn: 'root' })
export class LikeRecipe {
  private readonly recipes = inject(RecipeRepository);
  private readonly activity = inject(RecipeActivity);

  async execute(command: LikeRecipeCommand): Promise<Recipe> {
    const liked = command.recipe.like();
    await this.recipes.addLike(liked.id);
    void this.activity.liked(liked.id).catch(() => undefined);
    return liked;
  }
}
