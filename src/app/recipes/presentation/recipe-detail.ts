import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { AlertController, IonButton, IonSpinner } from '@ionic/angular';
import { DomainError } from '@shared/domain/domain-error';
import { GetRecipe } from '../application/get-recipe.use-case';
import { LikeRecipe } from '../application/like-recipe.use-case';
import { CurrentCook } from '../application/ports/current-cook';
import { RemoveRecipe } from '../application/remove-recipe.use-case';
import { SaveRecipe } from '../application/save-recipe.use-case';
import { UnlikeRecipe } from '../application/unlike-recipe.use-case';
import { UnsaveRecipe } from '../application/unsave-recipe.use-case';
import { Recipe } from '../domain/recipe';
import { RecipeNotFound } from '../domain/recipe-not-found';
import { Remover } from '../domain/remover';
import { confirmRemoval } from './confirm-removal';
import { RecipeCard } from './recipe-card';
import { RemovedRecipes } from './removed-recipes';

const LOAD_ERROR = 'No pudimos traer la receta.';

@Component({
  selector: 'app-recipe-detail',
  imports: [RecipeCard, IonSpinner, IonButton],
  template: `
    @if (recipe(); as current) {
      <app-recipe-card
        [recipe]="current"
        [full]="true"
        [removable]="current.canBeRemovedBy(remover())"
        (likeToggled)="toggleLike(current)"
        (saveToggled)="toggleSave(current)"
        (removeRequested)="remove(current)"
      />
    } @else if (errorMessage(); as message) {
      <div class="state">
        <p>{{ message }}</p>
        @if (!gone()) {
          <ion-button fill="clear" (click)="load()">Reintentar</ion-button>
        }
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
  private readonly saveRecipe = inject(SaveRecipe);
  private readonly unsaveRecipe = inject(UnsaveRecipe);
  private readonly removeRecipe = inject(RemoveRecipe);
  private readonly currentCook = inject(CurrentCook);
  private readonly removedRecipes = inject(RemovedRecipes);
  private readonly alerts = inject(AlertController);

  readonly recipeId = input.required<string>();
  readonly removed = output<void>();
  readonly missing = output<void>();

  protected readonly recipe = signal<Recipe | null>(null);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly remover = signal<Remover | null>(null);
  protected readonly gone = signal(false);

  ngOnInit(): void {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.errorMessage.set(null);
    this.remover.set(await this.currentCook.asRemover().catch(() => null));
    try {
      this.recipe.set(await this.getRecipe.execute({ recipeId: this.recipeId() }));
    } catch (error) {
      this.errorMessage.set(error instanceof DomainError ? error.message : LOAD_ERROR);
      if (error instanceof RecipeNotFound) {
        this.gone.set(true);
        this.missing.emit();
      }
    }
  }

  protected async remove(recipe: Recipe): Promise<void> {
    if (!(await confirmRemoval(this.alerts, recipe))) {
      return;
    }
    await this.removeRecipe.execute({ recipe });
    this.removedRecipes.add(recipe.id);
    this.removed.emit();
  }

  protected async toggleLike(recipe: Recipe): Promise<void> {
    const updated = recipe.likes.givenByMe
      ? await this.unlikeRecipe.execute({ recipe })
      : await this.likeRecipe.execute({ recipe });
    this.recipe.set(updated);
  }

  protected async toggleSave(recipe: Recipe): Promise<void> {
    const updated = recipe.savedByMe
      ? await this.unsaveRecipe.execute({ recipe })
      : await this.saveRecipe.execute({ recipe });
    this.recipe.set(updated);
  }
}
