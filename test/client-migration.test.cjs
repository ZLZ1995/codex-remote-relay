const test = require('node:test');
const assert = require('node:assert/strict');
const { migrateRelayUrl, bridgeEnvironment, NEW_BRIDGE } = require('../client-migration/start-aliyun-bridge.cjs');

test('old official endpoint changes with path preserved', () => {
  assert.equal(migrateRelayUrl('wss://codex-relay-upload.zeabur.app/bridge'), NEW_BRIDGE);
  assert.equal(migrateRelayUrl('wss://codex-relay-upload.zeabur.app:443/bridge?mode=1'), NEW_BRIDGE + '?mode=1');
});
test('missing endpoint uses Aliyun', () => {
  assert.equal(migrateRelayUrl(''), NEW_BRIDGE);
  assert.equal(migrateRelayUrl(undefined), NEW_BRIDGE);
});
test('custom endpoints and unrelated ports are preserved', () => {
  for (const value of ['wss://custom.test/bridge', 'wss://codex-relay-upload.zeabur.app.example/bridge', 'wss://codex-relay-upload.zeabur.app:8443/bridge']) {
    assert.equal(migrateRelayUrl(value), value);
  }
});
test('credentials and unrelated settings remain unchanged', () => {
  const original = { CODEX_REMOTE_RELAY_URL: 'wss://codex-relay-upload.zeabur.app/bridge', CODEX_REMOTE_RELAY_TOKEN: 'test-secret', CUSTOM_SETTING: 'keep' };
  const migrated = bridgeEnvironment(original);
  assert.equal(migrated.CODEX_REMOTE_RELAY_URL, NEW_BRIDGE);
  assert.equal(migrated.CODEX_REMOTE_RELAY_TOKEN, original.CODEX_REMOTE_RELAY_TOKEN);
  assert.equal(migrated.CUSTOM_SETTING, 'keep');
  assert.notEqual(original.CODEX_REMOTE_RELAY_URL, NEW_BRIDGE);
});
test('invalid and insecure values are rejected', () => {
  for (const value of ['invalid', 'ws://codex-relay-upload.zeabur.app/bridge', 'wss://user:pass@codex-relay-upload.zeabur.app/bridge']) {
    assert.throws(() => migrateRelayUrl(value));
  }
});
