import { Injectable, inject } from '@angular/core';
import { Recipe } from '../domain/recipe';
import { SavedRecipes } from '../domain/saved-recipes';
import { UnsaveRecipeCommand } from './unsave-recipe.command';

@Injectable({ providedIn: 'root' })
export class UnsaveRecipe {
  private readonly saved = inject(SavedRecipes);

  async execute(command: UnsaveRecipeCommand): Promise<Recipe> {
    const updated = command.recipe.unsave();
    await this.saved.remove(updated.id);
    return updated;
  }
}
