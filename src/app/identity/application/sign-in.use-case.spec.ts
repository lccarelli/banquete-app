import { TestBed } from '@angular/core/testing';
import { InvalidCredentials } from '../domain/invalid-credentials';
import { FakeAuthenticationGateway, LAURA } from '../testing/fake-authentication-gateway';
import { CurrentSession } from './current-session';
import { AuthenticationGateway } from './ports/authentication-gateway';
import { SignIn } from './sign-in.use-case';

describe('SignIn', () => {
  let gateway: FakeAuthenticationGateway;

  beforeEach(() => {
    gateway = new FakeAuthenticationGateway();
    gateway.accounts.set('laura@banquete.test', { password: 'clave123', cook: LAURA });
    TestBed.configureTestingModule({
      providers: [{ provide: AuthenticationGateway, useValue: gateway }],
    });
  });

  it('starts the session of the cook', async () => {
    await TestBed.inject(SignIn).execute({
      emailOrUsername: ' laura@banquete.test ',
      password: 'clave123',
    });

    expect(TestBed.inject(CurrentSession).cook()).toEqual(LAURA);
  });

  it('also starts the session with the username', async () => {
    await TestBed.inject(SignIn).execute({ emailOrUsername: 'laura', password: 'clave123' });

    expect(TestBed.inject(CurrentSession).cook()).toEqual(LAURA);
  });

  it('keeps the cook signed out when the credentials do not match', async () => {
    await expect(
      TestBed.inject(SignIn).execute({ emailOrUsername: 'laura@banquete.test', password: 'mala' }),
    ).rejects.toThrow(InvalidCredentials);
    expect(TestBed.inject(CurrentSession).isActive()).toBe(false);
  });
});
