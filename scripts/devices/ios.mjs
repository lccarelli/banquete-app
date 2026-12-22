import { read, run, runAsync } from './processes.mjs';

const DEVICE_NAME = process.env.BANQUETE_IOS_DEVICE ?? 'iPhone 17 Pro';

export function iosDeviceId() {
  const devices = JSON.parse(read('xcrun', ['simctl', 'list', 'devices', 'available', '--json']));
  const device = Object.values(devices.devices)
    .flat()
    .find((candidate) => candidate.name === DEVICE_NAME);
  if (!device) {
    throw new Error(`No hay un simulador "${DEVICE_NAME}". Elegí otro con BANQUETE_IOS_DEVICE.`);
  }
  return device.udid;
}

export async function openOnIos(environment) {
  const id = iosDeviceId();
  read('xcrun', ['simctl', 'boot', id]);
  run('open', ['-a', 'Simulator']);
  run('xcrun', ['simctl', 'bootstatus', id, '-b']);
  await runAsync('npx', ['cap', 'run', 'ios', '--target', id, '--no-sync'], { env: environment });
  return id;
}
