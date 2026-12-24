import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrentSession } from '@identity/application/current-session';
import { RecipeBoard } from '@recipes/presentation/recipe-board';
import { RecipeSources } from './recipe-sources';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, RecipeBoard],
  templateUrl: './home.page.html',
})
export class HomePage {
  protected readonly sources = inject(RecipeSources);
  protected readonly cook = inject(CurrentSession).cook;
  protected readonly firstName = computed(() => this.cook()?.displayName.split(' ')[0] ?? '');
}
