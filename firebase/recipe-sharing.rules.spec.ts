import { RulesTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDocs, serverTimestamp, setDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { Fields, aRecipeDocument, seedAna } from './recipe-fixtures';
import { startRulesTestEnvironment } from './rules-test-environment';

let environment: RulesTestEnvironment;

const ANA = { id: 'ana', username: 'ana.cocina', displayName: 'Ana' };

beforeAll(async () => {
  environment = await startRulesTestEnvironment();
});

beforeEach(async () => {
  await seedAna(environment);
  await environment.withSecurityRulesDisabled(async (context) => {
    const firestore = context.firestore();
    await setDoc(doc(firestore, 'cooks', 'juan'), { username: 'juan', displayName: 'Juan' });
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
    await assertSucceeds(share('ana', 'juan', 'budin_ana'));
  });

  it('lets the same cook share it again instead of repeating it', async () => {
    await assertSucceeds(share('ana', 'juan', 'budin_ana'));
    await assertSucceeds(share('ana', 'juan', 'budin_ana'));
    await assertFails(share('ana', 'juan', 'budin_otra', aShare()));
  });

  it('rejects sharing with oneself or with a cook that does not exist', async () => {
    await assertFails(share('ana', 'ana', 'budin_ana'));
    await assertFails(share('ana', 'nadie', 'budin_ana'));
  });

  it('rejects sharing a removed recipe or one that does not exist', async () => {
    await assertFails(share('ana', 'juan', 'borrada_ana', aShare({ recipeId: 'borrada' })));
    await assertFails(share('ana', 'juan', 'inexistente_ana', aShare({ recipeId: 'inexistente' })));
  });

  it('rejects pretending to be someone else', async () => {
    await assertFails(share('juan', 'ana', 'budin_juan', aShare()));
    await assertFails(share('ana', 'juan', 'budin_juan'));
    await assertFails(
      share('ana', 'juan', 'budin_ana', aShare({ from: { ...ANA, displayName: 'Otra' } })),
    );
  });

  it('rejects other fields, a date that is not now or one already seen', async () => {
    await assertFails(share('ana', 'juan', 'budin_ana', aShare({ note: 'probala' })));
    await assertFails(
      share('ana', 'juan', 'budin_ana', aShare({ sharedAt: new Date('2020-01-01') })),
    );
    await assertFails(share('ana', 'juan', 'budin_ana', aShare({ seen: true })));
  });

  it('requires a signed-in cook', async () => {
    const guest = environment.unauthenticatedContext().firestore();
    await assertFails(setDoc(doc(guest, 'cooks', 'juan', 'shared', 'budin_ana'), aShare()));
  });
});

describe('the shared list', () => {
  beforeEach(async () => {
    await share('ana', 'juan', 'budin_ana');
  });

  it('is visible only to whom it was shared with', async () => {
    await assertSucceeds(getDocs(collection(firestoreOf('juan'), 'cooks', 'juan', 'shared')));
    await assertFails(getDocs(collection(firestoreOf('ana'), 'cooks', 'juan', 'shared')));
  });

  it('cannot be deleted by the sender', async () => {
    await assertFails(deleteDoc(doc(firestoreOf('ana'), 'cooks', 'juan', 'shared', 'budin_ana')));
  });
});
