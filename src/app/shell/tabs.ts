import { Component } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { personCircleOutline, restaurantOutline } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="recipes">
          <ion-icon name="restaurant-outline" />
          <ion-label>Recetas</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="account">
          <ion-icon name="person-circle-outline" />
          <ion-label>Mi cuenta</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class Tabs {
  constructor() {
    addIcons({ restaurantOutline, personCircleOutline });
  }
}
