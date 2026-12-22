import { isListening, run, startInBackground, waitUntil } from './processes.mjs';

const PORTS = [9099, 8080, 9199, 5001];

export async function ensureFirebaseEmulators() {
  if (await isListening(8080)) {
    console.log('Emuladores de Firebase ya levantados');
    return;
  }
  console.log('Levantando los emuladores de Firebase');
  run('npm', ['run', 'build:functions']);
  startInBackground(
    'npx',
    ['firebase', 'emulators:start', '--project', 'demo-banquete'],
    'firebase',
  );
  for (const port of PORTS) {
    await waitUntil(() => isListening(port), `El emulador del puerto ${port}`);
  }
  run('node', ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', 'scripts/seed-emulator.mjs']);
}

export async function resetFirebaseData() {
  const documents =
    'http://127.0.0.1:8080/emulator/v1/projects/demo-banquete/databases/(default)/documents';
  await fetch(documents, { method: 'DELETE' });
  run('node', ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', 'scripts/seed-emulator.mjs']);
}
