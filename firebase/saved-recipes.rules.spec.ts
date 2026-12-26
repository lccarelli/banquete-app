import { RulesTestEnvironment } from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { aRecipeDocument, seedAna } from './recipe-fixtures';
import { startRulesTestEnvironment } from './rules-test-environment';

let environment: RulesTestEnvironment;

beforeAll(async () => {
  environment = await startRulesTestEnvironment();
});

beforeEach(async () => {
  await seedAna(environment);
  await environment.withSecurityRulesDisabled(async (context) => {
    const firestore = context.firestore();
    await setDoc(doc(firestore, 'recipes', 'budin'), aRecipeDocument());
    await setDoc(doc(firestore, 'recipes', 'borrada'), aRecipeDocument({ removed: true }));
    await setDoc(doc(firestore, 'cooks', 'ana', 'saved', 'guardada'), { savedAt: new Date() });
  });
});

afterAll(async () => {
  await environment.cleanup();
});

const firestoreOf = (cookId: string) => environment.authenticatedContext(cookId).firestore();

const save = (cookId: string, owner: string, recipeId: string, fields: object = {}) =>
  setDoc(doc(firestoreOf(cookId), 'cooks', owner, 'saved', recipeId), {
    savedAt: serverTimestamp(),
    ...fields,
  });

describe('saving a recipe', () => {
  it('lets a cook save a recipe that is still published', async () => {
    await expect(save('ana', 'ana', 'budin')).toBeAllowed();
  });

  it('rejects saving into the list of another cook', async () => {
    await expect(save('juan', 'ana', 'budin')).toBeDenied();
  });

  it('rejects saving a removed recipe or one that does not exist', async () => {
    await expect(save('ana', 'ana', 'borrada')).toBeDenied();
    await expect(save('ana', 'ana', 'inexistente')).toBeDenied();
  });

  it('rejects other fields or a date that is not now', async () => {
    await expect(save('ana', 'ana', 'budin', { note: 'para el domingo' })).toBeDenied();
    await expect(save('ana', 'ana', 'budin', { savedAt: new Date('2020-01-01') })).toBeDenied();
  });

  it('rejects changing a saved recipe', async () => {
    const saved = doc(firestoreOf('ana'), 'cooks', 'ana', 'saved', 'guardada');
    await expect(updateDoc(saved, { savedAt: serverTimestamp() })).toBeDenied();
  });
});

describe('the saved list', () => {
  it('is visible only to its owner', async () => {
    await expect(getDocs(collection(firestoreOf('ana'), 'cooks', 'ana', 'saved'))).toBeAllowed();
    await expect(getDocs(collection(firestoreOf('juan'), 'cooks', 'ana', 'saved'))).toBeDenied();
  });

  it('can be emptied only by its owner', async () => {
    await expect(
      deleteDoc(doc(firestoreOf('juan'), 'cooks', 'ana', 'saved', 'guardada')),
    ).toBeDenied();
    await expect(
      deleteDoc(doc(firestoreOf('ana'), 'cooks', 'ana', 'saved', 'guardada')),
    ).toBeAllowed();
  });
});
