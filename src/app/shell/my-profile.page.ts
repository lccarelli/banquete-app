import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrentSession } from '@identity/application/current-session';
import { CountUnseenShares } from '@recipes/application/count-unseen-shares.use-case';
import { RecipeBoard } from '@recipes/presentation/recipe-board';
import { Icon } from '@shared/presentation/icon';
import { RecipeSources } from './recipe-sources';

@Component({
  selector: 'app-my-profile-page',
  imports: [RouterLink, Icon, RecipeBoard],
  templateUrl: './my-profile.page.html',
})
export class MyProfilePage {
  protected readonly sources = inject(RecipeSources);
  protected readonly cook = inject(CurrentSession).cook;
  protected readonly firstName = computed(() => this.cook()?.displayName.split(' ')[0] ?? '');
  protected readonly unseenShares = signal(0);
  protected readonly sharesBadge = computed(() => {
    const unseen = this.unseenShares();
    if (unseen === 0) {
      return null;
    }
    return unseen === 1 ? '1 nueva' : `${unseen} nuevas`;
  });

  constructor() {
    inject(CountUnseenShares)
      .execute()
      .then((unseen) => this.unseenShares.set(unseen))
      .catch(() => this.unseenShares.set(0));
  }
}
