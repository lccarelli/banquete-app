import { Injectable, inject } from '@angular/core';
import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { matchesAll } from '@shared/domain/search-terms';
import { FIRESTORE } from '@shared/infrastructure/firebase';
import { Recipe } from '../domain/recipe';
import { RecipeSearch } from '../domain/recipe-search';
import { FirestoreRecipeReader } from './firestore-recipe-reader';
import { RecipeDocument } from './recipe-document';

const RESULTS = 20;

@Injectable()
export class FirestoreRecipeSearch implements RecipeSearch {
  private readonly firestore = inject(FIRESTORE);
  private readonly reader = inject(FirestoreRecipeReader);

  async byTitle(words: readonly string[]): Promise<Recipe[]> {
    const { docs } = await getDocs(
      query(
        collection(this.firestore, 'recipes'),
        where('removed', '==', false),
        where('searchPrefixes', 'array-contains', words[0]),
        orderBy('publishedAt', 'desc'),
        limit(RESULTS),
      ),
    );
    const matching = docs.filter((snapshot) =>
      matchesAll(words, (snapshot.data() as RecipeDocument).searchPrefixes ?? []),
    );
    return this.reader.fromSnapshots(matching);
  }
}
