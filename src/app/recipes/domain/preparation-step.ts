import { InvalidRecipe } from './invalid-recipe';
import { requiredText } from './required-text';
import { toStepPhotos } from './step-photos';

export interface PreparationStep {
  readonly title?: string;
  readonly text: string;
  readonly photoUrls?: readonly string[];
  readonly newPhotos?: readonly Blob[];
}

const TITLE_MAX_LENGTH = 80;
const TEXT_MAX_LENGTH = 2000;

function stepTitle(raw: PreparationStep, position: number): string | undefined {
  const title = raw.title?.trim();
  if (title && title.length > TITLE_MAX_LENGTH) {
    throw new InvalidRecipe(
      `El título del paso ${position} lleva hasta ${TITLE_MAX_LENGTH} caracteres`,
    );
  }
  return title || undefined;
}

export function toPreparationStep(raw: PreparationStep, position: number): PreparationStep {
  const text = requiredText(raw.text, TEXT_MAX_LENGTH, `la descripción del paso ${position}`);
  const title = stepTitle(raw, position);
  return { ...(title ? { title } : {}), text, ...toStepPhotos(raw, position) };
}
