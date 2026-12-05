import { TestBed } from '@angular/core/testing';
import { Likes } from '../domain/likes';
import { RecipeAlreadyLiked } from '../domain/recipe-already-liked';
import { RecipeRepository } from '../domain/recipe-repository';
import { aRecipe } from '../testing/a-recipe';
import { InMemoryRecipeRepository } from '../testing/in-memory-recipe-repository';
import { LikeRecipe } from './like-recipe.use-case';
import { UnlikeRecipe } from './unlike-recipe.use-case';

describe('LikeRecipe and UnlikeRecipe', () => {
  let repository: InMemoryRecipeRepository;

  beforeEach(() => {
    repository = new InMemoryRecipeRepository();
    TestBed.configureTestingModule({
      providers: [{ provide: RecipeRepository, useValue: repository }],
    });
  });

  it('likes the recipe and persists the like', async () => {
    const liked = await TestBed.inject(LikeRecipe).execute({ recipe: aRecipe() });

    expect(liked.likes).toEqual(new Likes(1, true));
    expect(repository.likedIds.has(liked.id)).toBe(true);
  });

  it('does not persist a second like', async () => {
    const recipe = aRecipe({ likes: new Likes(1, true) });

    await expect(TestBed.inject(LikeRecipe).execute({ recipe })).rejects.toThrow(
      RecipeAlreadyLiked,
    );
    expect(repository.likedIds.size).toBe(0);
  });

  it('unlikes the recipe and removes the like', async () => {
    const recipe = aRecipe({ likes: new Likes(1, true) });
    repository.likedIds.add(recipe.id);

    const unliked = await TestBed.inject(UnlikeRecipe).execute({ recipe });

    expect(unliked.likes).toEqual(new Likes(0, false));
    expect(repository.likedIds.has(recipe.id)).toBe(false);
  });
});
