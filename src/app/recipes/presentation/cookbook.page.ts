import { Component, effect, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FillCookbook } from '../application/fill-cookbook.use-case';
import { OpenCookbook, OpenedCookbook } from '../application/open-cookbook.use-case';
import { CookbookId } from '../domain/cookbook';
import { RecipeId } from '../domain/recipe';
import { recipeCountText } from './cookbook-texts';
import { GenericCover } from './generic-cover';

type Loaded = OpenedCookbook | 'missing' | 'failed' | null;

@Component({
  selector: 'app-cookbook-page',
  imports: [RouterLink, GenericCover],
  templateUrl: './cookbook.page.html',
})
export class CookbookPage {
  private readonly openCookbook = inject(OpenCookbook);
  private readonly fillCookbook = inject(FillCookbook);
  private readonly router = inject(Router);

  readonly cookbookId = input.required<string>();

  protected readonly countText = recipeCountText;
  protected readonly opened = signal<Loaded>(null);
  protected readonly confirmingRemoval = signal(false);
  protected readonly actionError = signal<string | null>(null);

  constructor() {
    effect(() => void this.load(this.cookbookId() as CookbookId));
  }

  protected async load(id: CookbookId): Promise<void> {
    this.opened.set(null);
    try {
      this.opened.set((await this.openCookbook.execute(id)) ?? 'missing');
    } catch {
      this.opened.set('failed');
    }
  }

  protected retry(): Promise<void> {
    return this.load(this.cookbookId() as CookbookId);
  }

  protected async take(opened: OpenedCookbook, recipeId: RecipeId): Promise<void> {
    this.actionError.set(null);
    try {
      await this.fillCookbook.take(opened.cookbook.id, recipeId);
      const recipes = opened.recipes.filter((recipe) => recipe.id !== recipeId);
      this.opened.set({ cookbook: { ...opened.cookbook, recipeCount: recipes.length }, recipes });
    } catch {
      this.actionError.set('No pudimos sacar la receta del recetario.');
    }
  }

  protected async remove(opened: OpenedCookbook): Promise<void> {
    this.actionError.set(null);
    try {
      await this.fillCookbook.remove(opened.cookbook.id);
      await this.router.navigate(['/account/saved/cookbooks']);
    } catch {
      this.actionError.set('No pudimos borrar el recetario.');
    }
  }
}
