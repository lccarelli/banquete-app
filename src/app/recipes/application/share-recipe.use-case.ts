import { Injectable, inject } from '@angular/core';
import { toShareRecipients } from '../domain/recipe-share';
import { SharedRecipes } from '../domain/shared-recipes';
import { CurrentCook } from './ports/current-cook';
import { ShareRecipeCommand } from './share-recipe.command';

@Injectable({ providedIn: 'root' })
export class ShareRecipe {
  private readonly shared = inject(SharedRecipes);
  private readonly currentCook = inject(CurrentCook);

  async execute(command: ShareRecipeCommand): Promise<number> {
    const sender = await this.currentCook.asRemover();
    const recipients = toShareRecipients(sender?.id ?? '', command.recipientIds);
    await this.shared.share(command.recipeId, recipients);
    return recipients.length;
  }
}
