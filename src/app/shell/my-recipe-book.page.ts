import { Component, inject, signal } from '@angular/core';
import {
  IonContent,
  IonHeader,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { CurrentSession } from '@identity/application/current-session';
import { CookProfileHeader } from '@identity/presentation/cook-profile-header';
import { GetCookRecipes } from '@recipes/application/get-cook-recipes.use-case';
import { GetSavedRecipes } from '@recipes/application/get-saved-recipes.use-case';
import { FeedCursor } from '@recipes/domain/recipe-page';
import { RecipeList } from '@recipes/presentation/recipe-list';

type Shelf = 'mine' | 'saved';

@Component({
  selector: 'app-my-recipe-book',
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    CookProfileHeader,
    RecipeList,
  ],
  templateUrl: './my-recipe-book.page.html',
  styleUrl: './recipe-book.scss',
})
export class MyRecipeBookPage {
  private readonly getCookRecipes = inject(GetCookRecipes);
  private readonly getSavedRecipes = inject(GetSavedRecipes);

  protected readonly cook = inject(CurrentSession).cook;
  protected readonly shelf = signal<Shelf>('mine');

  protected readonly myRecipes = (after: FeedCursor | null) =>
    this.getCookRecipes.execute({ username: this.cook()?.username ?? '', after });

  protected readonly savedRecipes = (after: FeedCursor | null) =>
    this.getSavedRecipes.execute({ after });
}
