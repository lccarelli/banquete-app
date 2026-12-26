import { RulesTestEnvironment } from '@firebase/rules-unit-testing';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Fields, aRecipeDocument, seedAna } from './recipe-fixtures';
import { startRulesTestEnvironment } from './rules-test-environment';

let environment: RulesTestEnvironment;

beforeAll(async () => {
  environment = await startRulesTestEnvironment();
});

beforeEach(async () => {
  await seedAna(environment);
  await environment.withSecurityRulesDisabled(async (context) => {
    const firestore = context.firestore();
    await setDoc(doc(firestore, 'cooks', 'jefa'), {
      username: 'jefa',
      displayName: 'Jefa',
      role: 'admin',
    });
    await setDoc(doc(firestore, 'cooks', 'juan'), {
      username: 'juan',
      displayName: 'Juan',
      role: 'cook',
    });
    await setDoc(doc(firestore, 'recipes', 'budin'), aRecipeDocument());
    const comment = { text: 'Rica', author: { id: 'juan' }, writtenAt: new Date() };
    await setDoc(doc(firestore, 'recipes', 'budin', 'comments', 'c1'), comment);
  });
});

afterAll(async () => {
  await environment.cleanup();
});

const recipeAs = (cookId: string) =>
  doc(environment.authenticatedContext(cookId).firestore(), 'recipes', 'budin');

const removeAs = (cookId: string, change: Fields = {}) =>
  updateDoc(recipeAs(cookId), { removed: true, removedAt: serverTimestamp(), ...change });

describe('removing a recipe', () => {
  it('lets the author remove it', async () => {
    await expect(removeAs('ana')).toBeAllowed();
  });

  it('lets an admin remove any recipe', async () => {
    await expect(removeAs('jefa')).toBeAllowed();
  });

  it('rejects removal by another cook', async () => {
    await expect(removeAs('juan')).toBeDenied();
  });

  it('rejects a fake removal date or other changes along with it', async () => {
    await expect(removeAs('ana', { removedAt: new Date('2020-01-01') })).toBeDenied();
    await expect(removeAs('ana', { title: 'Otro' })).toBeDenied();
    await expect(removeAs('ana', { removed: false })).toBeDenied();
  });

  it('rejects publishing a recipe already removed', async () => {
    const firestore = environment.authenticatedContext('ana').firestore();

    await expect(
      setDoc(doc(firestore, 'recipes', 'flan'), aRecipeDocument({ removed: true })),
    ).toBeDenied();
  });
});

describe('a removed recipe', () => {
  beforeEach(async () => {
    await removeAs('ana');
  });

  it('is hidden from everyone, also from the feed', async () => {
    const recipes = collection(environment.authenticatedContext('juan').firestore(), 'recipes');

    await expect(getDoc(recipeAs('ana'))).toBeDenied();
    await expect(getDocs(recipes)).toBeDenied();
    await expect(getDocs(query(recipes, where('removed', '==', false)))).toBeAllowed();
  });

  it('does not let its comments be edited', async () => {
    const comment = doc(
      environment.authenticatedContext('juan').firestore(),
      'recipes',
      'budin',
      'comments',
      'c1',
    );

    await expect(updateDoc(comment, { text: 'Otra', editedAt: serverTimestamp() })).toBeDenied();
  });

  it('cannot be removed again, liked or commented', async () => {
    await expect(removeAs('ana')).toBeDenied();
    await expect(updateDoc(recipeAs('juan'), { likeCount: increment(1) })).toBeDenied();
    await expect(
      updateDoc(recipeAs('juan'), { commentCount: increment(1), lastCommentId: 'c1' }),
    ).toBeDenied();
  });
});
