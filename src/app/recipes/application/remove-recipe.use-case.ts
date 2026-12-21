import { Injectable, inject } from '@angular/core';
import { RecipeRepository } from '../domain/recipe-repository';
import { CurrentCook } from './ports/current-cook';
import { RemoveRecipeCommand } from './remove-recipe.command';

@Injectable({ providedIn: 'root' })
export class RemoveRecipe {
  private readonly recipes = inject(RecipeRepository);
  private readonly currentCook = inject(CurrentCook);

  async execute(command: RemoveRecipeCommand): Promise<void> {
    command.recipe.assertRemovableBy(await this.currentCook.asRemover());
    await this.recipes.remove(command.recipe.id);
  }
}
