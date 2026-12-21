import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonAvatar,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonIcon,
  IonItem,
  IonLabel,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  bookmark,
  bookmarkOutline,
  chatbubbleOutline,
  heart,
  heartOutline,
  trashOutline,
} from 'ionicons/icons';
import { Recipe } from '../domain/recipe';
import { RecipeDetails } from './recipe-details';

@Component({
  selector: 'app-recipe-card',
  imports: [
    DatePipe,
    RouterLink,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonItem,
    IonAvatar,
    IonLabel,
    IonButton,
    IonIcon,
    RecipeDetails,
  ],
  templateUrl: './recipe-card.html',
  styleUrl: './recipe-card.scss',
})
export class RecipeCard {
  readonly recipe = input.required<Recipe>();
  readonly full = input(false);
  readonly removable = input(false);
  readonly likeToggled = output<void>();
  readonly saveToggled = output<void>();
  readonly removeRequested = output<void>();

  constructor() {
    addIcons({ heart, heartOutline, chatbubbleOutline, bookmark, bookmarkOutline, trashOutline });
  }
}
