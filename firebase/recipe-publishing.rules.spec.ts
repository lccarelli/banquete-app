import { RulesTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { addDoc, collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { startRulesTestEnvironment } from './rules-test-environment';

let environment: RulesTestEnvironment;

beforeAll(async () => {
  environment = await startRulesTestEnvironment();
});

beforeEach(async () => {
  await environment.clearFirestore();
  await environment.withSecurityRulesDisabled(async (context) => {
    const cook = { username: 'ana.cocina', displayName: 'Ana', role: 'cook' };
    await setDoc(doc(context.firestore(), 'cooks', 'ana'), cook);
  });
});

afterAll(async () => {
  await environment.cleanup();
});

const recipe = (overrides: Record<string, unknown> = {}) => ({
  kind: 'recipe',
  title: 'Tarta de acelga',
  note: 'La de mi abuela',
  ingredients: [{ name: 'Acelga', quantity: 1, unit: 'kg' }],
  steps: [{ text: 'Hervir la acelga' }],
  facts: { cost: 2 },
  publishedAt: serverTimestamp(),
  author: { id: 'ana', username: 'ana.cocina', displayName: 'Ana' },
  likeCount: 0,
  commentCount: 0,
  ...overrides,
});

const publishAs = (cookId: string, overrides: Record<string, unknown> = {}) =>
  addDoc(
    collection(environment.authenticatedContext(cookId).firestore(), 'recipes'),
    recipe(overrides),
  );

describe('publishing a recipe', () => {
  it('lets a cook publish under their own name', async () => {
    await assertSucceeds(publishAs('ana'));
  });

  it('lets a cook publish a tip without recipe body', async () => {
    await assertSucceeds(publishAs('ana', { kind: 'tip', ingredients: [], steps: [], facts: {} }));
  });

  it('rejects anonymous cooks', async () => {
    const anonymous = environment.unauthenticatedContext().firestore();

    await assertFails(addDoc(collection(anonymous, 'recipes'), recipe()));
  });

  it('rejects publishing in the name of another cook', async () => {
    await assertFails(publishAs('juan'));
    await assertFails(
      publishAs('ana', { author: { id: 'ana', username: 'otra', displayName: 'Ana' } }),
    );
  });

  it('rejects a recipe that starts with likes or comments', async () => {
    await assertFails(publishAs('ana', { likeCount: 5 }));
    await assertFails(publishAs('ana', { commentCount: 1 }));
  });

  it('rejects a publication date other than now', async () => {
    await assertFails(publishAs('ana', { publishedAt: new Date('2020-01-01') }));
  });

  it('rejects an empty or too long title', async () => {
    await assertFails(publishAs('ana', { title: '' }));
    await assertFails(publishAs('ana', { title: 'a'.repeat(56) }));
  });

  it('rejects a missing note', async () => {
    await assertFails(publishAs('ana', { note: '' }));
  });

  it('rejects an unknown kind', async () => {
    await assertFails(publishAs('ana', { kind: 'menu', ingredients: [], steps: [], facts: {} }));
  });

  it('rejects ingredients in a tip', async () => {
    await assertFails(publishAs('ana', { kind: 'tip', steps: [], facts: {} }));
  });

  it('rejects more than 40 steps', async () => {
    await assertFails(publishAs('ana', { steps: Array(41).fill({ text: 'Revolver' }) }));
  });

  it('rejects a recipe without its body fields', async () => {
    const { facts, ...withoutFacts } = recipe();
    const firestore = environment.authenticatedContext('ana').firestore();

    await assertFails(addDoc(collection(firestore, 'recipes'), withoutFacts));
  });

  it('rejects unknown fields', async () => {
    await assertFails(publishAs('ana', { featured: true }));
    await assertFails(publishAs('ana', { facts: { rating: 5 } }));
  });
});
