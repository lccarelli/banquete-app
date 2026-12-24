import { RulesTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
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
    await assertSucceeds(editAs('ana'));
    await assertSucceeds(editAs('ana', { photoUrls: [photoUrl('ana')], facts: { cost: 3 } }));
  });

  it('lets the author refresh the search index, bounded in size', async () => {
    await assertSucceeds(editAs('ana', { searchPrefixes: ['b', 'bu', 'bud'] }));
    await assertFails(editAs('ana', { searchPrefixes: 'bud' }));
    await assertFails(
      editAs('ana', { searchPrefixes: Array.from({ length: 201 }, (_, n) => `p${n}`) }),
    );
  });

  it('rejects edits by another cook or an admin', async () => {
    await assertFails(editAs('juan'));
    await assertFails(editAs('jefa'));
  });

  it('rejects touching the author, counters or publication date', async () => {
    await assertFails(
      editAs('ana', { author: { id: 'ana', username: 'otra', displayName: 'Otra' } }),
    );
    await assertFails(editAs('ana', { likeCount: 0 }));
    await assertFails(editAs('ana', { commentCount: 9 }));
    await assertFails(editAs('ana', { publishedAt: new Date('2020-01-01') }));
  });

  it('rejects a fake edit date or an edit without it', async () => {
    await assertFails(editAs('ana', { editedAt: new Date('2020-01-01') }));
    const withoutDate = doc(
      environment.authenticatedContext('ana').firestore(),
      'recipes',
      'budin',
    );
    await assertFails(updateDoc(withoutDate, { title: 'Otro' }));
  });

  it('rejects invalid content', async () => {
    await assertFails(editAs('ana', { title: '' }));
    await assertFails(editAs('ana', { title: 'x'.repeat(56) }));
    await assertFails(editAs('ana', { kind: 'tip' }));
    await assertFails(editAs('ana', { kind: 'postre', ingredients: [], steps: [], facts: {} }));
    await assertFails(editAs('ana', { note: '' }));
    await assertFails(editAs('ana', { photoUrls: [photoUrl('juan')] }));
  });

  it('rejects editing a removed recipe', async () => {
    await environment.withSecurityRulesDisabled(async (context) => {
      await updateDoc(doc(context.firestore(), 'recipes', 'budin'), { removed: true });
    });

    await assertFails(editAs('ana'));
  });
});
