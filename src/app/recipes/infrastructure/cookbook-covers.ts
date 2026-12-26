import { Firestore, doc, getDoc } from 'firebase/firestore';

export const hiddenAsNull = <T>(read: Promise<T>): Promise<T | null> =>
  read.catch((error: { code?: string }) => {
    if (error.code === 'permission-denied') {
      return null;
    }
    throw error;
  });

export async function coverUrlsOf(
  firestore: Firestore,
  recipeIds: readonly string[],
): Promise<string[]> {
  const covers = await Promise.all(
    recipeIds.map(async (recipeId) => {
      const recipe = await hiddenAsNull(getDoc(doc(firestore, 'recipes', recipeId)));
      return (recipe?.data()?.['photoUrls'] as string[] | undefined)?.[0];
    }),
  );
  return covers.filter((url): url is string => !!url);
}
