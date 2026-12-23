import { recipientsOf } from './news';

describe('who hears about something', () => {
  it('tells the author of the recipe about a like or a comment', () => {
    expect(recipientsOf({ kind: 'like', recipeId: 'tarta' }, 'ana', 'laura')).toEqual(['laura']);
    expect(recipientsOf({ kind: 'comment', recipeId: 'tarta' }, 'ana', 'laura')).toEqual(['laura']);
  });

  it('does not tell the authors about what they do on their own recipe', () => {
    expect(recipientsOf({ kind: 'comment', recipeId: 'tarta' }, 'laura', 'laura')).toEqual([]);
  });

  it('tells each person a recipe was shared with, once', () => {
    const news = {
      kind: 'share' as const,
      recipeId: 'tarta',
      recipientIds: ['ana', 'juan', 'ana'],
    };
    expect(recipientsOf(news, 'laura', 'laura')).toEqual(['ana', 'juan']);
  });
});
