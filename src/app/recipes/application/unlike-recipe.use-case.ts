import { Injectable, inject } from '@angular/core';
import { Recipe } from '../domain/recipe';
import { RecipeRepository } from '../domain/recipe-repository';
import { UnlikeRecipeCommand } from './unlike-recipe.command';

@Injectable({ providedIn: 'root' })
export class UnlikeRecipe {
  private readonly recipes = inject(RecipeRepository);

  async execute(command: UnlikeRecipeCommand): Promise<Recipe> {
    const unliked = command.recipe.unlike();
    await this.recipes.removeLike(unliked.id);
    return unliked;
  }
}
