import { RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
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
const stepPhoto = (step: number, n: number, cookId = 'ana', recipeId = 'budin') => ({
  step,
  url: `${BUCKET}/cooks%2F${cookId}%2Frecipes%2F${recipeId}%2Fstep-${step}-${n}?alt=media&token=abc`,
});
const anasRecipe = () =>
  doc(environment.authenticatedContext('ana').firestore(), 'recipes', 'budin');
const asFields = (photos: { step: unknown; url: unknown }[]) => ({
  stepPhotoSteps: photos.map(({ step }) => step),
  stepPhotoUrls: photos.map(({ url }) => url),
});
const publishWithStepPhotos = (photos: { step: unknown; url: unknown }[], cover: string[] = []) =>
  setDoc(anasRecipe(), aRecipeDocument({ ...asFields(photos), photoUrls: cover }));

describe('step photo links', () => {
  it('lets a cook link up to 20 of their own photos to the steps, besides 5 cover photos', async () => {
    const photos = Array.from({ length: 20 }, (_, n) => stepPhoto((n % 4) + 1, n));
    const cover = [1, 2, 3, 4, 5].map((n) => stepPhoto(n, n).url.replace('step-', 'photo-'));

    await expect(publishWithStepPhotos(photos, cover)).toBeAllowed();
  });

  it('rejects a twenty-first photo', async () => {
    const photos = Array.from({ length: 21 }, (_, n) => stepPhoto(1, n));

    await expect(publishWithStepPhotos(photos)).toBeDenied();
  });

  it('rejects photos of another cook, another recipe or outside the storage', async () => {
    await expect(publishWithStepPhotos([stepPhoto(1, 1, 'juan')])).toBeDenied();
    await expect(publishWithStepPhotos([stepPhoto(1, 1, 'ana', 'flan')])).toBeDenied();
    await expect(
      publishWithStepPhotos([{ step: 1, url: 'https://example.com/a.jpg' }]),
    ).toBeDenied();
  });

  it('rejects a photo without a valid step', async () => {
    await expect(publishWithStepPhotos([{ ...stepPhoto(1, 1), step: 0 }])).toBeDenied();
    await expect(publishWithStepPhotos([{ ...stepPhoto(1, 1), step: '1' }])).toBeDenied();
    await expect(
      setDoc(
        anasRecipe(),
        aRecipeDocument({ stepPhotoUrls: [stepPhoto(1, 1).url], stepPhotoSteps: [] }),
      ),
    ).toBeDenied();
  });

  it('checks the step photos when the recipe is edited', async () => {
    await expect(publishWithStepPhotos([])).toBeAllowed();
    const edit = (photos: { step: unknown; url: unknown }[]) =>
      updateDoc(anasRecipe(), { ...asFields(photos), editedAt: serverTimestamp() });

    await expect(edit([stepPhoto(2, 1)])).toBeAllowed();
    await expect(edit([stepPhoto(1, 1, 'juan')])).toBeDenied();
  });
});
