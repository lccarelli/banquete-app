import { RecipeDrafts } from '../application/ports/recipe-drafts';
import { NewRecipe } from '../domain/new-recipe';

export class InMemoryRecipeDrafts implements RecipeDrafts {
  constructor(public draft: NewRecipe | null = null) {}

  async load(): Promise<NewRecipe | null> {
    return this.draft;
  }

  async save(draft: NewRecipe): Promise<void> {
    this.draft = draft;
  }

  async discard(): Promise<void> {
    this.draft = null;
  }
}
