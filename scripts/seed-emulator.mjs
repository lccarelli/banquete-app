import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { Timestamp, getFirestore } from 'firebase-admin/firestore';
import { searchPrefixes } from '../src/app/shared/domain/search-terms.ts';

process.env.FIRESTORE_EMULATOR_HOST ??= 'localhost:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST ??= 'localhost:9099';
process.env.METADATA_SERVER_DETECTION ??= 'none';

const TEST_PASSWORD = 'banquete123';
const COOKS = [
  { uid: 'cook-laura', email: 'laura@banquete.test', username: 'laura', displayName: 'Laura' },
  { uid: 'cook-ana', email: 'ana@banquete.test', username: 'ana.cocina', displayName: 'Ana' },
];
const DISHES = [
  ['recipe', 'Tarta de acelga', 'La de mi abuela, con mucha cebolla.'],
  ['recipe', 'Ñoquis del 29', 'Papa, harina y paciencia.'],
  ['tip', 'Cebolla sin lágrimas', 'Cuchillo bien afilado y la cebolla fría.'],
  ['experience', 'Mi primer pan', 'Salió chato pero rico.'],
  ['recipe', 'Guiso de lentejas', 'Mejor al día siguiente.'],
  ['recipe', 'Flan casero', 'Baño María y nada de apuro.'],
  ['tip', 'Arroz suelto', 'Lavalo hasta que el agua salga clara.'],
  ['recipe', 'Empanadas salteñas', 'Carne cortada a cuchillo.'],
  ['experience', 'Asado en el balcón', 'Los vecinos no opinaron lo mismo.'],
  ['recipe', 'Pastel de papa', 'Puré bien cremoso arriba.'],
  ['recipe', 'Chipá', 'Queso, almidón y horno fuerte.'],
  ['tip', 'Milanesas crocantes', 'Doble pasada de pan rallado.'],
];

const TARTA_DE_ACELGA = {
  ingredients: [
    { name: 'Acelga', quantity: 1, unit: 'kg' },
    { name: 'Cebolla', quantity: 2, unit: 'unit' },
    { name: 'Huevos', quantity: 3, unit: 'unit' },
    { name: 'Sal', unit: 'to-taste' },
  ],
  steps: [
    { title: 'Relleno', text: 'Rehogar la cebolla y sumar la acelga picada.' },
    { text: 'Fuera del fuego, mezclar con los huevos.' },
    { text: 'Rellenar la masa y hornear 40 minutos.' },
  ],
  facts: { yield: { amount: 6, per: 'servings' }, preparationMinutes: 60, cost: 2 },
};
const COMMENTS = [
  '¡La probé y salió riquísima!',
  'Le agregué nuez moscada.',
  'Mi abuela la hacía igual.',
];
const EMPTY_BODY = { ingredients: [], steps: [], facts: {} };

const app = initializeApp({ projectId: 'demo-banquete' });
const auth = getAuth(app);
const firestore = getFirestore(app);

async function seedCook({ uid, email, username, displayName }) {
  await auth.createUser({ uid, email, password: TEST_PASSWORD, displayName });
  await firestore.doc(`usernames/${username}`).set({ cookId: uid });
  await firestore.doc(`cooks/${uid}`).set({
    username,
    displayName,
    role: 'cook',
    searchPrefixes: searchPrefixes([username, displayName]),
  });
}

async function seedRecipes() {
  const batch = firestore.batch();
  DISHES.forEach(([kind, title, note], index) => {
    const cook = COOKS[index % COOKS.length];
    batch.set(firestore.doc(`recipes/recipe-${index + 1}`), {
      kind,
      title,
      searchPrefixes: searchPrefixes([title, cook.username, cook.displayName]),
      note,
      ...(index === 0 ? TARTA_DE_ACELGA : EMPTY_BODY),
      photoUrls: [],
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
      recipeTitle: DISHES[index][1],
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
