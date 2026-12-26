import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageUnavailable, RecipePages } from '../application/ports/recipe-pages';
import { readRecipeJsonLd } from './recipe-json-ld';
import { readRecipePage } from './recipe-page';
import { ReadRecipe, readRecipeText } from './recipe-text';

const LINK = /^https?:\/\/\S+$/i;

@Component({
  selector: 'app-recipe-paste',
  imports: [FormsModule],
  templateUrl: './recipe-paste.html',
})
export class RecipePaste implements OnInit {
  private readonly pages = inject(RecipePages);

  readonly text = input('');
  readonly understood = output<ReadRecipe>();

  protected readonly pasted = signal('');
  protected readonly reading = signal(false);
  protected readonly result = signal<ReadRecipe | null>(null);
  protected readonly problem = signal<string | null>(null);

  ngOnInit(): void {
    if (this.text()) {
      this.pasted.set(this.text());
      void this.read();
    }
  }

  protected async read(): Promise<void> {
    const text = this.pasted().trim();
    this.problem.set(null);
    this.result.set(null);
    if (!LINK.test(text)) {
      this.show(readRecipeText(text));
      return;
    }
    this.reading.set(true);
    try {
      const html = await this.pages.read(text);
      this.show(readRecipeJsonLd(html, text) ?? readRecipePage(html, text));
    } catch (error) {
      if (!(error instanceof PageUnavailable)) {
        throw error;
      }
      this.problem.set(`${error.message}. Copiá el texto de la receta y pegalo acá.`);
    } finally {
      this.reading.set(false);
    }
  }

  private show(recipe: ReadRecipe | null): void {
    if (!recipe || (recipe.ingredients.length === 0 && recipe.steps.length === 0)) {
      this.problem.set('No encontramos ingredientes ni pasos. Probá pegando el texto completo.');
      return;
    }
    this.result.set(recipe);
  }
}
