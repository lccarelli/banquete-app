import { RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { serverTimestamp, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { commentBatch, commentRef, seedBudin } from './comment-fixtures';
import { Fields } from './recipe-fixtures';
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

describe('editing a comment', () => {
  beforeEach(async () => {
    await commentBatch(firestoreOf('ana')).commit();
  });

  const edit = (cookId: string, change: Fields = {}) =>
    updateDoc(commentRef(firestoreOf(cookId)), {
      text: 'Con más azúcar',
      editedAt: serverTimestamp(),
      ...change,
    });

  it('lets the author change the text and marks it as edited', async () => {
    await expect(edit('ana')).toBeAllowed();
  });

  it('rejects edits by another cook', async () => {
    await expect(edit('juan')).toBeDenied();
  });

  it('rejects an invalid text, a fake edit date or other changes', async () => {
    await expect(edit('ana', { text: ' ' })).toBeDenied();
    await expect(edit('ana', { editedAt: new Date('2020-01-01') })).toBeDenied();
    await expect(edit('ana', { writtenAt: serverTimestamp() })).toBeDenied();
  });
});
