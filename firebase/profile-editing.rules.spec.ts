import { RulesTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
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
    await assertSucceeds(
      editAs('ana', { displayName: 'Ana María', bio: 'Pastelera', avatarUrl: avatarOf('ana') }),
    );
  });

  it('lets a cook update their search index, bounded in size', async () => {
    await assertSucceeds(editAs('ana', { searchPrefixes: ['a', 'an', 'ana'] }));
    await assertFails(editAs('ana', { searchPrefixes: 'ana' }));
    await assertFails(
      editAs('ana', { searchPrefixes: Array.from({ length: 201 }, (_, n) => `p${n}`) }),
    );
  });

  it('rejects editing the profile of another cook', async () => {
    await assertFails(editAs('juan', { displayName: 'Juan' }));
  });

  it('rejects changing the username or the role', async () => {
    await assertFails(editAs('ana', { username: 'otra' }));
    await assertFails(editAs('ana', { role: 'admin' }));
  });

  it('rejects an empty or long name and a long bio', async () => {
    await assertFails(editAs('ana', { displayName: '  ' }));
    await assertFails(editAs('ana', { displayName: 'a'.repeat(61) }));
    await assertFails(editAs('ana', { bio: 'a'.repeat(161) }));
  });

  it('lets a cook use a photo uploaded to the Banquete Cloudinary', async () => {
    const avatarUrl =
      'https://res.cloudinary.com/nksurxz0/image/upload/v1766700000/banquete/ana.jpg';
    await assertSucceeds(editAs('ana', { avatarUrl }));
  });

  it('rejects a photo that is not their own avatar', async () => {
    await assertFails(editAs('ana', { avatarUrl: avatarOf('juan') }));
    await assertFails(editAs('ana', { avatarUrl: 'https://example.com/ana.jpg' }));
  });
});

describe('uploading an avatar', () => {
  it('lets a cook upload and replace their own photo', async () => {
    await assertSucceeds(uploadAvatar('ana', 1024));
    await assertSucceeds(uploadAvatar('ana', 2048));
  });

  it('rejects photos of another cook, over 2 MB or that are not images', async () => {
    await assertFails(uploadAvatar('juan', 1024));
    await assertFails(uploadAvatar('ana', 2 * 1024 * 1024 + 1));
    await assertFails(uploadAvatar('ana', 1024, 'application/pdf'));
  });
});
