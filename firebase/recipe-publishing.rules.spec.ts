import { RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { addDoc, collection } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { aRecipeDocument, seedAna } from './recipe-fixtures';
import { startRulesTestEnvironment } from './rules-test-environment';

let environment: RulesTestEnvironment;

beforeAll(async () => {
  environment = await startRulesTestEnvironment();
});

beforeEach(async () => {
  await seedAna(environment);
});

afterAll(async () => {
  await environment.cleanup();
});

const recipe = aRecipeDocument;

const publishAs = (cookId: string, overrides: Record<string, unknown> = {}) =>
  addDoc(
    collection(environment.authenticatedContext(cookId).firestore(), 'recipes'),
    recipe(overrides),
  );

describe('the search index of a new recipe', () => {
  it('is accepted when it is a bounded list', async () => {
    await expect(publishAs('ana', { searchPrefixes: ['t', 'ta'] })).toBeAllowed();
    await expect(publishAs('ana', { searchPrefixes: 'ta' })).toBeDenied();
    await expect(
      publishAs('ana', { searchPrefixes: Array.from({ length: 201 }, (_, n) => `p${n}`) }),
    ).toBeDenied();
  });
});

describe('publishing a recipe', () => {
  it('lets a cook publish under their own name', async () => {
    await expect(publishAs('ana')).toBeAllowed();
  });

  it('lets a cook publish a tip without recipe body', async () => {
    await expect(
      publishAs('ana', { kind: 'tip', ingredients: [], steps: [], facts: {} }),
    ).toBeAllowed();
  });

  it('rejects anonymous cooks', async () => {
    const anonymous = environment.unauthenticatedContext().firestore();

    await expect(addDoc(collection(anonymous, 'recipes'), recipe())).toBeDenied();
  });

  it('rejects publishing in the name of another cook', async () => {
    await expect(publishAs('juan')).toBeDenied();
    await expect(
      publishAs('ana', { author: { id: 'ana', username: 'otra', displayName: 'Ana' } }),
    ).toBeDenied();
  });

  it('rejects a recipe that starts with likes or comments', async () => {
    await expect(publishAs('ana', { likeCount: 5 })).toBeDenied();
    await expect(publishAs('ana', { commentCount: 1 })).toBeDenied();
  });

  it('rejects a publication date other than now', async () => {
    await expect(publishAs('ana', { publishedAt: new Date('2020-01-01') })).toBeDenied();
  });

  it('rejects an empty or too long title', async () => {
    await expect(publishAs('ana', { title: '' })).toBeDenied();
    await expect(publishAs('ana', { title: 'a'.repeat(56) })).toBeDenied();
  });

  it('lets a recipe go without a note, but not a tip', async () => {
    await expect(publishAs('ana', { note: '' })).toBeAllowed();
    await expect(
      publishAs('ana', { kind: 'tip', note: '', ingredients: [], steps: [], facts: {} }),
    ).toBeDenied();
    await expect(publishAs('ana', { note: 'a'.repeat(2001) })).toBeDenied();
  });

  it('rejects an unknown kind', async () => {
    await expect(
      publishAs('ana', { kind: 'menu', ingredients: [], steps: [], facts: {} }),
    ).toBeDenied();
  });

  it('rejects ingredients in a tip', async () => {
    await expect(publishAs('ana', { kind: 'tip', steps: [], facts: {} })).toBeDenied();
  });

  it('rejects more than 40 steps', async () => {
    await expect(publishAs('ana', { steps: Array(41).fill({ text: 'Revolver' }) })).toBeDenied();
  });

  it('rejects a recipe without its body fields', async () => {
    const { facts, ...withoutFacts } = recipe();
    const firestore = environment.authenticatedContext('ana').firestore();

    await expect(addDoc(collection(firestore, 'recipes'), withoutFacts)).toBeDenied();
  });

  it('rejects unknown fields', async () => {
    await expect(publishAs('ana', { featured: true })).toBeDenied();
    await expect(publishAs('ana', { facts: { rating: 5 } })).toBeDenied();
  });
});
