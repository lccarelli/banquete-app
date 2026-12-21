import { TestBed } from '@angular/core/testing';
import { CookDirectory } from '../domain/cook-directory';
import { InvalidProfile } from '../domain/invalid-profile';
import { LAURA } from '../testing/fake-authentication-gateway';
import { InMemoryCookDirectory } from '../testing/in-memory-cook-directory';
import { CurrentSession } from './current-session';
import { UpdateMyProfile } from './update-my-profile.use-case';

describe('UpdateMyProfile', () => {
  let directory: InMemoryCookDirectory;

  beforeEach(() => {
    directory = new InMemoryCookDirectory([LAURA]);
    TestBed.configureTestingModule({
      providers: [{ provide: CookDirectory, useValue: directory }],
    });
    TestBed.inject(CurrentSession).start({ ...LAURA, avatarUrl: 'https://fotos.test/vieja' });
  });

  it('saves the changes and refreshes the session', async () => {
    await TestBed.inject(UpdateMyProfile).execute({
      displayName: ' Lau ',
      bio: 'Hola',
      avatar: null,
    });

    expect(directory.updates.map((update) => update.changes.displayName)).toEqual(['Lau']);
    expect(TestBed.inject(CurrentSession).cook()).toMatchObject({
      displayName: 'Lau',
      bio: 'Hola',
      avatarUrl: 'https://fotos.test/vieja',
    });
  });

  it('saves nothing the domain rejects', async () => {
    await expect(
      TestBed.inject(UpdateMyProfile).execute({ displayName: '', bio: '', avatar: null }),
    ).rejects.toThrow(InvalidProfile);
    expect(directory.updates).toHaveLength(0);
  });
});
