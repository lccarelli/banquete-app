import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root', useFactory: () => new QuietRecipeActivity() })
export abstract class RecipeActivity {
  abstract liked(recipeId: string): Promise<void>;
  abstract shared(recipeId: string, recipientIds: readonly string[]): Promise<void>;
}

class QuietRecipeActivity implements RecipeActivity {
  async liked(): Promise<void> {}

  async shared(): Promise<void> {}
}
