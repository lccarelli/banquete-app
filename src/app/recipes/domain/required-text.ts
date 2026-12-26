import { InvalidRecipe } from './invalid-recipe';

export function requiredText(raw: string, maxLength: number, fieldName: string): string {
  const text = raw.trim();
  if (text.length === 0) {
    throw new InvalidRecipe(`Falta ${fieldName}`);
  }
  if (text.length > maxLength) {
    const subject = fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
    throw new InvalidRecipe(`${subject} lleva hasta ${maxLength} caracteres`);
  }
  return text;
}

export function optionalText(raw: string, maxLength: number, fieldName: string): string {
  return raw.trim() === '' ? '' : requiredText(raw, maxLength, fieldName);
}
