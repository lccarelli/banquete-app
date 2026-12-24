import { Likes } from '../domain/likes';
import { Recipe, RecipeId } from '../domain/recipe';
import { RecipeKind } from '../domain/recipe-kind';

export function aRecipe(
  overrides: { id?: string; kind?: RecipeKind; likes?: Likes; savedByMe?: boolean } = {},
): Recipe {
  return new Recipe(
    (overrides.id ?? 'recipe-1') as RecipeId,
    {
      kind: overrides.kind ?? 'recipe',
      title: 'Tarta de acelga',
      note: 'La de mi abuela',
      ingredients: [],
      steps: [],
      facts: {},
      photoUrls: [],
      publishedAt: new Date(),
    },
    { id: 'cook-laura', username: 'laura', displayName: 'Laura Carelli' },
    overrides.likes ?? new Likes(0, false),
    0,
    overrides.savedByMe ?? false,
  );
}
