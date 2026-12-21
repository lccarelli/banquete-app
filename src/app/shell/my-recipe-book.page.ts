import { Component, inject } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { CurrentSession } from '@identity/application/current-session';
import { CookProfileHeader } from '@identity/presentation/cook-profile-header';
import { CookRecipes } from '@recipes/presentation/cook-recipes';

@Component({
  selector: 'app-my-recipe-book',
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, CookProfileHeader, CookRecipes],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Mi recetario</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      @if (cook(); as me) {
        <app-cook-profile-header [username]="me.username" />
        <app-cook-recipes [username]="me.username" />
      }
    </ion-content>
  `,
})
export class MyRecipeBookPage {
  protected readonly cook = inject(CurrentSession).cook;
}
