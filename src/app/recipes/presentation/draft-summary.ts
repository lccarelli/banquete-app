import { NewRecipe } from '../domain/new-recipe';
import { isBlankDraft } from './recipe-draft.mapping';

export interface DraftSummary {
  readonly title: string;
  readonly missing: string;
}

function missingPart(draft: NewRecipe): string {
  if (draft.kind !== 'recipe') {
    return draft.note.trim() ? 'Lista para revisar' : 'Falta el texto';
  }
  const absent = [
    draft.title.trim() ? null : 'el título',
    draft.ingredients.length ? null : 'los ingredientes',
    draft.steps.length ? null : 'los pasos',
  ].filter((part) => part !== null);
  if (absent.length === 0) {
    return 'Lista para revisar';
  }
  const last = absent.pop();
  return `Faltan ${absent.length ? `${absent.join(', ')} y ${last}` : last}`;
}

export function summarizeDraft(draft: NewRecipe): DraftSummary | null {
  if (isBlankDraft(draft)) {
    return null;
  }
  return { title: draft.title.trim() || 'Receta sin título', missing: missingPart(draft) };
}
