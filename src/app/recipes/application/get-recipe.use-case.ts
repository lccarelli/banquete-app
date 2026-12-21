import { Injectable, inject } from '@angular/core';
import { Recipe, RecipeId } from '../domain/recipe';
import { RecipeNotFound } from '../domain/recipe-not-found';
import { RecipeRepository } from '../domain/recipe-repository';
import { GetRecipeQuery } from './get-recipe.query';

@Injectable({ providedIn: 'root' })
export class GetRecipe {
  private readonly recipes = inject(RecipeRepository);

  async execute(query: GetRecipeQuery): Promise<Recipe> {
    const recipe = await this.recipes.findById(query.recipeId as RecipeId);
    if (!recipe) {
      throw new RecipeNotFound();
    }
    return recipe;
  }
}
