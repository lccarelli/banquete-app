import { Component, inject, input } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { CookProfileHeader } from '@identity/presentation/cook-profile-header';
import { GetCookRecipes } from '@recipes/application/get-cook-recipes.use-case';
import { FeedCursor } from '@recipes/domain/recipe-page';
import { RecipeList } from '@recipes/presentation/recipe-list';

@Component({
  selector: 'app-cook-page',
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    CookProfileHeader,
    RecipeList,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/recipes" text="Recetas" />
        </ion-buttons>
        <ion-title>Recetario</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <app-cook-profile-header [username]="username()" />
      <h2 class="section-title">Recetas</h2>
      <app-recipe-list [source]="recipesOfCook" emptyMessage="Todavía no publicó recetas." />
    </ion-content>
  `,
  styleUrl: './recipe-book.scss',
})
export class CookPage {
  private readonly getCookRecipes = inject(GetCookRecipes);

  readonly username = input.required<string>();

  protected readonly recipesOfCook = (after: FeedCursor | null) =>
    this.getCookRecipes.execute({ username: this.username(), after });
}
