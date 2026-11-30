'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const NEW_BRIDGE = 'wss://relay.zhongqinoa01.com/bridge';
const OLD_HOST = 'codex-relay-upload.zeabur.app';

function migrateRelayUrl(value) {
  if (!value || !value.trim()) return NEW_BRIDGE;
  const url = new URL(value);
  if (url.protocol !== 'wss:') throw new Error('A secure wss:// bridge URL is required.');
  if (url.username || url.password) throw new Error('Credentials must remain in the existing token setting.');
  if (url.hostname === OLD_HOST && (!url.port || url.port === '443')) {
    url.hostname = 'relay.zhongqinoa01.com';
    url.port = '';
    return url.toString();
  }
  return value;
}

function bridgeEnvironment(existing) {
  return { ...existing, CODEX_REMOTE_RELAY_URL: migrateRelayUrl(existing.CODEX_REMOTE_RELAY_URL) };
}

function main(args) {
  if (args.length !== 1) {
    console.error('Usage: node start-aliyun-bridge.cjs <existing-desktop-bridge/server.js>');
    return 2;
  }
  const script = path.resolve(args[0]);
  if (!fs.existsSync(script) || !fs.statSync(script).isFile() || !script.endsWith('.js')) {
    console.error('Select the existing PC Bridge server.js file.');
    return 2;
  }
  const env = bridgeEnvironment(process.env);
  if (!env.CODEX_REMOTE_RELAY_TOKEN) {
    console.error('The existing CODEX_REMOTE_RELAY_TOKEN is not available. Keep your original token setting.');
    return 2;
  }
  // Never print environment variables or credentials. Keep the original bridge
  // code, data, token and other options, changing only the retired service URL.
  const child = spawn(process.execPath, [script], { cwd: path.dirname(script), env, stdio: 'inherit' });
  child.on('error', () => { console.error('Could not start the existing PC Bridge.'); process.exitCode = 1; });
  child.on('exit', code => { process.exitCode = code ?? 1; });
  return 0;
}

module.exports = { migrateRelayUrl, bridgeEnvironment, NEW_BRIDGE };
if (require.main === module) {
  try { process.exitCode = main(process.argv.slice(2)); }
  catch { console.error('Invalid bridge configuration; no settings were changed.'); process.exitCode = 2; }
}
