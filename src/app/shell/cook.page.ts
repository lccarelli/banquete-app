import { Component, input } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { CookProfileHeader } from '@identity/presentation/cook-profile-header';
import { CookRecipes } from '@recipes/presentation/cook-recipes';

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
    CookRecipes,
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
      <app-cook-recipes [username]="username()" />
    </ion-content>
  `,
})
export class CookPage {
  readonly username = input.required<string>();
}
