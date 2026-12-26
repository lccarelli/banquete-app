import { TestBed } from '@angular/core/testing';
import { FakeAuthenticationGateway } from '../testing/fake-authentication-gateway';
import { AuthenticationGateway } from './ports/authentication-gateway';
import { RequestPasswordReset } from './request-password-reset.use-case';

describe('RequestPasswordReset', () => {
  it('asks to send the reset link to the trimmed email', async () => {
    const gateway = new FakeAuthenticationGateway();
    TestBed.configureTestingModule({
      providers: [{ provide: AuthenticationGateway, useValue: gateway }],
    });

    await TestBed.inject(RequestPasswordReset).execute(' laura@banquete.test ');

    expect(gateway.passwordResets).toEqual(['laura@banquete.test']);
  });
});
