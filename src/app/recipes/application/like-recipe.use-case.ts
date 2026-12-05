import { Injectable, inject } from '@angular/core';
import { Recipe } from '../domain/recipe';
import { RecipeRepository } from '../domain/recipe-repository';
import { LikeRecipeCommand } from './like-recipe.command';

@Injectable({ providedIn: 'root' })
export class LikeRecipe {
  private readonly recipes = inject(RecipeRepository);

  async execute(command: LikeRecipeCommand): Promise<Recipe> {
    const liked = command.recipe.like();
    await this.recipes.addLike(liked.id);
    return liked;
  }
}
