import { Component, input } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { CommentsSection } from '@comments/presentation/comments-section';
import { RecipeDetail } from '@recipes/presentation/recipe-detail';

@Component({
  selector: 'app-recipe-page',
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    RecipeDetail,
    CommentsSection,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/recipes" text="Recetas" />
        </ion-buttons>
        <ion-title>Receta</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <app-recipe-detail [recipeId]="recipeId()" />
      <app-comments-section [recipeId]="recipeId()" />
    </ion-content>
  `,
})
export class RecipePage {
  readonly recipeId = input.required<string>();
}
