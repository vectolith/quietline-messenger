import assert from "node:assert/strict";
import test from "node:test";
import { sendOnlyToSupportedEncryptedRoom } from "../encryptionPolicy.ts";

function roomWithAlgorithm(algorithm) {
  return {
    currentState: {
      getStateEvents(eventType, stateKey) {
        assert.equal(eventType, "m.room.encryption");
        assert.equal(stateKey, "");
        return { getContent: () => ({ algorithm }) };
      },
    },
  };
}

test("refuses to send when the selected room is missing", async () => {
  let sends = 0;
  await assert.rejects(sendOnlyToSupportedEncryptedRoom(null, async () => {
    sends += 1;
  }), /selected room is not available/);
  assert.equal(sends, 0);
});

test("refuses to send when no encryption state event exists", async () => {
  let sends = 0;
  const room = { currentState: { getStateEvents: () => null } };
  await assert.rejects(sendOnlyToSupportedEncryptedRoom(room, async () => {
    sends += 1;
  }), /not verified as end-to-end encrypted/);
  assert.equal(sends, 0);
});

test("refuses unsupported room encryption algorithms", async () => {
  let sends = 0;
  await assert.rejects(sendOnlyToSupportedEncryptedRoom(
    roomWithAlgorithm("m.megolm.v2.aes-sha2"),
    async () => { sends += 1; }
  ), /not verified as end-to-end encrypted/);
  assert.equal(sends, 0);
});

test("sends only after the supported Megolm algorithm is confirmed", async () => {
  let sends = 0;
  const result = await sendOnlyToSupportedEncryptedRoom(
    roomWithAlgorithm("m.megolm.v1.aes-sha2"),
    async () => { sends += 1; return "sent"; }
  );
  assert.equal(result, "sent");
  assert.equal(sends, 1);
});

test("selects the empty state-key event when the SDK returns an event array", async () => {
  let sends = 0;
  const room = {
    currentState: {
      getStateEvents: () => [
        { getStateKey: () => "other", getContent: () => ({ algorithm: "m.megolm.v1.aes-sha2" }) },
        { getStateKey: () => "", getContent: () => ({ algorithm: "m.megolm.v1.aes-sha2" }) },
      ],
    },
  };
  await sendOnlyToSupportedEncryptedRoom(room, async () => {
    sends += 1;
  });
  assert.equal(sends, 1);
});
