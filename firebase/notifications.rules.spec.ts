import { RulesTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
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
    await assertSucceeds(notify('juan', 'ana', 'like_tarta_juan'));
    await assertSucceeds(notify('juan', 'ana', 'comment_c1', COMMENT));
    await assertSucceeds(notify('juan', 'laura', 'share_tarta_juan', SHARE));
  });

  it('rejects telling about something that did not happen', async () => {
    await assertFails(
      notify(
        'laura',
        'ana',
        'like_tarta_laura',
        aNotification({ author: { id: 'laura', username: 'laura', displayName: 'Laura' } }),
      ),
    );
    await assertFails(
      notify('juan', 'ana', 'comment_c2', aNotification({ kind: 'comment', commentId: 'c2' })),
    );
    await assertFails(notify('juan', 'ana', 'share_tarta_juan', SHARE));
  });

  it('rejects telling someone other than the author, or oneself', async () => {
    await assertFails(notify('juan', 'laura', 'like_tarta_juan'));
    await assertFails(notify('juan', 'juan', 'like_tarta_juan'));
  });

  it('rejects pretending to be someone else or changing what happened', async () => {
    await assertFails(notify('laura', 'ana', 'like_tarta_juan'));
    await assertFails(
      notify('juan', 'ana', 'like_tarta_juan', aNotification({ recipeTitle: 'Otra' })),
    );
    await assertFails(notify('juan', 'ana', 'like_tarta_juan', aNotification({ read: true })));
    await assertFails(
      notify(
        'juan',
        'ana',
        'like_tarta_juan',
        aNotification({ createdAt: new Date('2020-01-01') }),
      ),
    );
    await assertFails(notify('juan', 'ana', 'like_tarta_juan', aNotification({ note: 'hola' })));
    await assertFails(notify('juan', 'ana', 'like_otra_juan'));
  });
});

describe('the notifications of a cook', () => {
  beforeEach(async () => {
    await notify('juan', 'ana', 'like_tarta_juan');
  });

  const ofAna = (cookId: string) =>
    doc(firestoreOf(cookId), 'cooks', 'ana', 'notifications', 'like_tarta_juan');

  it('are seen only by their owner', async () => {
    await assertSucceeds(getDocs(collection(firestoreOf('ana'), 'cooks', 'ana', 'notifications')));
    await assertFails(getDocs(collection(firestoreOf('juan'), 'cooks', 'ana', 'notifications')));
  });

  it('can only be marked as read by their owner, and nothing else', async () => {
    await assertFails(updateDoc(ofAna('juan'), { read: true }));
    await assertFails(updateDoc(ofAna('ana'), { read: true, recipeTitle: 'Otra' }));
    await assertSucceeds(updateDoc(ofAna('ana'), { read: true }));
    await assertFails(updateDoc(ofAna('ana'), { read: false }));
  });

  it('can only be deleted by their owner', async () => {
    await assertFails(deleteDoc(ofAna('juan')));
    await assertSucceeds(deleteDoc(ofAna('ana')));
  });
});
