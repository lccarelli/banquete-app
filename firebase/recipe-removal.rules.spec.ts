import { RulesTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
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
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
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
    await assertSucceeds(removeAs('ana'));
  });

  it('lets an admin remove any recipe', async () => {
    await assertSucceeds(removeAs('jefa'));
  });

  it('rejects removal by another cook', async () => {
    await assertFails(removeAs('juan'));
  });

  it('rejects a fake removal date or other changes along with it', async () => {
    await assertFails(removeAs('ana', { removedAt: new Date('2020-01-01') }));
    await assertFails(removeAs('ana', { title: 'Otro' }));
    await assertFails(removeAs('ana', { removed: false }));
  });

  it('rejects publishing a recipe already removed', async () => {
    const firestore = environment.authenticatedContext('ana').firestore();

    await assertFails(
      setDoc(doc(firestore, 'recipes', 'flan'), aRecipeDocument({ removed: true })),
    );
  });
});

describe('a removed recipe', () => {
  beforeEach(async () => {
    await removeAs('ana');
  });

  it('is hidden from everyone, also from the feed', async () => {
    const recipes = collection(environment.authenticatedContext('juan').firestore(), 'recipes');

    await assertFails(getDoc(recipeAs('ana')));
    await assertFails(getDocs(recipes));
    await assertSucceeds(getDocs(query(recipes, where('removed', '==', false))));
  });

  it('does not let its comments be edited', async () => {
    const comment = doc(
      environment.authenticatedContext('juan').firestore(),
      'recipes',
      'budin',
      'comments',
      'c1',
    );

    await assertFails(updateDoc(comment, { text: 'Otra', editedAt: serverTimestamp() }));
  });

  it('cannot be removed again, liked or commented', async () => {
    await assertFails(removeAs('ana'));
    await assertFails(updateDoc(recipeAs('juan'), { likeCount: increment(1) }));
    await assertFails(
      updateDoc(recipeAs('juan'), { commentCount: increment(1), lastCommentId: 'c1' }),
    );
  });
});
