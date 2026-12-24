import { TestBed } from '@angular/core/testing';
import { RecipeRepository } from '../domain/recipe-repository';
import { SharedRecipes } from '../domain/shared-recipes';
import { aRecipe } from '../testing/a-recipe';
import { FixedCurrentCook } from '../testing/fixed-current-cook';
import { InMemoryRecipeRepository } from '../testing/in-memory-recipe-repository';
import { InMemorySharedRecipes } from '../testing/in-memory-shared-recipes';
import { RecordedRecipeActivity } from '../testing/recorded-recipe-activity';
import { LikeRecipe } from './like-recipe.use-case';
import { CurrentCook } from './ports/current-cook';
import { RecipeActivity } from './ports/recipe-activity';
import { ShareRecipe } from './share-recipe.use-case';

describe('what a cook does on a recipe', () => {
  let activity: RecordedRecipeActivity;

  beforeEach(() => {
    activity = new RecordedRecipeActivity();
    TestBed.configureTestingModule({
      providers: [
        { provide: RecipeRepository, useValue: new InMemoryRecipeRepository() },
        { provide: SharedRecipes, useValue: new InMemorySharedRecipes() },
        { provide: CurrentCook, useValue: new FixedCurrentCook({ id: 'laura', isAdmin: false }) },
        { provide: RecipeActivity, useValue: activity },
      ],
    });
  });

  it('is told when a recipe is liked', async () => {
    await TestBed.inject(LikeRecipe).execute({ recipe: aRecipe({ id: 'tarta' }) });

    expect(activity.events).toEqual(['liked tarta']);
  });

  it('is told with whom a recipe was shared', async () => {
    await TestBed.inject(ShareRecipe).execute({
      recipeId: aRecipe({ id: 'tarta' }).id,
      recipientIds: ['ana', 'ana', 'juan'],
    });

    expect(activity.events).toEqual(['shared tarta with ana,juan']);
  });
});
