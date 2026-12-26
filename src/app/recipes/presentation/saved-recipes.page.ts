import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { GetSavedRecipes } from '../application/get-saved-recipes.use-case';
import { INDEX_LETTERS, groupByInitial } from '../domain/initial-index';
import { Recipe } from '../domain/recipe';
import { GenericCover } from './generic-cover';
import { SavedTabs } from './saved-tabs';

const plain = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

@Component({
  selector: 'app-saved-recipes-page',
  imports: [FormsModule, RouterLink, GenericCover, SavedTabs],
  templateUrl: './saved-recipes.page.html',
})
export class SavedRecipesPage implements OnInit {
  private readonly getSavedRecipes = inject(GetSavedRecipes);

  protected readonly letters = INDEX_LETTERS;
  protected readonly recipes = signal<readonly Recipe[] | null>(null);
  protected readonly failed = signal(false);
  protected readonly search = signal('');

  protected readonly groups = computed(() => {
    const wanted = plain(this.search().trim());
    const found = (this.recipes() ?? []).filter((recipe) =>
      plain(recipe.content.title).includes(wanted),
    );
    return groupByInitial(found, (recipe) => recipe.content.title);
  });
  protected readonly present = computed(
    () => new Set<string>(this.groups().map((group) => group.letter)),
  );

  ngOnInit(): void {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.failed.set(false);
    try {
      this.recipes.set(await this.getSavedRecipes.all());
    } catch {
      this.failed.set(true);
    }
  }

  protected countText(count: number): string {
    return count === 1 ? '1 receta' : `${count} recetas`;
  }

  protected jumpTo(letter: string): void {
    document
      .getElementById(`letra-${letter}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
