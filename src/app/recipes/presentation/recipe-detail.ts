import { Component, OnInit, inject, input, signal } from '@angular/core';
import { IonButton, IonSpinner } from '@ionic/angular';
import { DomainError } from '@shared/domain/domain-error';
import { GetRecipe } from '../application/get-recipe.use-case';
import { LikeRecipe } from '../application/like-recipe.use-case';
import { UnlikeRecipe } from '../application/unlike-recipe.use-case';
import { Recipe } from '../domain/recipe';
import { RecipeCard } from './recipe-card';

const LOAD_ERROR = 'No pudimos traer la receta.';

@Component({
  selector: 'app-recipe-detail',
  imports: [RecipeCard, IonSpinner, IonButton],
  template: `
    @if (recipe(); as current) {
      <app-recipe-card [recipe]="current" [full]="true" (likeToggled)="toggleLike(current)" />
    } @else if (errorMessage(); as message) {
      <div class="state">
        <p>{{ message }}</p>
        <ion-button fill="clear" (click)="load()">Reintentar</ion-button>
      </div>
    } @else {
      <div class="state"><ion-spinner name="dots" /></div>
    }
  `,
  styles: `
    .state {
      padding: 32px 16px;
      text-align: center;
      color: var(--ion-color-medium);
    }
  `,
})
export class RecipeDetail implements OnInit {
  private readonly getRecipe = inject(GetRecipe);
  private readonly likeRecipe = inject(LikeRecipe);
  private readonly unlikeRecipe = inject(UnlikeRecipe);

  readonly recipeId = input.required<string>();

  protected readonly recipe = signal<Recipe | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.errorMessage.set(null);
    try {
      this.recipe.set(await this.getRecipe.execute({ recipeId: this.recipeId() }));
    } catch (error) {
      this.errorMessage.set(error instanceof DomainError ? error.message : LOAD_ERROR);
    }
  }

  protected async toggleLike(recipe: Recipe): Promise<void> {
    const updated = recipe.likes.givenByMe
      ? await this.unlikeRecipe.execute({ recipe })
      : await this.likeRecipe.execute({ recipe });
    this.recipe.set(updated);
  }
}
