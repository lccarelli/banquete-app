import { serverTimestamp } from 'firebase/firestore';
import { NewRecipe } from '../domain/new-recipe';
import { AuthorDocument, NewRecipeDocument } from './recipe-document';

export function toRecipeDocument(recipe: NewRecipe, author: AuthorDocument): NewRecipeDocument {
  return {
    kind: recipe.kind,
    title: recipe.title,
    note: recipe.note,
    ingredients: recipe.ingredients,
    steps: recipe.steps,
    facts: recipe.facts,
    publishedAt: serverTimestamp(),
    author,
    likeCount: 0,
    commentCount: 0,
  };
}
