import { PreparationStep } from '../domain/preparation-step';

export interface StepDocument {
  readonly title?: string;
  readonly text: string;
}

export interface StepPhotoFields {
  readonly stepPhotoUrls?: readonly string[];
  readonly stepPhotoSteps?: readonly number[];
}

const toStepDocument = ({ title, text }: StepDocument): StepDocument =>
  title ? { title, text } : { text };

export const toStepDocuments = (steps: readonly PreparationStep[]): StepDocument[] =>
  steps.map(toStepDocument);

export function toStepPhotoFields(urls: readonly (readonly string[])[]): StepPhotoFields {
  const photos = urls.flatMap((stepUrls, index) =>
    stepUrls.map((url) => ({ url, step: index + 1 })),
  );
  return {
    stepPhotoUrls: photos.map(({ url }) => url),
    stepPhotoSteps: photos.map(({ step }) => step),
  };
}

export function withStepPhotos(
  steps: readonly StepDocument[],
  { stepPhotoUrls = [], stepPhotoSteps = [] }: StepPhotoFields,
): PreparationStep[] {
  return steps.map((step, index) => {
    const photoUrls = stepPhotoUrls.filter((_, n) => stepPhotoSteps[n] === index + 1);
    return photoUrls.length ? { ...toStepDocument(step), photoUrls } : toStepDocument(step);
  });
}
