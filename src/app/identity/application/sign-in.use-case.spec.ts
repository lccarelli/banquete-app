import { TestBed } from '@angular/core/testing';
import { InvalidCredentials } from '../domain/invalid-credentials';
import { aSession } from '../testing/a-session';
import { InMemorySessionStore } from '../testing/in-memory-session-store';
import { CurrentSession } from './current-session';
import { AuthenticationGateway } from './ports/authentication-gateway';
import { SessionStore } from './ports/session-store';
import { SignIn } from './sign-in.use-case';

describe('SignIn', () => {
  const store = new InMemorySessionStore();
  const signInWith = vi.fn<AuthenticationGateway['signIn']>();

  beforeEach(() => {
    store.stored = null;
    signInWith.mockReset();
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthenticationGateway, useValue: { signIn: signInWith } },
        { provide: SessionStore, useValue: store },
      ],
    });
  });

  it('starts and stores the session of the cook', async () => {
    signInWith.mockResolvedValue(aSession());

    await TestBed.inject(SignIn).execute({ identifier: ' laura ', password: 'clave123' });

    expect(signInWith).toHaveBeenCalledWith('laura', 'clave123');
    expect(TestBed.inject(CurrentSession).value()).toEqual(aSession());
    expect(store.stored).toEqual(aSession());
  });

  it('keeps the cook signed out when the credentials do not match', async () => {
    signInWith.mockRejectedValue(new InvalidCredentials());

    await expect(
      TestBed.inject(SignIn).execute({ identifier: 'laura', password: 'mala' }),
    ).rejects.toThrow(InvalidCredentials);
    expect(TestBed.inject(CurrentSession).isActive()).toBe(false);
    expect(store.stored).toBeNull();
  });
});
