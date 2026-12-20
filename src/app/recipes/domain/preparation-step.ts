import { InvalidRecipe } from './invalid-recipe';
import { requiredText } from './required-text';

export interface PreparationStep {
  readonly title?: string;
  readonly text: string;
}

const TITLE_MAX_LENGTH = 80;
const TEXT_MAX_LENGTH = 2000;

export function toPreparationStep(raw: PreparationStep, position: number): PreparationStep {
  const text = requiredText(raw.text, TEXT_MAX_LENGTH, `la descripción del paso ${position}`);
  const title = raw.title?.trim();
  if (!title) {
    return { text };
  }
  if (title.length > TITLE_MAX_LENGTH) {
    throw new InvalidRecipe(
      `El título del paso ${position} lleva hasta ${TITLE_MAX_LENGTH} caracteres`,
    );
  }
  return { title, text };
}
