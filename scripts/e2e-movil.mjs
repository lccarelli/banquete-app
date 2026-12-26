import { androidDeviceId, reachFirebaseEmulators } from './devices/android.mjs';
import { resetFirebaseData } from './devices/firebase-emulators.mjs';
import { iosDeviceId } from './devices/ios.mjs';
import { ANDROID_HOME, read, run, runAsync } from './devices/processes.mjs';

const PLATFORMS = ['ios', 'android'];
const requested = PLATFORMS.find((platform) => platform === process.argv[2]);
if (process.argv[2] && !requested) {
  console.error('Uso: npm run e2e:movil [-- ios | android]');
  process.exit(1);
}
const platforms = requested ? [requested] : PLATFORMS;
const deviceIds = {
  ios: () =>
    read('xcrun', ['simctl', 'list', 'devices', 'booted']).includes(iosDeviceId())
      ? iosDeviceId()
      : null,
  android: () => {
    const id = androidDeviceId();
    if (id) {
      reachFirebaseEmulators(id);
    }
    return id;
  },
};

run('node', ['scripts/movil.mjs', ...(requested ? [requested] : [])], {
  env: { ...process.env, ANDROID_HOME },
});

const failures = [];
for (const platform of platforms) {
  const id = deviceIds[platform]?.();
  if (!id) {
    failures.push(
      `${platform}: no hay dispositivo abierto, corré antes npm run movil -- ${platform}`,
    );
    continue;
  }
  await resetFirebaseData();
  const output = `e2e/${platform}`;
  try {
    await runAsync(
      'maestro',
      [
        'test',
        '--udid',
        id,
        '.maestro',
        '--format',
        'junit',
        '--output',
        `${output}/reporte.xml`,
        '--test-output-dir',
        output,
      ],
      { env: { ...process.env, ANDROID_HOME } },
    );
    console.log(`${platform}: flujos en verde, capturas en ${output}`);
  } catch (error) {
    failures.push(`${platform}: ${error.message}`);
  }
}
failures.forEach((failure) => console.error(failure));
process.exit(failures.length === 0 ? 0 : 1);
