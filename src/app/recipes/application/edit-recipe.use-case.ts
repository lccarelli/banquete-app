import { Injectable, inject } from '@angular/core';
import { toRecipeEdit } from '../domain/recipe-edit';
import { RecipeRepository } from '../domain/recipe-repository';
import { EditRecipeCommand } from './edit-recipe.command';
import { CurrentCook } from './ports/current-cook';

@Injectable({ providedIn: 'root' })
export class EditRecipe {
  private readonly recipes = inject(RecipeRepository);
  private readonly currentCook = inject(CurrentCook);

  async execute(command: EditRecipeCommand): Promise<void> {
    const me = await this.currentCook.asRemover();
    command.recipe.assertEditableBy(me?.id ?? null);
    await this.recipes.edit(command.recipe.id, toRecipeEdit(command.edit));
  }
}
