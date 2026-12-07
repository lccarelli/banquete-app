import { TestBed } from '@angular/core/testing';
import { InvalidUsername } from '../domain/invalid-username';
import { FakeAuthenticationGateway } from '../testing/fake-authentication-gateway';
import { CurrentSession } from './current-session';
import { AuthenticationGateway } from './ports/authentication-gateway';
import { SignUp } from './sign-up.use-case';

describe('SignUp', () => {
  let gateway: FakeAuthenticationGateway;

  beforeEach(() => {
    gateway = new FakeAuthenticationGateway();
    TestBed.configureTestingModule({
      providers: [{ provide: AuthenticationGateway, useValue: gateway }],
    });
  });

  it('creates the cook with a normalized username and starts the session', async () => {
    await TestBed.inject(SignUp).execute({
      email: 'ana@banquete.test',
      password: 'clave123',
      username: ' Ana.Cocina ',
      displayName: ' Ana ',
    });

    const cook = TestBed.inject(CurrentSession).cook();
    expect(cook?.username).toBe('ana.cocina');
    expect(cook?.displayName).toBe('Ana');
  });

  it('rejects an invalid username before creating the account', async () => {
    const command = { email: 'ana@banquete.test', password: 'clave123', displayName: 'Ana' };

    await expect(TestBed.inject(SignUp).execute({ ...command, username: 'a b' })).rejects.toThrow(
      InvalidUsername,
    );
    expect(gateway.accounts.size).toBe(0);
  });
});
