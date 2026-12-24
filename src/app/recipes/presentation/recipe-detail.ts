import {
  Component,
  OnInit,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { DomainError } from '@shared/domain/domain-error';
import { GetRecipe } from '../application/get-recipe.use-case';
import { CurrentCook } from '../application/ports/current-cook';
import { RemoveRecipe } from '../application/remove-recipe.use-case';
import { Recipe } from '../domain/recipe';
import { RecipeNotFound } from '../domain/recipe-not-found';
import { Remover } from '../domain/remover';
import { RemovedRecipes } from './removed-recipes';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/presentation/icon';
import { Notice } from '@shared/presentation/notice';
import { RelativeDatePipe } from '@shared/presentation/relative-date.pipe';
import { RecipeActionsBar } from './recipe-actions-bar';
import { RecipeCover } from './recipe-cover';
import { RecipeIngredients } from './recipe-ingredients';
import { costLabel, KIND_LABELS } from './recipe-labels';
import { RecipeOptions } from './recipe-options';
import { RecipeSteps } from './recipe-steps';
import { PinnedTabs } from './pinned-tabs';
import { preparationTime, recipeTabs, RecipeTabId } from './recipe-tabs';

const LOAD_ERROR = 'No pudimos traer la receta.';
const REMOVE_ERROR = 'No pudimos borrar la publicación.';

@Component({
  selector: 'app-recipe-detail',
  imports: [
    DatePipe,
    RouterLink,
    Icon,
    Notice,
    RelativeDatePipe,
    RecipeActionsBar,
    RecipeCover,
    RecipeIngredients,
    RecipeOptions,
    RecipeSteps,
    PinnedTabs,
  ],
  templateUrl: './recipe-detail.html',
})
export class RecipeDetail implements OnInit {
  private readonly getRecipe = inject(GetRecipe);
  private readonly removeRecipe = inject(RemoveRecipe);
  private readonly currentCook = inject(CurrentCook);
  private readonly removedRecipes = inject(RemovedRecipes);

  readonly recipeId = input.required<string>();
  readonly removed = output<void>();
  readonly missing = output<void>();
  readonly commentTotal = input<number | null>(null);

  protected readonly recipe = signal<Recipe | null>(null);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly remover = signal<Remover | null>(null);
  protected readonly gone = signal(false);
  protected readonly removing = signal(false);
  protected readonly actionError = signal<string | null>(null);
  protected readonly chosenTab = signal<RecipeTabId | null>(null);
  private readonly pinnedTabs = viewChild<PinnedTabs<RecipeTabId>>(PinnedTabs);
  protected readonly kindLabels = KIND_LABELS;
  protected readonly signs = costLabel;
  protected readonly duration = preparationTime;
  protected readonly tabs = computed(() => {
    const recipe = this.recipe();
    return recipe ? recipeTabs(recipe, this.commentTotal()) : [];
  });
  protected readonly activeTab = computed(() => this.chosenTab() ?? this.tabs()[0]?.id);
  protected readonly canEdit = computed(
    () => this.recipe()?.canBeEditedBy(this.remover()?.id ?? null) ?? false,
  );
  protected readonly canRemove = computed(
    () => this.recipe()?.canBeRemovedBy(this.remover()) ?? false,
  );

  ngOnInit(): void {
    void this.load();
  }

  protected choose(tab: RecipeTabId): void {
    const current = this.activeTab();
    const show = () => this.chosenTab.set(tab);
    const tabs = this.pinnedTabs();
    return tabs && current && current !== tab ? tabs.move(current, tab, show) : show();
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
    this.removing.set(true);
    await this.act(async () => {
      await this.removeRecipe.execute({ recipe });
      this.removedRecipes.add(recipe.id);
      this.removed.emit();
    });
    this.removing.set(false);
  }

  private async act(action: () => Promise<void>): Promise<void> {
    this.actionError.set(null);
    try {
      await action();
    } catch (error) {
      this.actionError.set(error instanceof DomainError ? error.message : REMOVE_ERROR);
    }
  }
}
