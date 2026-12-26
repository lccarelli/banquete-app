import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { expect } from 'vitest';

interface RulesMatchers<R = unknown> {
  toBeAllowed(): Promise<R>;
  toBeDenied(): Promise<R>;
}

declare module 'vitest' {
  interface Matchers<T = any> extends RulesMatchers<T> {}
}

const verdict = async (check: Promise<unknown>, expected: string) => {
  try {
    await check;
    return { pass: true, message: () => `expected the rules not to ${expected} it` };
  } catch (error) {
    return { pass: false, message: () => `expected the rules to ${expected} it: ${String(error)}` };
  }
};

expect.extend({
  toBeAllowed: (operation: Promise<unknown>) => verdict(assertSucceeds(operation), 'allow'),
  toBeDenied: (operation: Promise<unknown>) => verdict(assertFails(operation), 'deny'),
});
