import { RecipeActivity } from '../application/ports/recipe-activity';

export class RecordedRecipeActivity implements RecipeActivity {
  readonly events: string[] = [];

  async liked(recipeId: string): Promise<void> {
    this.events.push(`liked ${recipeId}`);
  }

  async shared(recipeId: string, recipientIds: readonly string[]): Promise<void> {
    this.events.push(`shared ${recipeId} with ${recipientIds.join(',')}`);
  }
}
