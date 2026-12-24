import { Component, input } from '@angular/core';
import { Ingredient } from '../domain/ingredient';
import { Recipe } from '../domain/recipe';
import { hasFacts } from '../domain/recipe-facts';
import { UNIT_SHORT_NAMES } from './recipe-labels';

const YIELD_TITLES = { servings: 'Porciones', units: 'Unidades' } as const;

@Component({
  selector: 'app-recipe-sheet',
  host: { class: 'contents' },
  templateUrl: './recipe-sheet.html',
})
export class RecipeSheet {
  readonly recipe = input.required<Recipe>();

  protected readonly yieldLabels = YIELD_TITLES;
  protected readonly hasFacts = hasFacts;

  protected signs(count: number): string {
    return '$'.repeat(count);
  }

  protected measure(ingredient: Ingredient): string {
    const unit = UNIT_SHORT_NAMES[ingredient.unit];
    return ingredient.quantity === undefined
      ? unit
      : `${ingredient.quantity.toLocaleString('es-AR')} ${unit}`;
  }
}
