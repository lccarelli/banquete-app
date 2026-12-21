import { InvalidProfile } from './invalid-profile';
import { toProfileChanges } from './profile-changes';

const changes = { displayName: ' Laura ', bio: ' Cocino los domingos ', avatar: null };

describe('toProfileChanges', () => {
  it('trims the name and the bio', () => {
    expect(toProfileChanges(changes)).toEqual({
      displayName: 'Laura',
      bio: 'Cocino los domingos',
      avatar: null,
    });
  });

  it('requires a name of up to 60 characters', () => {
    expect(() => toProfileChanges({ ...changes, displayName: ' ' })).toThrow(InvalidProfile);
    expect(() => toProfileChanges({ ...changes, displayName: 'a'.repeat(61) })).toThrow('60');
  });

  it('allows a bio of up to 160 characters', () => {
    expect(toProfileChanges({ ...changes, bio: '' }).bio).toBe('');
    expect(() => toProfileChanges({ ...changes, bio: 'a'.repeat(161) })).toThrow('160');
  });

  it('accepts a photo of up to 2 MB in a known format', () => {
    const photo = (bytes: number, type = 'image/jpeg') =>
      new Blob([new Uint8Array(bytes)], { type });

    expect(toProfileChanges({ ...changes, avatar: photo(10) }).avatar).not.toBeNull();
    expect(() => toProfileChanges({ ...changes, avatar: photo(10, 'image/heic') })).toThrow('JPG');
    expect(() => toProfileChanges({ ...changes, avatar: photo(2 * 1024 * 1024 + 1) })).toThrow(
      '2 MB',
    );
  });
});
