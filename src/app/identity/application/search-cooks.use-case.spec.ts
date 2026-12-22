import { TestBed } from '@angular/core/testing';
import { CookId, PublicProfile } from '../domain/cook';
import { CookSearch } from '../domain/cook-search';
import { Username } from '../domain/username';
import { LAURA } from '../testing/fake-authentication-gateway';
import { SearchCooks } from './search-cooks.use-case';

const ANA: PublicProfile = {
  id: 'cook-ana' as CookId,
  username: 'ana.cocina' as Username,
  displayName: 'Ana',
};

describe('SearchCooks', () => {
  const asked: (readonly string[])[] = [];

  beforeEach(() => {
    asked.length = 0;
    TestBed.configureTestingModule({
      providers: [
        {
          provide: CookSearch,
          useValue: {
            byName: async (words: readonly string[]) => {
              asked.push(words);
              return [ANA, LAURA];
            },
          },
        },
      ],
    });
  });

  it('finds people by the normalized words of the text', async () => {
    expect(await TestBed.inject(SearchCooks).execute('A')).toEqual([ANA, LAURA]);
    expect(asked).toEqual([['a']]);
  });

  it('does not search with blank text', async () => {
    expect(await TestBed.inject(SearchCooks).execute('  ')).toEqual([]);
    expect(asked).toEqual([]);
  });
});
