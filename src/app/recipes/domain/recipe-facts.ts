import { InvalidRecipe } from './invalid-recipe';

export type YieldKind = 'servings' | 'units';

export interface RecipeYield {
  readonly amount: number;
  readonly per: YieldKind;
}

export interface RecipeFacts {
  readonly yield?: RecipeYield;
  readonly preparationMinutes?: number;
  readonly cost?: number;
  readonly caloriesPerServing?: number;
}

function requireWholeUpTo(value: number | undefined, max: number, message: string): void {
  if (value !== undefined && !(Number.isInteger(value) && value >= 1 && value <= max)) {
    throw new InvalidRecipe(message);
  }
}

export function toRecipeFacts(facts: RecipeFacts): RecipeFacts {
  requireWholeUpTo(facts.yield?.amount, 100, 'El rinde va de 1 a 100');
  requireWholeUpTo(facts.preparationMinutes, 10080, 'El tiempo va de 1 a 10080 minutos');
  requireWholeUpTo(facts.cost, 4, 'El costo va de $ a $$$$');
  requireWholeUpTo(facts.caloriesPerServing, 10000, 'Las calorías van de 1 a 10000 por porción');
  return facts;
}

export function hasFacts(facts: RecipeFacts): boolean {
  return Object.values(facts).some((value) => value !== undefined);
}
