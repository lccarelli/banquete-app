import { ANDROID_HOME, read, runAsync, startInBackground, waitUntil } from './processes.mjs';

export const AVD_NAME = process.env.BANQUETE_AVD ?? 'banquete';
const ADB = `${ANDROID_HOME}/platform-tools/adb`;
const FIREBASE_EMULATOR_PORTS = [9099, 8080, 9199, 5001];

export function androidDeviceId() {
  return read(ADB, ['devices'])
    .split('\n')
    .map((line) => line.split('\t'))
    .find(([id, state]) => id.startsWith('emulator-') && state === 'device')?.[0];
}

export function reachFirebaseEmulators(id) {
  for (const port of FIREBASE_EMULATOR_PORTS) {
    read(ADB, ['-s', id, 'reverse', `tcp:${port}`, `tcp:${port}`]);
  }
}

export async function openOnAndroid(environment) {
  if (!androidDeviceId()) {
    const emulator = `${ANDROID_HOME}/emulator/emulator`;
    startInBackground(
      emulator,
      ['-avd', AVD_NAME, '-no-snapshot-save', '-no-boot-anim'],
      'android',
    );
  }
  await waitUntil(() => Boolean(androidDeviceId()), 'El emulador de Android');
  const id = androidDeviceId();
  await waitUntil(
    () => read(ADB, ['-s', id, 'shell', 'getprop', 'sys.boot_completed']) === '1',
    'El arranque de Android',
  );
  reachFirebaseEmulators(id);
  await runAsync('npx', ['cap', 'run', 'android', '--target', id, '--no-sync'], {
    env: environment,
  });
  return id;
}
