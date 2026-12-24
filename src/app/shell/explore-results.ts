import { Component, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrentSession } from '@identity/application/current-session';
import { SearchCooks } from '@identity/application/search-cooks.use-case';
import { PublicProfile } from '@identity/domain/cook';
import { SearchRecipes } from '@recipes/application/search-recipes.use-case';
import { Recipe } from '@recipes/domain/recipe';
import { GenericCover } from '@recipes/presentation/generic-cover';
import { KIND_LABELS } from '@recipes/presentation/recipe-labels';

const TYPING_PAUSE_MS = 250;

@Component({
  selector: 'app-explore-results',
  imports: [RouterLink, GenericCover],
  templateUrl: './explore-results.html',
})
export class ExploreResults {
  private readonly searchCooks = inject(SearchCooks);
  private readonly searchRecipes = inject(SearchRecipes);

  readonly text = input.required<string>();

  protected readonly me = inject(CurrentSession).cook;

  protected readonly cooks = signal<readonly PublicProfile[]>([]);
  protected readonly recipes = signal<readonly Recipe[]>([]);
  protected readonly searching = signal(true);
  protected readonly kindLabels = KIND_LABELS;

  constructor() {
    effect((onCleanup) => {
      const text = this.text();
      this.searching.set(true);
      const timer = setTimeout(() => void this.search(text), TYPING_PAUSE_MS);
      onCleanup(() => clearTimeout(timer));
    });
  }

  private async search(text: string): Promise<void> {
    const [cooks, recipes] = await Promise.all([
      this.searchCooks.execute(text).catch(() => []),
      this.searchRecipes.execute(text).catch(() => []),
    ]);
    if (text !== this.text()) {
      return;
    }
    this.cooks.set(cooks);
    this.recipes.set(recipes);
    this.searching.set(false);
  }
}
