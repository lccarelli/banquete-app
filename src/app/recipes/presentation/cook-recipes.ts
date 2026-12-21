import { Component, OnInit, inject, input } from '@angular/core';
import { AlertController, IonButton, IonSpinner, IonToast } from '@ionic/angular';
import { GetCookRecipes } from '../application/get-cook-recipes.use-case';
import { Recipe } from '../domain/recipe';
import { confirmRemoval } from './confirm-removal';
import { RecipeCard } from './recipe-card';
import { RecipeListStore } from './recipe-list.store';

@Component({
  selector: 'app-cook-recipes',
  imports: [RecipeCard, IonButton, IonSpinner, IonToast],
  providers: [RecipeListStore],
  templateUrl: './cook-recipes.html',
  styleUrl: './cook-recipes.scss',
})
export class CookRecipes implements OnInit {
  protected readonly store = inject(RecipeListStore);
  private readonly getCookRecipes = inject(GetCookRecipes);
  private readonly alerts = inject(AlertController);

  readonly username = input.required<string>();

  ngOnInit(): void {
    const username = this.username();
    void this.store.reload((after) => this.getCookRecipes.execute({ username, after }));
  }

  protected async remove(recipe: Recipe): Promise<void> {
    if (await confirmRemoval(this.alerts, recipe)) {
      await this.store.remove(recipe);
    }
  }
}
