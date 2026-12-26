import { RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Fields, seedAna } from './recipe-fixtures';
import { startRulesTestEnvironment } from './rules-test-environment';

let environment: RulesTestEnvironment;

beforeAll(async () => {
  environment = await startRulesTestEnvironment();
});

beforeEach(async () => {
  await seedAna(environment);
});

afterAll(async () => {
  await environment.cleanup();
});

const BUCKET = 'http://localhost:9199/v0/b/demo-banquete.appspot.com/o';
const avatarOf = (cookId: string) => `${BUCKET}/cooks%2F${cookId}%2Favatar?alt=media&token=abc`;

const editAs = (cookId: string, changes: Fields) =>
  updateDoc(doc(environment.authenticatedContext(cookId).firestore(), 'cooks', 'ana'), changes);

const uploadAvatar = (cookId: string, bytes: number, contentType = 'image/jpeg') =>
  environment
    .authenticatedContext(cookId)
    .storage()
    .ref('cooks/ana/avatar')
    .put(new Uint8Array(bytes), { contentType });

describe('editing a profile', () => {
  it('lets a cook change their name, bio and photo', async () => {
    await expect(
      editAs('ana', { displayName: 'Ana María', bio: 'Pastelera', avatarUrl: avatarOf('ana') }),
    ).toBeAllowed();
  });

  it('lets a cook update their search index, bounded in size', async () => {
    await expect(editAs('ana', { searchPrefixes: ['a', 'an', 'ana'] })).toBeAllowed();
    await expect(editAs('ana', { searchPrefixes: 'ana' })).toBeDenied();
    await expect(
      editAs('ana', { searchPrefixes: Array.from({ length: 201 }, (_, n) => `p${n}`) }),
    ).toBeDenied();
  });

  it('rejects editing the profile of another cook', async () => {
    await expect(editAs('juan', { displayName: 'Juan' })).toBeDenied();
  });

  it('rejects changing the username or the role', async () => {
    await expect(editAs('ana', { username: 'otra' })).toBeDenied();
    await expect(editAs('ana', { role: 'admin' })).toBeDenied();
  });

  it('rejects an empty or long name and a long bio', async () => {
    await expect(editAs('ana', { displayName: '  ' })).toBeDenied();
    await expect(editAs('ana', { displayName: 'a'.repeat(61) })).toBeDenied();
    await expect(editAs('ana', { bio: 'a'.repeat(161) })).toBeDenied();
  });

  it('lets a cook use a photo uploaded to the Banquete Cloudinary', async () => {
    const avatarUrl =
      'https://res.cloudinary.com/nksurxz0/image/upload/v1766700000/banquete/ana.jpg';
    await expect(editAs('ana', { avatarUrl })).toBeAllowed();
  });

  it('rejects a photo that is not their own avatar', async () => {
    await expect(editAs('ana', { avatarUrl: avatarOf('juan') })).toBeDenied();
    await expect(editAs('ana', { avatarUrl: 'https://example.com/ana.jpg' })).toBeDenied();
  });
});

describe('uploading an avatar', () => {
  it('lets a cook upload and replace their own photo', async () => {
    await expect(uploadAvatar('ana', 1024)).toBeAllowed();
    await expect(uploadAvatar('ana', 2048)).toBeAllowed();
  });

  it('rejects photos of another cook, over 2 MB or that are not images', async () => {
    await expect(uploadAvatar('juan', 1024)).toBeDenied();
    await expect(uploadAvatar('ana', 2 * 1024 * 1024 + 1)).toBeDenied();
    await expect(uploadAvatar('ana', 1024, 'application/pdf')).toBeDenied();
  });
});
