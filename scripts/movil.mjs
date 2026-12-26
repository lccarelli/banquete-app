import { openOnAndroid } from './devices/android.mjs';
import { ensureFirebaseEmulators } from './devices/firebase-emulators.mjs';
import { openOnIos } from './devices/ios.mjs';
import { ANDROID_HOME, run } from './devices/processes.mjs';

const openers = { ios: openOnIos, android: openOnAndroid };
const requested = Object.keys(openers).find((platform) => platform === process.argv[2]);
if (process.argv[2] && !requested) {
  console.error('Uso: npm run movil [-- ios | android]');
  process.exit(1);
}
const platforms = requested ? [requested] : Object.keys(openers);
const environment = { ...process.env, ANDROID_HOME };

await ensureFirebaseEmulators();
run('npx', ['ng', 'build', '--configuration', 'development']);
for (const platform of platforms) {
  run('npx', ['cap', 'sync', platform], { env: environment });
}
const results = await Promise.allSettled(
  platforms.map((platform) => openers[platform](environment)),
);
results.forEach((result, index) => {
  const status = result.status === 'fulfilled' ? 'abierta' : `falló: ${result.reason.message}`;
  console.log(`${platforms[index]}: ${status}`);
});
process.exit(results.every((result) => result.status === 'fulfilled') ? 0 : 1);
