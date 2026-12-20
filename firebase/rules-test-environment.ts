import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { RulesTestEnvironment, initializeTestEnvironment } from '@firebase/rules-unit-testing';

export function startRulesTestEnvironment(): Promise<RulesTestEnvironment> {
  return initializeTestEnvironment({
    projectId: 'demo-banquete',
    firestore: { rules: readFileSync(resolve(import.meta.dirname, 'firestore.rules'), 'utf8') },
  });
}
