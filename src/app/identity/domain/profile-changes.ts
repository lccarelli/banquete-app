import { InvalidProfile } from './invalid-profile';

export interface ProfileChanges {
  readonly displayName: string;
  readonly bio: string;
  readonly avatar: Blob | null;
}

export const DISPLAY_NAME_MAX_LENGTH = 60;
export const BIO_MAX_LENGTH = 160;
const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export function toProfileChanges(raw: ProfileChanges): ProfileChanges {
  const displayName = raw.displayName.trim();
  const bio = raw.bio.trim();
  if (displayName.length === 0) {
    throw new InvalidProfile('Contanos cómo te llamás');
  }
  if (displayName.length > DISPLAY_NAME_MAX_LENGTH) {
    throw new InvalidProfile(`El nombre lleva hasta ${DISPLAY_NAME_MAX_LENGTH} caracteres`);
  }
  if (bio.length > BIO_MAX_LENGTH) {
    throw new InvalidProfile(`"Sobre mí" lleva hasta ${BIO_MAX_LENGTH} caracteres`);
  }
  if (raw.avatar && !AVATAR_TYPES.includes(raw.avatar.type)) {
    throw new InvalidProfile('La foto va en JPG, PNG, WEBP o GIF');
  }
  if (raw.avatar && raw.avatar.size > AVATAR_MAX_BYTES) {
    throw new InvalidProfile('La foto pesa hasta 2 MB');
  }
  return { displayName, bio, avatar: raw.avatar };
}
