import { Component, computed, input, linkedSignal } from '@angular/core';
import { Ingredient } from '../domain/ingredient';
import { scaleIngredient } from '../domain/ingredient-scaling';
import { RecipeYield } from '../domain/recipe-facts';
import { UNIT_SHORT_NAMES, YIELD_LABELS } from './recipe-labels';

const MAX_AMOUNT = 100;
const ONE_LESS = { servings: 'Una porción menos', units: 'Una unidad menos' } as const;
const ONE_MORE = { servings: 'Una porción más', units: 'Una unidad más' } as const;

@Component({
  selector: 'app-recipe-ingredients',
  template: `
    @if (yielded(); as base) {
      <div class="porciones">
        <span>
          Para <strong class="font-medium">{{ amount() }}</strong> {{ yieldLabels[base.per] }}
        </span>
        <span class="flex gap-1">
          <button
            type="button"
            class="porciones-boton"
            [attr.aria-label]="oneLess[base.per]"
            [disabled]="amount() === 1"
            (click)="amount.set(amount() - 1)"
          >
            −
          </button>
          <button
            type="button"
            class="porciones-boton"
            [attr.aria-label]="oneMore[base.per]"
            [disabled]="amount() === maxAmount"
            (click)="amount.set(amount() + 1)"
          >
            +
          </button>
        </span>
      </div>
    }
    <ul class="lista-ingredientes">
      @for (ingredient of scaled(); track $index) {
        <li class="ingrediente-renglon">
          <span>{{ ingredient.name }}</span>
          <span class="ingrediente-cantidad-detalle">{{ measure(ingredient) }}</span>
        </li>
      }
    </ul>
  `,
})
export class RecipeIngredients {
  readonly ingredients = input.required<readonly Ingredient[]>();
  readonly yielded = input<RecipeYield>();

  protected readonly amount = linkedSignal(() => this.yielded()?.amount ?? 1);
  protected readonly scaled = computed(() => {
    const factor = this.amount() / (this.yielded()?.amount ?? 1);
    return this.ingredients().map((ingredient) => scaleIngredient(ingredient, factor));
  });
  protected readonly yieldLabels = YIELD_LABELS;
  protected readonly oneLess = ONE_LESS;
  protected readonly oneMore = ONE_MORE;
  protected readonly maxAmount = MAX_AMOUNT;

  protected measure(ingredient: Ingredient): string {
    const unit = UNIT_SHORT_NAMES[ingredient.unit];
    return ingredient.quantity === undefined
      ? unit
      : `${ingredient.quantity.toLocaleString('es-AR')} ${unit}`;
  }
}
