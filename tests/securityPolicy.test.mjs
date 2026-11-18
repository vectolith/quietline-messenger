import assert from 'node:assert/strict';
import test from 'node:test';
import { sendOnlyToSupportedEncryptedRoom } from '../encryptionPolicy.ts';
import { validateHomeserverUrl } from '../homeserverConfig.ts';

function roomWithAlgorithm(algorithm) {
  return { currentState: { getStateEvents: () => ({ getContent: () => ({ algorithm }) }) } };
}

test('fails closed when a room is missing or lacks encryption state', async () => {
  let sends = 0;
  const send = async () => { sends += 1; };
  await assert.rejects(sendOnlyToSupportedEncryptedRoom(null, send), /not available/);
  await assert.rejects(sendOnlyToSupportedEncryptedRoom({ currentState: { getStateEvents: () => null } }, send), /not verified/);
  assert.equal(sends, 0);
});

test('fails closed for unsupported encryption algorithms', async () => {
  let sends = 0;
  await assert.rejects(sendOnlyToSupportedEncryptedRoom(roomWithAlgorithm('m.megolm.v2.aes-sha2'), async () => { sends += 1; }), /not verified/);
  assert.equal(sends, 0);
});

test('sends only after the supported Megolm algorithm is confirmed', async () => {
  let sends = 0;
  const result = await sendOnlyToSupportedEncryptedRoom(roomWithAlgorithm('m.megolm.v1.aes-sha2'), async () => { sends += 1; return 'sent'; });
  assert.equal(result, 'sent');
  assert.equal(sends, 1);
});

test('accepts HTTPS homeservers and loopback HTTP only in development', () => {
  assert.equal(validateHomeserverUrl('https://matrix.example.org/', false), 'https://matrix.example.org');
  assert.equal(validateHomeserverUrl('http://localhost:8008/', true), 'http://localhost:8008');
  assert.throws(() => validateHomeserverUrl('', true), /not configured/);
  assert.throws(() => validateHomeserverUrl('http://matrix.example.org', true), /HTTPS/);
  assert.throws(() => validateHomeserverUrl('http://localhost:8008', false), /HTTPS/);
});

test('rejects credentials, query strings and fragments in homeserver URLs', () => {
  assert.throws(() => validateHomeserverUrl('https://user:pass@matrix.example.org', false), /credentials/);
  assert.throws(() => validateHomeserverUrl('https://matrix.example.org?token=x', false), /credentials/);
  assert.throws(() => validateHomeserverUrl('https://matrix.example.org#fragment', false), /credentials/);
});
