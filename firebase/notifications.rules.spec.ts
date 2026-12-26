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

const JUAN = { id: 'juan', username: 'juan', displayName: 'Juan' };

beforeAll(async () => {
  environment = await startRulesTestEnvironment();
});

beforeEach(async () => {
  await seedAna(environment);
  await environment.withSecurityRulesDisabled(async (context) => {
    const firestore = context.firestore();
    await setDoc(doc(firestore, 'cooks', 'juan'), { username: 'juan', displayName: 'Juan' });
    await setDoc(doc(firestore, 'cooks', 'laura'), { username: 'laura', displayName: 'Laura' });
    await setDoc(doc(firestore, 'recipes', 'tarta'), aRecipeDocument());
    await setDoc(doc(firestore, 'recipes', 'tarta', 'likes', 'juan'), { likedAt: new Date() });
    await setDoc(doc(firestore, 'recipes', 'tarta', 'comments', 'c1'), { author: JUAN });
    await setDoc(doc(firestore, 'recipes', 'tarta', 'comments', 'c2'), { author: { id: 'laura' } });
    await setDoc(doc(firestore, 'cooks', 'laura', 'shared', 'tarta'), { from: JUAN });
  });
});

afterAll(async () => {
  await environment.cleanup();
});

const firestoreOf = (cookId: string) => environment.authenticatedContext(cookId).firestore();

const aNotification = (overrides: Fields = {}): Fields => ({
  kind: 'like',
  author: JUAN,
  recipeId: 'tarta',
  recipeTitle: 'Tarta de acelga',
  createdAt: serverTimestamp(),
  read: false,
  ...overrides,
});

const notify = (actor: string, recipient: string, id: string, fields: Fields = aNotification()) =>
  setDoc(doc(firestoreOf(actor), 'cooks', recipient, 'notifications', id), fields);

const COMMENT = aNotification({ kind: 'comment', commentId: 'c1' });
const SHARE = aNotification({ kind: 'share' });

describe('telling a cook about something', () => {
  it('lets whoever liked, commented or shared tell about it', async () => {
    await expect(notify('juan', 'ana', 'like_tarta_juan')).toBeAllowed();
    await expect(notify('juan', 'ana', 'comment_c1', COMMENT)).toBeAllowed();
    await expect(notify('juan', 'laura', 'share_tarta_juan', SHARE)).toBeAllowed();
  });

  it('rejects telling about something that did not happen', async () => {
    await expect(
      notify(
        'laura',
        'ana',
        'like_tarta_laura',
        aNotification({ author: { id: 'laura', username: 'laura', displayName: 'Laura' } }),
      ),
    ).toBeDenied();
    await expect(
      notify('juan', 'ana', 'comment_c2', aNotification({ kind: 'comment', commentId: 'c2' })),
    ).toBeDenied();
    await expect(notify('juan', 'ana', 'share_tarta_juan', SHARE)).toBeDenied();
  });

  it('rejects telling someone other than the author, or oneself', async () => {
    await expect(notify('juan', 'laura', 'like_tarta_juan')).toBeDenied();
    await expect(notify('juan', 'juan', 'like_tarta_juan')).toBeDenied();
  });

  it('rejects pretending to be someone else or changing what happened', async () => {
    const likeWith = (fields: Fields) =>
      notify('juan', 'ana', 'like_tarta_juan', aNotification(fields));

    await expect(notify('laura', 'ana', 'like_tarta_juan')).toBeDenied();
    await expect(likeWith({ recipeTitle: 'Otra' })).toBeDenied();
    await expect(likeWith({ read: true })).toBeDenied();
    await expect(likeWith({ createdAt: new Date('2020-01-01') })).toBeDenied();
    await expect(likeWith({ note: 'hola' })).toBeDenied();
    await expect(notify('juan', 'ana', 'like_otra_juan')).toBeDenied();
  });
});

describe('the notifications of a cook', () => {
  beforeEach(async () => {
    await notify('juan', 'ana', 'like_tarta_juan');
  });

  const ofAna = (cookId: string) =>
    doc(firestoreOf(cookId), 'cooks', 'ana', 'notifications', 'like_tarta_juan');

  it('are seen only by their owner', async () => {
    await expect(
      getDocs(collection(firestoreOf('ana'), 'cooks', 'ana', 'notifications')),
    ).toBeAllowed();
    await expect(
      getDocs(collection(firestoreOf('juan'), 'cooks', 'ana', 'notifications')),
    ).toBeDenied();
  });

  it('can only be marked as read by their owner, and nothing else', async () => {
    await expect(updateDoc(ofAna('juan'), { read: true })).toBeDenied();
    await expect(updateDoc(ofAna('ana'), { read: true, recipeTitle: 'Otra' })).toBeDenied();
    await expect(updateDoc(ofAna('ana'), { read: true })).toBeAllowed();
    await expect(updateDoc(ofAna('ana'), { read: false })).toBeDenied();
  });

  it('can only be deleted by their owner', async () => {
    await expect(deleteDoc(ofAna('juan'))).toBeDenied();
    await expect(deleteDoc(ofAna('ana'))).toBeAllowed();
  });
});
