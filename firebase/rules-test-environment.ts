import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { RulesTestEnvironment, initializeTestEnvironment } from '@firebase/rules-unit-testing';

const rulesFile = (name: string) => readFileSync(resolve(import.meta.dirname, name), 'utf8');

export function startRulesTestEnvironment(): Promise<RulesTestEnvironment> {
  return initializeTestEnvironment({
    projectId: 'demo-banquete',
    firestore: { rules: rulesFile('firestore.rules') },
    storage: { rules: rulesFile('storage.rules') },
  });
}
