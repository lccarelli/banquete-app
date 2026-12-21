import { Component, OnInit, inject, input } from '@angular/core';
import { AlertController, IonButton, IonSpinner, IonToast } from '@ionic/angular';
import { Recipe } from '../domain/recipe';
import { confirmRemoval } from './confirm-removal';
import { RecipeCard } from './recipe-card';
import { RecipeListStore, RecipeSource } from './recipe-list.store';

@Component({
  selector: 'app-recipe-list',
  imports: [RecipeCard, IonButton, IonSpinner, IonToast],
  providers: [RecipeListStore],
  templateUrl: './recipe-list.html',
  styleUrl: './recipe-list.scss',
})
export class RecipeList implements OnInit {
  protected readonly store = inject(RecipeListStore);
  private readonly alerts = inject(AlertController);

  readonly source = input.required<RecipeSource>();
  readonly emptyMessage = input.required<string>();

  ngOnInit(): void {
    void this.store.reload(this.source());
  }

  protected async remove(recipe: Recipe): Promise<void> {
    if (await confirmRemoval(this.alerts, recipe)) {
      await this.store.remove(recipe);
    }
  }
}
