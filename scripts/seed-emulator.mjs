import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { Timestamp, getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import { getStorage } from 'firebase-admin/storage';
import { searchPrefixes } from '../src/app/shared/domain/search-terms.ts';
import { recipePhotoFields, storageUploader } from './seed/storage.mjs';

process.env.FIRESTORE_EMULATOR_HOST ??= 'localhost:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST ??= 'localhost:9099';
process.env.FIREBASE_STORAGE_EMULATOR_HOST ??= 'localhost:9199';
process.env.METADATA_SERVER_DETECTION ??= 'none';

const SEED = new URL('./seed/', import.meta.url);

const TEST_PASSWORD = 'banquete123';
const COOKS = [
  {
    uid: 'cook-laura',
    email: 'laura@banquete.test',
    username: 'laura',
    displayName: 'Laura',
    avatar: 'avatar-laura.jpg',
  },
  {
    uid: 'cook-ana',
    email: 'ana@banquete.test',
    username: 'ana.cocina',
    displayName: 'Ana',
    avatar: 'avatar-ana.jpg',
  },
];
const DISHES = JSON.parse(readFileSync(new URL('publicaciones.json', SEED), 'utf8'));
const COMMENTS = [
  '¡La probé y salió riquísima!',
  'Le agregué nuez moscada.',
  'Mi abuela la hacía igual.',
];

const app = initializeApp({ projectId: 'demo-banquete' });
const auth = getAuth(app);
const firestore = getFirestore(app);
const upload = storageUploader(
  getStorage(app).bucket('demo-banquete.appspot.com'),
  new URL('fotos/', SEED),
);

async function seedCook({ uid, email, username, displayName, avatar }) {
  await auth.createUser({ uid, email, password: TEST_PASSWORD, displayName });
  await firestore.doc(`usernames/${username}`).set({ cookId: uid });
  await firestore.doc(`cooks/${uid}`).set({
    username,
    displayName,
    role: 'cook',
    searchPrefixes: searchPrefixes([username, displayName]),
    avatarUrl: await upload(`cooks/${uid}/avatar`, avatar),
  });
}

async function seedRecipes() {
  const photos = await Promise.all(
    DISHES.map((dish, index) =>
      recipePhotoFields(upload, COOKS[index % COOKS.length].uid, `recipe-${index + 1}`, dish),
    ),
  );
  const batch = firestore.batch();
  DISHES.forEach(({ kind, title, note, ingredients = [], facts = {} }, index) => {
    const cook = COOKS[index % COOKS.length];
    batch.set(firestore.doc(`recipes/recipe-${index + 1}`), {
      kind,
      title,
      searchPrefixes: searchPrefixes([title, cook.username, cook.displayName]),
      note,
      ingredients,
      facts,
      ...photos[index],
      publishedAt: Timestamp.fromMillis(Date.now() - index * 3_600_000),
      author: { id: cook.uid, username: cook.username, displayName: cook.displayName },
      likeCount: (index * 7) % 11,
      commentCount: index % 4,
      removed: false,
    });
    COMMENTS.slice(0, index % 4).forEach((text, position) => {
      const commenter = COOKS[(index + 1) % COOKS.length];
      batch.set(firestore.doc(`recipes/recipe-${index + 1}/comments/comment-${position + 1}`), {
        text,
        author: {
          id: commenter.uid,
          username: commenter.username,
          displayName: commenter.displayName,
        },
        writtenAt: Timestamp.fromMillis(Date.now() - index * 3_600_000 + (position + 1) * 60_000),
      });
    });
  });
  await batch.commit();
}

async function seedWhatAnaDidForLaura() {
  const [laura, ana] = COOKS;
  const author = { id: ana.uid, username: ana.username, displayName: ana.displayName };
  await firestore.doc(`cooks/${laura.uid}/shared/recipe-2`).set({
    recipeId: 'recipe-2',
    from: author,
    sharedAt: Timestamp.fromMillis(Date.now() - 1_800_000),
    seen: false,
  });
  const inbox = firestore.collection(`cooks/${laura.uid}/notifications`);
  await Promise.all((await inbox.listDocuments()).map((notification) => notification.delete()));
  const notify = (kind, index, minutesAgo) =>
    inbox.doc(`${kind}_recipe-${index + 1}_${ana.uid}`).set({
      kind,
      author,
      recipeId: `recipe-${index + 1}`,
      recipeTitle: DISHES[index].title,
      createdAt: Timestamp.fromMillis(Date.now() - minutesAgo * 60_000),
      read: false,
    });
  await Promise.all([notify('like', 0, 10), notify('share', 1, 30)]);
}

const ACCOUNTS = `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/emulator/v1/projects/demo-banquete/accounts`;
await fetch(ACCOUNTS, { method: 'DELETE' });
await Promise.all(COOKS.map(seedCook));
await seedRecipes();
await seedWhatAnaDidForLaura();
console.log(`Seeded ${DISHES.length} recipes. Sign in with ${COOKS[0].email} / ${TEST_PASSWORD}`);
