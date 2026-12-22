import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrentSession } from '@identity/application/current-session';
import { LatestRecipes } from '@recipes/presentation/latest-recipes';
import { RecipeBoard } from '@recipes/presentation/recipe-board';
import { Icon } from '@shared/presentation/icon';
import { RecipeSources } from './recipe-sources';

@Component({
  selector: 'app-my-profile-page',
  imports: [RouterLink, Icon, LatestRecipes, RecipeBoard],
  templateUrl: './my-profile.page.html',
})
export class MyProfilePage {
  protected readonly sources = inject(RecipeSources);
  protected readonly cook = inject(CurrentSession).cook;
  protected readonly firstName = computed(() => this.cook()?.displayName.split(' ')[0] ?? '');
}
