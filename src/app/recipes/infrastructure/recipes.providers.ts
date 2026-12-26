import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { CurrentCook } from '../application/ports/current-cook';
import { RecipeDrafts } from '../application/ports/recipe-drafts';
import { Dictation } from '../application/ports/dictation';
import { RecipePages } from '../application/ports/recipe-pages';
import { Cookbooks } from '../domain/cookbooks';
import { RecipeRepository } from '../domain/recipe-repository';
import { RecipeSearch } from '../domain/recipe-search';
import { SavedRecipes } from '../domain/saved-recipes';
import { SharedRecipes } from '../domain/shared-recipes';
import { FirebaseCurrentCook } from './firebase-current-cook';
import { FirestoreCookbooks } from './firestore-cookbooks';
import { FirestoreRecipeRepository } from './firestore-recipe-repository';
import { FirestoreRecipeSearch } from './firestore-recipe-search';
import { FirestoreSavedRecipes } from './firestore-saved-recipes';
import { FirestoreSharedRecipes } from './firestore-shared-recipes';
import { CapacitorDictation } from './capacitor-dictation';
import { CapacitorRecipePages } from './capacitor-recipe-pages';
import { IndexedDbRecipeDrafts } from './indexed-db-recipe-drafts';

export function provideRecipes(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: RecipeRepository, useClass: FirestoreRecipeRepository },
    { provide: SavedRecipes, useClass: FirestoreSavedRecipes },
    { provide: Cookbooks, useClass: FirestoreCookbooks },
    { provide: SharedRecipes, useClass: FirestoreSharedRecipes },
    { provide: RecipeSearch, useClass: FirestoreRecipeSearch },
    { provide: RecipeDrafts, useClass: IndexedDbRecipeDrafts },
    { provide: CurrentCook, useClass: FirebaseCurrentCook },
    { provide: RecipePages, useClass: CapacitorRecipePages },
    { provide: Dictation, useClass: CapacitorDictation },
  ]);
}
