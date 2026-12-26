import { TestBed } from '@angular/core/testing';
import { FakeBiometrics, InMemoryLockPreference } from '../testing/fake-biometrics';
import { LAURA } from '../testing/fake-authentication-gateway';
import { AppLock } from './app-lock';
import { CurrentSession } from './current-session';
import { Biometrics } from './ports/biometrics';
import { LockPreference } from './ports/lock-preference';

const MINUTE = 60_000;

describe('AppLock', () => {
  let biometrics: FakeBiometrics;
  let preference: InMemoryLockPreference;
  let lock: AppLock;

  beforeEach(() => {
    biometrics = new FakeBiometrics();
    preference = new InMemoryLockPreference();
    TestBed.configureTestingModule({
      providers: [
        { provide: Biometrics, useValue: biometrics },
        { provide: LockPreference, useValue: preference },
      ],
    });
    TestBed.inject(CurrentSession).start(LAURA);
    lock = TestBed.inject(AppLock);
  });

  it('offers the lock once to a signed-in cook whose phone has biometrics', async () => {
    await lock.start();
    expect(lock.offered()).toBe(true);

    lock.turnOff();
    expect(lock.offered()).toBe(false);
  });

  it('does not offer the lock without biometrics', async () => {
    biometrics.kind = null;
    await lock.start();

    expect(lock.offered()).toBe(false);
  });

  it('turns on only after the cook verifies', async () => {
    await lock.start();
    biometrics.answer = false;
    expect(await lock.turnOn()).toBe(false);
    expect(lock.enabled()).toBe(false);

    biometrics.answer = true;
    expect(await lock.turnOn()).toBe(true);
    expect(preference.choiceOf(LAURA.id)).toBe('on');
  });

  it('locks on opening when it is on, and unlocks after verifying', async () => {
    preference.choose(LAURA.id, 'on');
    await lock.start();
    expect(lock.locked()).toBe(true);

    biometrics.answer = false;
    await lock.unlock();
    expect(lock.locked()).toBe(true);

    biometrics.answer = true;
    await lock.unlock();
    expect(lock.locked()).toBe(false);
  });

  it('locks again only after five minutes away', async () => {
    preference.choose(LAURA.id, 'on');
    await lock.start();
    await lock.unlock();

    lock.leftApp(0);
    lock.cameBack(4 * MINUTE);
    expect(lock.locked()).toBe(false);

    lock.leftApp(10 * MINUTE);
    lock.cameBack(15 * MINUTE);
    expect(lock.locked()).toBe(true);
  });

  it('never locks when it is off', async () => {
    preference.choose(LAURA.id, 'off');
    await lock.start();
    lock.leftApp(0);
    lock.cameBack(60 * MINUTE);

    expect(lock.locked()).toBe(false);
  });
});
