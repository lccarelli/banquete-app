import { Injectable, inject } from '@angular/core';
import { toNewRecipe } from '../domain/new-recipe';
import { RecipeId } from '../domain/recipe';
import { RecipeRepository } from '../domain/recipe-repository';
import { RecipeDrafts } from './ports/recipe-drafts';
import { PublishRecipeCommand } from './publish-recipe.command';

@Injectable({ providedIn: 'root' })
export class PublishRecipe {
  private readonly recipes = inject(RecipeRepository);
  private readonly drafts = inject(RecipeDrafts);

  async execute(command: PublishRecipeCommand): Promise<RecipeId> {
    const id = await this.recipes.publish(toNewRecipe(command));
    await this.drafts.discard();
    return id;
  }
}
