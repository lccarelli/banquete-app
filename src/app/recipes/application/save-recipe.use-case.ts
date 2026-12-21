import { Injectable, inject } from '@angular/core';
import { Recipe } from '../domain/recipe';
import { SavedRecipes } from '../domain/saved-recipes';
import { SaveRecipeCommand } from './save-recipe.command';

@Injectable({ providedIn: 'root' })
export class SaveRecipe {
  private readonly saved = inject(SavedRecipes);

  async execute(command: SaveRecipeCommand): Promise<Recipe> {
    const updated = command.recipe.save();
    await this.saved.add(updated.id);
    return updated;
  }
}
