import { RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, increment, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { ANA, commentBatch, commentRef, seedBudin } from './comment-fixtures';
import { startRulesTestEnvironment } from './rules-test-environment';

let environment: RulesTestEnvironment;

beforeAll(async () => {
  environment = await startRulesTestEnvironment();
});

beforeEach(async () => {
  await seedBudin(environment);
});

afterAll(async () => {
  await environment.cleanup();
});

const firestoreOf = (cookId: string) => environment.authenticatedContext(cookId).firestore();

describe('writing a comment', () => {
  it('lets a cook comment while counting the comment', async () => {
    await expect(commentBatch(firestoreOf('ana')).commit()).toBeAllowed();
  });

  it('rejects a comment that is not counted', async () => {
    await expect(
      setDoc(commentRef(firestoreOf('ana')), {
        text: 'Hola',
        author: ANA,
        writtenAt: serverTimestamp(),
      }),
    ).toBeDenied();
  });

  it('rejects counting without a new comment', async () => {
    await expect(
      updateDoc(doc(firestoreOf('ana'), 'recipes', 'budin'), {
        commentCount: increment(1),
        lastCommentId: 'c9',
      }),
    ).toBeDenied();
  });

  it('rejects counting an existing comment again', async () => {
    await commentBatch(firestoreOf('ana')).commit();
    const recipe = doc(firestoreOf('ana'), 'recipes', 'budin');

    await expect(
      updateDoc(recipe, { commentCount: increment(1), lastCommentId: 'c1' }),
    ).toBeDenied();
  });

  it('rejects counting more than one', async () => {
    await expect(
      commentBatch(firestoreOf('ana'), {}, { commentCount: increment(2) }).commit(),
    ).toBeDenied();
  });

  it('rejects writing in the name of another cook', async () => {
    await expect(commentBatch(firestoreOf('juan')).commit()).toBeDenied();
  });

  it('rejects empty, blank or too long comments', async () => {
    await expect(commentBatch(firestoreOf('ana'), { text: '' }).commit()).toBeDenied();
    await expect(commentBatch(firestoreOf('ana'), { text: '   ' }).commit()).toBeDenied();
    await expect(commentBatch(firestoreOf('ana'), { text: 'a'.repeat(501) }).commit()).toBeDenied();
  });

  it('rejects a date other than now and unknown fields', async () => {
    await expect(
      commentBatch(firestoreOf('ana'), { writtenAt: new Date('2020-01-01') }).commit(),
    ).toBeDenied();
    await expect(commentBatch(firestoreOf('ana'), { pinned: true }).commit()).toBeDenied();
  });

  it('are visible only to signed-in cooks', async () => {
    await commentBatch(firestoreOf('ana')).commit();

    await expect(getDoc(commentRef(environment.unauthenticatedContext().firestore()))).toBeDenied();
    await expect(getDoc(commentRef(firestoreOf('juan')))).toBeAllowed();
  });
});
