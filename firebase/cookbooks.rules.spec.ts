import { RulesTestEnvironment } from '@firebase/rules-unit-testing';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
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
    await setDoc(doc(firestore, 'recipes', 'flan'), aRecipeDocument());
    await setDoc(doc(firestore, 'recipes', 'budin'), aRecipeDocument());
    await setDoc(doc(firestore, 'recipes', 'borrada'), aRecipeDocument({ removed: true }));
    await setDoc(doc(firestore, 'cookbooks', 'fiestas'), {
      name: 'Fiestas 2026',
      about: '',
      ownerId: 'ana',
      memberIds: ['ana'],
      createdAt: new Date(),
    });
    await setDoc(doc(firestore, 'cookbooks', 'fiestas', 'entries', 'flan'), {
      addedBy: 'ana',
      addedAt: new Date(),
    });
  });
});

afterAll(async () => {
  await environment.cleanup();
});

const firestoreOf = (cookId: string) => environment.authenticatedContext(cookId).firestore();

const create = (cookId: string, fields: object = {}) =>
  addDoc(collection(firestoreOf(cookId), 'cookbooks'), {
    name: 'Para la semana',
    about: 'Rápidas y baratas',
    ownerId: cookId,
    memberIds: [cookId],
    createdAt: serverTimestamp(),
    ...fields,
  });

const addEntry = (cookId: string, recipeId: string, fields: object = {}) =>
  setDoc(doc(firestoreOf(cookId), 'cookbooks', 'fiestas', 'entries', recipeId), {
    addedBy: cookId,
    addedAt: serverTimestamp(),
    ...fields,
  });

describe('creating a cookbook', () => {
  it('lets a cook create one of their own', async () => {
    await expect(create('juan')).toBeAllowed();
  });

  it('rejects other owners or members, bad names and extra fields', async () => {
    await expect(create('juan', { ownerId: 'ana', memberIds: ['ana'] })).toBeDenied();
    await expect(create('juan', { memberIds: ['juan', 'ana'] })).toBeDenied();
    await expect(create('juan', { name: '' })).toBeDenied();
    await expect(create('juan', { name: 'a'.repeat(61) })).toBeDenied();
    await expect(create('juan', { about: 'a'.repeat(201) })).toBeDenied();
    await expect(create('juan', { moments: [] })).toBeDenied();
  });
});

describe('reading cookbooks', () => {
  it('shows a cookbook and its recipes only to its members', async () => {
    const mine = doc(firestoreOf('ana'), 'cookbooks', 'fiestas');
    await expect(getDoc(mine)).toBeAllowed();
    await expect(getDocs(collection(mine, 'entries'))).toBeAllowed();
    const theirs = doc(firestoreOf('juan'), 'cookbooks', 'fiestas');
    await expect(getDoc(theirs)).toBeDenied();
    await expect(getDocs(collection(theirs, 'entries'))).toBeDenied();
  });

  it('lists the cookbooks a cook belongs to', async () => {
    const mine = query(
      collection(firestoreOf('ana'), 'cookbooks'),
      where('memberIds', 'array-contains', 'ana'),
    );
    await expect(getDocs(mine)).toBeAllowed();
    await expect(getDocs(collection(firestoreOf('ana'), 'cookbooks'))).toBeDenied();
  });
});

describe('changing a cookbook', () => {
  it('lets only the owner rename or delete it, and nobody change who owns it', async () => {
    const fiestas = (cookId: string) => doc(firestoreOf(cookId), 'cookbooks', 'fiestas');
    await expect(updateDoc(fiestas('ana'), { name: 'Fiestas 2027' })).toBeAllowed();
    await expect(updateDoc(fiestas('ana'), { memberIds: ['ana', 'juan'] })).toBeDenied();
    await expect(updateDoc(fiestas('juan'), { name: 'Mío' })).toBeDenied();
    await expect(deleteDoc(fiestas('juan'))).toBeDenied();
    await expect(deleteDoc(fiestas('ana'))).toBeAllowed();
  });
});

describe('the recipes of a cookbook', () => {
  it('lets a member add a published recipe as themselves and nothing else', async () => {
    await expect(addEntry('ana', 'budin')).toBeAllowed();
    await expect(addEntry('juan', 'budin')).toBeDenied();
    await expect(addEntry('ana', 'borrada')).toBeDenied();
    await expect(addEntry('ana', 'budin', { addedBy: 'juan' })).toBeDenied();
    await expect(addEntry('ana', 'budin', { moment: 'Postres' })).toBeDenied();
  });

  it('lets the owner take a recipe out and nobody else', async () => {
    const entry = (cookId: string) =>
      doc(firestoreOf(cookId), 'cookbooks', 'fiestas', 'entries', 'flan');
    await expect(deleteDoc(entry('juan'))).toBeDenied();
    await expect(deleteDoc(entry('ana'))).toBeAllowed();
  });
});
