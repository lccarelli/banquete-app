import { Recipe } from '../domain/recipe';

export type RecipeTabId = 'ingredients' | 'steps' | 'comments';

export interface RecipeTab {
  readonly id: RecipeTabId;
  readonly label: string;
  readonly count?: number;
}

export function recipeTabs(recipe: Recipe, commentTotal: number | null): readonly RecipeTab[] {
  const { ingredients, steps } = recipe.content;
  return [
    ...(ingredients.length ? [{ id: 'ingredients', label: 'Ingredientes' } as const] : []),
    ...(steps.length ? [{ id: 'steps', label: 'Pasos', count: steps.length } as const] : []),
    { id: 'comments', label: 'Comentarios', count: commentTotal ?? recipe.commentCount },
  ];
}

export function preparationTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) {
    return `${rest} min`;
  }
  const whole = hours === 1 ? '1 hora' : `${hours} horas`;
  return rest ? `${whole} ${rest} min` : whole;
}
