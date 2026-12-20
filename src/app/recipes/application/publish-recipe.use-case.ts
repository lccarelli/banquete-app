import { Injectable, inject } from '@angular/core';
import { toNewRecipe } from '../domain/new-recipe';
import { RecipeId } from '../domain/recipe';
import { RecipeRepository } from '../domain/recipe-repository';
import { PublishRecipeCommand } from './publish-recipe.command';

@Injectable({ providedIn: 'root' })
export class PublishRecipe {
  private readonly recipes = inject(RecipeRepository);

  async execute(command: PublishRecipeCommand): Promise<RecipeId> {
    return this.recipes.publish(toNewRecipe(command));
  }
}
