import { RulesTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, increment, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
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
    await assertSucceeds(commentBatch(firestoreOf('ana')).commit());
  });

  it('rejects a comment that is not counted', async () => {
    await assertFails(
      setDoc(commentRef(firestoreOf('ana')), {
        text: 'Hola',
        author: ANA,
        writtenAt: serverTimestamp(),
      }),
    );
  });

  it('rejects counting without a new comment', async () => {
    await assertFails(
      updateDoc(doc(firestoreOf('ana'), 'recipes', 'budin'), {
        commentCount: increment(1),
        lastCommentId: 'c9',
      }),
    );
  });

  it('rejects counting an existing comment again', async () => {
    await commentBatch(firestoreOf('ana')).commit();
    const recipe = doc(firestoreOf('ana'), 'recipes', 'budin');

    await assertFails(updateDoc(recipe, { commentCount: increment(1), lastCommentId: 'c1' }));
  });

  it('rejects counting more than one', async () => {
    await assertFails(
      commentBatch(firestoreOf('ana'), {}, { commentCount: increment(2) }).commit(),
    );
  });

  it('rejects writing in the name of another cook', async () => {
    await assertFails(commentBatch(firestoreOf('juan')).commit());
  });

  it('rejects empty, blank or too long comments', async () => {
    await assertFails(commentBatch(firestoreOf('ana'), { text: '' }).commit());
    await assertFails(commentBatch(firestoreOf('ana'), { text: '   ' }).commit());
    await assertFails(commentBatch(firestoreOf('ana'), { text: 'a'.repeat(501) }).commit());
  });

  it('rejects a date other than now and unknown fields', async () => {
    await assertFails(
      commentBatch(firestoreOf('ana'), { writtenAt: new Date('2020-01-01') }).commit(),
    );
    await assertFails(commentBatch(firestoreOf('ana'), { pinned: true }).commit());
  });

  it('are visible only to signed-in cooks', async () => {
    await commentBatch(firestoreOf('ana')).commit();

    await assertFails(getDoc(commentRef(environment.unauthenticatedContext().firestore())));
    await assertSucceeds(getDoc(commentRef(firestoreOf('juan'))));
  });
});
