import { RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Fields, aRecipeDocument, seedAna } from './recipe-fixtures';
import { startRulesTestEnvironment } from './rules-test-environment';

const BUCKET = 'https://firebasestorage.googleapis.com/v0/b/demo-banquete.appspot.com/o';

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
    await setDoc(doc(firestore, 'recipes', 'budin'), aRecipeDocument({ likeCount: 3 }));
  });
});

afterAll(async () => {
  await environment.cleanup();
});

const photoUrl = (cookId: string) =>
  `${BUCKET}/cooks%2F${cookId}%2Frecipes%2Fbudin%2Fphoto-x-1?alt=media&token=abc`;

const editAs = (cookId: string, change: Fields = {}) =>
  updateDoc(doc(environment.authenticatedContext(cookId).firestore(), 'recipes', 'budin'), {
    title: 'Budín de banana',
    note: 'Más húmedo',
    editedAt: serverTimestamp(),
    ...change,
  });

describe('editing a recipe', () => {
  it('lets the author change its content and photos', async () => {
    await expect(editAs('ana')).toBeAllowed();
    await expect(editAs('ana', { photoUrls: [photoUrl('ana')], facts: { cost: 3 } })).toBeAllowed();
  });

  it('lets the author refresh the search index, bounded in size', async () => {
    await expect(editAs('ana', { searchPrefixes: ['b', 'bu', 'bud'] })).toBeAllowed();
    await expect(editAs('ana', { searchPrefixes: 'bud' })).toBeDenied();
    await expect(
      editAs('ana', { searchPrefixes: Array.from({ length: 201 }, (_, n) => `p${n}`) }),
    ).toBeDenied();
  });

  it('rejects edits by another cook or an admin', async () => {
    await expect(editAs('juan')).toBeDenied();
    await expect(editAs('jefa')).toBeDenied();
  });

  it('rejects touching the author, counters or publication date', async () => {
    await expect(
      editAs('ana', { author: { id: 'ana', username: 'otra', displayName: 'Otra' } }),
    ).toBeDenied();
    await expect(editAs('ana', { likeCount: 0 })).toBeDenied();
    await expect(editAs('ana', { commentCount: 9 })).toBeDenied();
    await expect(editAs('ana', { publishedAt: new Date('2020-01-01') })).toBeDenied();
  });

  it('rejects a fake edit date or an edit without it', async () => {
    await expect(editAs('ana', { editedAt: new Date('2020-01-01') })).toBeDenied();
    const withoutDate = doc(
      environment.authenticatedContext('ana').firestore(),
      'recipes',
      'budin',
    );
    await expect(updateDoc(withoutDate, { title: 'Otro' })).toBeDenied();
  });

  it('rejects invalid content', async () => {
    await expect(editAs('ana', { title: '' })).toBeDenied();
    await expect(editAs('ana', { title: 'x'.repeat(56) })).toBeDenied();
    await expect(editAs('ana', { kind: 'tip' })).toBeDenied();
    await expect(
      editAs('ana', { kind: 'postre', ingredients: [], steps: [], facts: {} }),
    ).toBeDenied();
    await expect(editAs('ana', { note: 'a'.repeat(2001) })).toBeDenied();
    await expect(editAs('ana', { note: '' })).toBeAllowed();
    await expect(editAs('ana', { photoUrls: [photoUrl('juan')] })).toBeDenied();
  });

  it('rejects editing a removed recipe', async () => {
    await environment.withSecurityRulesDisabled(async (context) => {
      await updateDoc(doc(context.firestore(), 'recipes', 'budin'), { removed: true });
    });

    await expect(editAs('ana')).toBeDenied();
  });
});
