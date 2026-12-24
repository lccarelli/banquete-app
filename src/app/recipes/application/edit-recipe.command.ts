import { Recipe } from '../domain/recipe';
import { RecipeEdit } from '../domain/recipe-edit';

export interface EditRecipeCommand {
  readonly recipe: Recipe;
  readonly edit: RecipeEdit;
}
