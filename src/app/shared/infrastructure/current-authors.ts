import { Firestore, doc, getDoc } from 'firebase/firestore';

export interface AuthorSnapshot {
  readonly id: string;
  readonly username: string;
  readonly displayName: string;
  readonly avatarUrl?: string;
}

interface CookDocument {
  readonly username: string;
  readonly displayName: string;
  readonly avatarUrl?: string;
}

async function currentAuthor(
  firestore: Firestore,
  author: AuthorSnapshot,
): Promise<AuthorSnapshot> {
  const cook = (await getDoc(doc(firestore, 'cooks', author.id))).data() as
    CookDocument | undefined;
  if (!cook) {
    return author;
  }
  return {
    id: author.id,
    username: cook.username,
    displayName: cook.displayName,
    avatarUrl: cook.avatarUrl,
  };
}

export async function refreshAuthors<T extends { readonly author: AuthorSnapshot }>(
  firestore: Firestore,
  documents: readonly T[],
): Promise<T[]> {
  const ids = [...new Set(documents.map((document) => document.author.id))];
  const fresh = new Map<string, AuthorSnapshot>();
  await Promise.all(
    ids.map(async (id) => {
      const stored = documents.find((document) => document.author.id === id)!.author;
      fresh.set(id, await currentAuthor(firestore, stored));
    }),
  );
  return documents.map((document) => ({ ...document, author: fresh.get(document.author.id)! }));
}
