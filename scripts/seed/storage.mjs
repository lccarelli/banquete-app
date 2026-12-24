import { randomUUID } from 'node:crypto';

export function storageUploader(bucket, folder) {
  return async (path, file) => {
    const token = randomUUID();
    await bucket.upload(new URL(file, folder).pathname, {
      destination: path,
      metadata: { contentType: 'image/jpeg', metadata: { firebaseStorageDownloadTokens: token } },
    });
    const host = process.env.FIREBASE_STORAGE_EMULATOR_HOST;
    return `http://${host}/v0/b/${bucket.name}/o/${encodeURIComponent(path)}?alt=media&token=${token}`;
  };
}

export async function recipePhotoFields(upload, cookId, recipeId, { photos = [], steps = [] }) {
  const folder = `cooks/${cookId}/recipes/${recipeId}`;
  const photoUrls = await Promise.all(
    photos.map((file, index) => upload(`${folder}/photo-seed-${index + 1}`, file)),
  );
  const stepPhotos = await Promise.all(
    steps.flatMap((step, index) =>
      (step.photos ?? []).map(async (file, n) => ({
        step: index + 1,
        url: await upload(`${folder}/step-${index + 1}-seed-${n + 1}`, file),
      })),
    ),
  );
  return {
    photoUrls,
    steps: steps.map(({ title, text }) => (title ? { title, text } : { text })),
    stepPhotoUrls: stepPhotos.map(({ url }) => url),
    stepPhotoSteps: stepPhotos.map(({ step }) => step),
  };
}
