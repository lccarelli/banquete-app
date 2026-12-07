import { InvalidUsername } from './invalid-username';

export type Username = string & { readonly brand: 'Username' };

const USERNAME_PATTERN = /^[a-z0-9_.]{3,30}$/;

export function toUsername(raw: string): Username {
  const normalized = raw.trim().toLowerCase();
  if (!USERNAME_PATTERN.test(normalized)) {
    throw new InvalidUsername();
  }
  return normalized as Username;
}
