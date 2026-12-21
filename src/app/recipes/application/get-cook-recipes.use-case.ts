import { Injectable, inject } from '@angular/core';
import { RecipePage } from '../domain/recipe-page';
import { RecipeRepository } from '../domain/recipe-repository';
import { GetCookRecipesQuery } from './get-cook-recipes.query';

@Injectable({ providedIn: 'root' })
export class GetCookRecipes {
  private readonly recipes = inject(RecipeRepository);

  execute(query: GetCookRecipesQuery): Promise<RecipePage> {
    return this.recipes.findByAuthor(query.username.trim().toLowerCase(), query.after);
  }
}
