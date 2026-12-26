import { RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc } from 'firebase/firestore';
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

const BUCKET = 'http://localhost:9199/v0/b/demo-banquete.appspot.com/o';
const CLOUDINARY = 'https://res.cloudinary.com/nksurxz0/image/upload';
const photoUrl = (cookId: string, recipeId: string, name = 'photo-1') =>
  `${BUCKET}/cooks%2F${cookId}%2Frecipes%2F${recipeId}%2F${name}?alt=media&token=abc`;

const publishWithPhotos = (photoUrls: string[]) =>
  setDoc(
    doc(environment.authenticatedContext('ana').firestore(), 'recipes', 'budin'),
    aRecipeDocument({ photoUrls }),
  );

let uploadCount = 0;
let photoPath = '';

beforeEach(() => {
  uploadCount += 1;
  photoPath = `cooks/ana/recipes/budin/photo-${uploadCount}`;
});

const upload = (cookId: string, bytes: number, contentType = 'image/jpeg') =>
  environment
    .authenticatedContext(cookId)
    .storage()
    .ref(photoPath)
    .put(new Uint8Array(bytes), { contentType });

describe('recipe photo links', () => {
  it('lets a cook link up to 5 of their own photos for that recipe', async () => {
    const photos = [1, 2, 3, 4, 5].map((n) => photoUrl('ana', 'budin', `photo-${n}`));

    await expect(publishWithPhotos(photos)).toBeAllowed();
  });

  it('rejects a sixth photo', async () => {
    const photos = [1, 2, 3, 4, 5, 6].map((n) => photoUrl('ana', 'budin', `photo-${n}`));

    await expect(publishWithPhotos(photos)).toBeDenied();
  });

  it('rejects photos of another cook or another recipe', async () => {
    await expect(publishWithPhotos([photoUrl('juan', 'budin')])).toBeDenied();
    await expect(
      publishWithPhotos([photoUrl('ana', 'budin'), photoUrl('ana', 'flan')]),
    ).toBeDenied();
  });

  it('lets a cook link photos uploaded to the Banquete Cloudinary', async () => {
    await expect(
      publishWithPhotos([`${CLOUDINARY}/v1766700000/banquete/abc123.jpg`]),
    ).toBeAllowed();
  });

  it('rejects links outside the photo storage', async () => {
    await expect(publishWithPhotos(['https://example.com/budin.jpg'])).toBeDenied();
    await expect(
      publishWithPhotos(['https://res.cloudinary.com/otra/image/upload/v1/budin.jpg']),
    ).toBeDenied();
    await expect(publishWithPhotos([`${CLOUDINARY}/budin.jpg?x=https://example.com`])).toBeDenied();
  });
});

describe('recipe photo uploads', () => {
  it('lets a cook upload an image of up to 2 MB into their own folder', async () => {
    await expect(upload('ana', 2 * 1024 * 1024)).toBeAllowed();
  });

  it('rejects uploads into the folder of another cook', async () => {
    await expect(upload('juan', 1024)).toBeDenied();
  });

  it('rejects files over 2 MB or that are not images', async () => {
    await expect(upload('ana', 2 * 1024 * 1024 + 1)).toBeDenied();
    await expect(upload('ana', 1024, 'application/pdf')).toBeDenied();
  });

  it('does not let a photo be replaced', async () => {
    await upload('ana', 1024);

    await expect(upload('ana', 1024)).toBeDenied();
  });

  it('shows photos only to signed-in cooks', async () => {
    await upload('ana', 1024);
    const photo = photoPath;

    await expect(
      environment.unauthenticatedContext().storage().ref(photo).getMetadata(),
    ).toBeDenied();
    await expect(
      environment.authenticatedContext('juan').storage().ref(photo).getMetadata(),
    ).toBeAllowed();
  });
});
