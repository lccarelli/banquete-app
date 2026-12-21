import { Timestamp } from 'firebase/firestore';
import { Likes } from '../domain/likes';
import { RecipeDocument } from './recipe-document';
import { toRecipe } from './to-recipe';

const document: RecipeDocument = {
  kind: 'experience',
  title: 'Mi primer pan',
  note: 'Salió chato pero rico',
  ingredients: [],
  steps: [],
  facts: {},
  photoUrls: [],
  publishedAt: Timestamp.fromDate(new Date('2026-11-01T12:00:00.000Z')),
  author: { id: 'cook-1', username: 'laura', displayName: 'Laura Carelli' },
  likeCount: 7,
  commentCount: 2,
  removed: false,
};

describe('toRecipe', () => {
  it('builds the aggregate from the stored document', () => {
    const recipe = toRecipe('recipe-1', document, { liked: true, saved: true });

    expect(recipe.id).toBe('recipe-1');
    expect(recipe.content.title).toBe('Mi primer pan');
    expect(recipe.author.displayName).toBe('Laura Carelli');
    expect(recipe.likes).toEqual(new Likes(7, true));
    expect(recipe.savedByMe).toBe(true);
    expect(recipe.content.publishedAt.toISOString()).toBe('2026-11-01T12:00:00.000Z');
  });
});
