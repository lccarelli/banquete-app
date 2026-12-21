import { TestBed } from '@angular/core/testing';
import { CookDirectory } from '../domain/cook-directory';
import { CookNotFound } from '../domain/cook-not-found';
import { LAURA } from '../testing/fake-authentication-gateway';
import { InMemoryCookDirectory } from '../testing/in-memory-cook-directory';
import { GetCookProfile } from './get-cook-profile.use-case';

describe('GetCookProfile', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: CookDirectory, useValue: new InMemoryCookDirectory([LAURA]) }],
    });
  });

  it('finds a cook by username, whatever the case', async () => {
    const profile = await TestBed.inject(GetCookProfile).execute({ username: ' Laura ' });

    expect(profile.displayName).toBe('Laura Carelli');
  });

  it('tells when nobody has that username', async () => {
    await expect(TestBed.inject(GetCookProfile).execute({ username: 'nadie' })).rejects.toThrow(
      CookNotFound,
    );
  });
});
