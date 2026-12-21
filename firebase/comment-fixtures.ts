import { RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { Firestore, doc, increment, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore';
import { Fields, aRecipeDocument, seedAna } from './recipe-fixtures';

export const ANA = { id: 'ana', username: 'ana.cocina', displayName: 'Ana' };

export const commentRef = (firestore: Firestore, id = 'c1') =>
  doc(firestore, 'recipes', 'budin', 'comments', id);

export async function seedBudin(environment: RulesTestEnvironment): Promise<void> {
  await seedAna(environment);
  await environment.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'recipes', 'budin'), aRecipeDocument());
  });
}

export function commentBatch(
  firestore: Firestore,
  comment: Fields = {},
  recipeChange: Fields = {},
) {
  const batch = writeBatch(firestore);
  batch.set(commentRef(firestore), {
    text: '¡La probé!',
    author: ANA,
    writtenAt: serverTimestamp(),
    ...comment,
  });
  batch.update(doc(firestore, 'recipes', 'budin'), {
    commentCount: increment(1),
    lastCommentId: 'c1',
    ...recipeChange,
  });
  return batch;
}
