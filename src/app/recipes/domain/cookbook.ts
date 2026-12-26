import { InvalidCookbook } from './invalid-cookbook';

export type CookbookId = string & { readonly brand: 'CookbookId' };

export const COOKBOOK_NAME_MAX_LENGTH = 60;
export const COOKBOOK_ABOUT_MAX_LENGTH = 200;

export interface CookbookDraft {
  readonly name: string;
  readonly about: string;
}

export interface Cookbook extends CookbookDraft {
  readonly id: CookbookId;
  readonly ownerId: string;
  readonly recipeCount: number;
  readonly coverUrls: readonly string[];
}

export function toCookbookDraft(name: string, about: string): CookbookDraft {
  const draft = { name: name.trim(), about: about.trim() };
  if (draft.name === '') {
    throw new InvalidCookbook('Ponele un nombre al recetario');
  }
  if (draft.name.length > COOKBOOK_NAME_MAX_LENGTH) {
    throw new InvalidCookbook(`El nombre puede tener hasta ${COOKBOOK_NAME_MAX_LENGTH} letras`);
  }
  if (draft.about.length > COOKBOOK_ABOUT_MAX_LENGTH) {
    throw new InvalidCookbook(`Para qué es puede tener hasta ${COOKBOOK_ABOUT_MAX_LENGTH} letras`);
  }
  return draft;
}
