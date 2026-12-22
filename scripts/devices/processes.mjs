import { spawn, spawnSync } from 'node:child_process';
import { openSync } from 'node:fs';
import { createConnection } from 'node:net';

export const ANDROID_HOME = process.env.ANDROID_HOME ?? `${process.env.HOME}/Library/Android/sdk`;
export const LOGS_FOLDER = 'e2e/logs';

export function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')} terminó con ${result.status}`);
  }
}

export function read(command, args) {
  return spawnSync(command, args, { encoding: 'utf8' }).stdout?.trim() ?? '';
}

export function runAsync(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: 'inherit', ...options });
    child.on('exit', (code) =>
      code === 0
        ? resolve()
        : reject(new Error(`${command} ${args.join(' ')} terminó con ${code}`)),
    );
  });
}

export function startInBackground(command, args, logName, options = {}) {
  run('mkdir', ['-p', LOGS_FOLDER]);
  const log = openSync(`${LOGS_FOLDER}/${logName}.log`, 'a');
  spawn(command, args, { detached: true, stdio: ['ignore', log, log], ...options }).unref();
}

export function isListening(port) {
  return new Promise((resolve) => {
    const socket = createConnection({ port, host: '127.0.0.1' });
    socket.once('connect', () => socket.end(() => resolve(true)));
    socket.once('error', () => resolve(false));
  });
}

export async function waitUntil(check, what, seconds = 180) {
  for (let elapsed = 0; elapsed < seconds; elapsed += 2) {
    if (await check()) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  throw new Error(`${what} no estuvo listo en ${seconds} segundos`);
}
