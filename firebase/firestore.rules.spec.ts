import { RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, increment, serverTimestamp, writeBatch } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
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
    await expect(signUpBatch('ana', 'ana.cocina').commit()).toBeAllowed();
  });

  it('accepts a bounded search index with the profile', async () => {
    const tooMany = Array.from({ length: 201 }, (_, n) => `p${n}`);

    await expect(
      signUpBatch('ana', 'ana.cocina', 'cook', { searchPrefixes: tooMany }).commit(),
    ).toBeDenied();
    await expect(
      signUpBatch('ana', 'ana.cocina', 'cook', { searchPrefixes: ['a', 'an'] }).commit(),
    ).toBeAllowed();
  });

  it('rejects a username that is already claimed', async () => {
    await expect(signUpBatch('ana', 'tomada').commit()).toBeDenied();
  });

  it('rejects a cook that tries to make itself admin', async () => {
    await expect(signUpBatch('ana', 'ana.cocina', 'admin').commit()).toBeDenied();
  });

  it('rejects a second username for the same cook', async () => {
    await signUpBatch('ana', 'ana.cocina').commit();
    const firestore = firestoreOf('ana');
    const batch = writeBatch(firestore);
    batch.set(doc(firestore, 'usernames', 'ana.dos'), { cookId: 'ana' });

    await expect(batch.commit()).toBeDenied();
  });
});

describe('likes', () => {
  it('lets a cook like a recipe while counting the like', async () => {
    await expect(likeBatch('ana', 1).commit()).toBeAllowed();
  });

  it('rejects a like that is not counted', async () => {
    const firestore = firestoreOf('ana');
    const batch = writeBatch(firestore);
    batch.set(doc(firestore, 'recipes', RECIPE, 'likes', 'ana'), { likedAt: serverTimestamp() });

    await expect(batch.commit()).toBeDenied();
  });

  it('rejects a count without a like', async () => {
    await expect(likeBatch('ana', 1, false).commit()).toBeDenied();
  });

  it('allows only one like per cook', async () => {
    await likeBatch('ana', 1).commit();

    await expect(likeBatch('ana', 1).commit()).toBeDenied();
  });

  it('lets a cook take back the like', async () => {
    await likeBatch('ana', 1).commit();

    await expect(likeBatch('ana', -1).commit()).toBeAllowed();
  });

  it('hides the likes of other cooks', async () => {
    await likeBatch('ana', 1).commit();

    await expect(getDoc(doc(firestoreOf('juan'), 'recipes', RECIPE, 'likes', 'ana'))).toBeDenied();
  });
});

describe('recipes', () => {
  it('are visible only to signed-in cooks', async () => {
    const anonymous = environment.unauthenticatedContext().firestore();

    await expect(getDoc(doc(anonymous, 'recipes', RECIPE))).toBeDenied();
    await expect(getDoc(doc(firestoreOf('ana'), 'recipes', RECIPE))).toBeAllowed();
  });
});
