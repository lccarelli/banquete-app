import { RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';

export type Fields = Record<string, unknown>;

export const aRecipeDocument = (overrides: Fields = {}): Fields => ({
  kind: 'recipe',
  title: 'Tarta de acelga',
  note: 'La de mi abuela',
  ingredients: [{ name: 'Acelga', quantity: 1, unit: 'kg' }],
  steps: [{ text: 'Hervir la acelga' }],
  facts: { cost: 2 },
  photoUrls: [],
  publishedAt: serverTimestamp(),
  author: { id: 'ana', username: 'ana.cocina', displayName: 'Ana' },
  likeCount: 0,
  commentCount: 0,
  removed: false,
  ...overrides,
});

export async function seedAna(environment: RulesTestEnvironment): Promise<void> {
  await environment.clearFirestore();
  await environment.withSecurityRulesDisabled(async (context) => {
    const cook = { username: 'ana.cocina', displayName: 'Ana', role: 'cook' };
    await setDoc(doc(context.firestore(), 'cooks', 'ana'), cook);
  });
}
