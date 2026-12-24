import { Injectable, inject } from '@angular/core';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { matchesAll } from '@shared/domain/search-terms';
import { FIRESTORE } from '@shared/infrastructure/firebase';
import { CookId, PublicProfile } from '../domain/cook';
import { CookSearch } from '../domain/cook-search';
import { Username } from '../domain/username';
import { CookDocument } from './cook-document';

const RESULTS = 20;

@Injectable()
export class FirestoreCookSearch implements CookSearch {
  private readonly firestore = inject(FIRESTORE);

  async byName(words: readonly string[]): Promise<PublicProfile[]> {
    const { docs } = await getDocs(
      query(
        collection(this.firestore, 'cooks'),
        where('searchPrefixes', 'array-contains', words[0]),
        limit(RESULTS),
      ),
    );
    return docs
      .map((snapshot) => ({ id: snapshot.id, cook: snapshot.data() as CookDocument }))
      .filter(({ cook }) => matchesAll(words, cook.searchPrefixes ?? []))
      .map(({ id, cook }) => ({
        id: id as CookId,
        username: cook.username as Username,
        displayName: cook.displayName,
        bio: cook.bio,
        avatarUrl: cook.avatarUrl,
      }));
  }
}
