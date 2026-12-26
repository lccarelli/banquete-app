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
import { Fields, aRecipeDocument, seedAna } from './recipe-fixtures';
import { startRulesTestEnvironment } from './rules-test-environment';

let environment: RulesTestEnvironment;

const ANA = { id: 'ana', username: 'ana.cocina', displayName: 'Ana' };
const LAURA = { id: 'laura', username: 'laura', displayName: 'Laura' };

beforeAll(async () => {
  environment = await startRulesTestEnvironment();
});

beforeEach(async () => {
  await seedAna(environment);
  await environment.withSecurityRulesDisabled(async (context) => {
    const firestore = context.firestore();
    await setDoc(doc(firestore, 'cooks', 'juan'), { username: 'juan', displayName: 'Juan' });
    await setDoc(doc(firestore, 'cooks', 'laura'), { username: 'laura', displayName: 'Laura' });
    await setDoc(doc(firestore, 'recipes', 'budin'), aRecipeDocument());
    await setDoc(doc(firestore, 'recipes', 'borrada'), aRecipeDocument({ removed: true }));
  });
});

afterAll(async () => {
  await environment.cleanup();
});

const firestoreOf = (cookId: string) => environment.authenticatedContext(cookId).firestore();

const aShare = (overrides: Fields = {}): Fields => ({
  recipeId: 'budin',
  from: ANA,
  sharedAt: serverTimestamp(),
  seen: false,
  ...overrides,
});

const share = (sender: string, recipient: string, shareId: string, fields: Fields = aShare()) =>
  setDoc(doc(firestoreOf(sender), 'cooks', recipient, 'shared', shareId), fields);

describe('sharing a recipe', () => {
  it('lets a cook share a published recipe with another cook', async () => {
    await expect(share('ana', 'juan', 'budin')).toBeAllowed();
  });

  it('keeps one share per recipe, renewed by whoever shares it again', async () => {
    await expect(share('ana', 'juan', 'budin')).toBeAllowed();
    await expect(share('ana', 'juan', 'budin')).toBeAllowed();
    await expect(share('laura', 'juan', 'budin', aShare({ from: LAURA }))).toBeAllowed();
    await expect(share('ana', 'juan', 'otra', aShare())).toBeDenied();
  });

  it('rejects sharing with oneself or with a cook that does not exist', async () => {
    await expect(share('ana', 'ana', 'budin')).toBeDenied();
    await expect(share('ana', 'nadie', 'budin')).toBeDenied();
  });

  it('rejects sharing a removed recipe or one that does not exist', async () => {
    await expect(share('ana', 'juan', 'borrada', aShare({ recipeId: 'borrada' }))).toBeDenied();
    await expect(
      share('ana', 'juan', 'inexistente', aShare({ recipeId: 'inexistente' })),
    ).toBeDenied();
  });

  it('rejects pretending to be someone else', async () => {
    await expect(share('juan', 'ana', 'budin', aShare())).toBeDenied();
    await expect(
      share('ana', 'juan', 'budin', aShare({ from: { ...ANA, displayName: 'Otra' } })),
    ).toBeDenied();
  });

  it('rejects other fields, a date that is not now or one already seen', async () => {
    await expect(share('ana', 'juan', 'budin', aShare({ note: 'probala' }))).toBeDenied();
    await expect(
      share('ana', 'juan', 'budin', aShare({ sharedAt: new Date('2020-01-01') })),
    ).toBeDenied();
    await expect(share('ana', 'juan', 'budin', aShare({ seen: true }))).toBeDenied();
  });

  it('requires a signed-in cook', async () => {
    const guest = environment.unauthenticatedContext().firestore();
    await expect(setDoc(doc(guest, 'cooks', 'juan', 'shared', 'budin'), aShare())).toBeDenied();
  });
});

describe('the shared list', () => {
  beforeEach(async () => {
    await share('ana', 'juan', 'budin');
  });

  it('is visible only to whom it was shared with', async () => {
    await expect(getDocs(collection(firestoreOf('juan'), 'cooks', 'juan', 'shared'))).toBeAllowed();
    await expect(getDocs(collection(firestoreOf('ana'), 'cooks', 'juan', 'shared'))).toBeDenied();
  });

  it('lets only whom it was shared with mark it as seen, and nothing else', async () => {
    const seenBy = (cookId: string, fields: Fields = { seen: true }) =>
      updateDoc(doc(firestoreOf(cookId), 'cooks', 'juan', 'shared', 'budin'), fields);
    await expect(seenBy('ana')).toBeDenied();
    await expect(seenBy('juan', { seen: false })).toBeDenied();
    await expect(seenBy('juan', { seen: true, recipeId: 'borrada' })).toBeDenied();
    await expect(seenBy('juan')).toBeAllowed();
  });

  it('cannot be deleted by the sender', async () => {
    await expect(
      deleteDoc(doc(firestoreOf('ana'), 'cooks', 'juan', 'shared', 'budin')),
    ).toBeDenied();
  });
});
