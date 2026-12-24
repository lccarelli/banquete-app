import { openOnAndroid } from './devices/android.mjs';
import { ensureFirebaseEmulators } from './devices/firebase-emulators.mjs';
import { openOnIos } from './devices/ios.mjs';
import { ANDROID_HOME, run } from './devices/processes.mjs';

const requested = process.argv[2];
const platforms = requested ? [requested] : ['ios', 'android'];
const environment = { ...process.env, ANDROID_HOME };
const openers = { ios: openOnIos, android: openOnAndroid };

if (!platforms.every((platform) => platform in openers)) {
  console.error('Uso: npm run movil [-- ios | android]');
  process.exit(1);
}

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
