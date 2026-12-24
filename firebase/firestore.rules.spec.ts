import { RulesTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, increment, serverTimestamp, writeBatch } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { startRulesTestEnvironment } from './rules-test-environment';

let environment: RulesTestEnvironment;

const RECIPE = 'recipe-1';

beforeAll(async () => {
  environment = await startRulesTestEnvironment();
});

beforeEach(async () => {
  await environment.clearFirestore();
  await environment.withSecurityRulesDisabled(async (context) => {
    const firestore = context.firestore();
    const batch = writeBatch(firestore);
    batch.set(doc(firestore, 'recipes', RECIPE), { title: 'Tarta', likeCount: 0, removed: false });
    batch.set(doc(firestore, 'usernames', 'tomada'), { cookId: 'otra' });
    await batch.commit();
  });
});

afterAll(async () => {
  await environment.cleanup();
});

const firestoreOf = (cookId: string) => environment.authenticatedContext(cookId).firestore();

function signUpBatch(cookId: string, username: string, role = 'cook', extra = {}) {
  const firestore = firestoreOf(cookId);
  const batch = writeBatch(firestore);
  batch.set(doc(firestore, 'usernames', username), { cookId });
  batch.set(doc(firestore, 'cooks', cookId), { username, displayName: 'Ana', role, ...extra });
  return batch;
}

function likeBatch(cookId: string, delta: number, withLike = true) {
  const firestore = firestoreOf(cookId);
  const batch = writeBatch(firestore);
  const like = doc(firestore, 'recipes', RECIPE, 'likes', cookId);
  if (withLike && delta > 0) {
    batch.set(like, { likedAt: serverTimestamp() });
  }
  if (withLike && delta < 0) {
    batch.delete(like);
  }
  batch.update(doc(firestore, 'recipes', RECIPE), { likeCount: increment(delta) });
  return batch;
}

describe('sign up', () => {
  it('lets a cook create a profile while claiming a free username', async () => {
    await assertSucceeds(signUpBatch('ana', 'ana.cocina').commit());
  });

  it('accepts a bounded search index with the profile', async () => {
    const tooMany = Array.from({ length: 201 }, (_, n) => `p${n}`);

    await assertFails(
      signUpBatch('ana', 'ana.cocina', 'cook', { searchPrefixes: tooMany }).commit(),
    );
    await assertSucceeds(
      signUpBatch('ana', 'ana.cocina', 'cook', { searchPrefixes: ['a', 'an'] }).commit(),
    );
  });

  it('rejects a username that is already claimed', async () => {
    await assertFails(signUpBatch('ana', 'tomada').commit());
  });

  it('rejects a cook that tries to make itself admin', async () => {
    await assertFails(signUpBatch('ana', 'ana.cocina', 'admin').commit());
  });

  it('rejects a second username for the same cook', async () => {
    await signUpBatch('ana', 'ana.cocina').commit();
    const firestore = firestoreOf('ana');
    const batch = writeBatch(firestore);
    batch.set(doc(firestore, 'usernames', 'ana.dos'), { cookId: 'ana' });

    await assertFails(batch.commit());
  });
});

describe('likes', () => {
  it('lets a cook like a recipe while counting the like', async () => {
    await assertSucceeds(likeBatch('ana', 1).commit());
  });

  it('rejects a like that is not counted', async () => {
    const firestore = firestoreOf('ana');
    const batch = writeBatch(firestore);
    batch.set(doc(firestore, 'recipes', RECIPE, 'likes', 'ana'), { likedAt: serverTimestamp() });

    await assertFails(batch.commit());
  });

  it('rejects a count without a like', async () => {
    await assertFails(likeBatch('ana', 1, false).commit());
  });

  it('allows only one like per cook', async () => {
    await likeBatch('ana', 1).commit();

    await assertFails(likeBatch('ana', 1).commit());
  });

  it('lets a cook take back the like', async () => {
    await likeBatch('ana', 1).commit();

    await assertSucceeds(likeBatch('ana', -1).commit());
  });

  it('hides the likes of other cooks', async () => {
    await likeBatch('ana', 1).commit();

    await assertFails(getDoc(doc(firestoreOf('juan'), 'recipes', RECIPE, 'likes', 'ana')));
  });
});

describe('recipes', () => {
  it('are visible only to signed-in cooks', async () => {
    const anonymous = environment.unauthenticatedContext().firestore();

    await assertFails(getDoc(doc(anonymous, 'recipes', RECIPE)));
    await assertSucceeds(getDoc(doc(firestoreOf('ana'), 'recipes', RECIPE)));
  });
});
