export const SUPPORTED_ROOM_ENCRYPTION = "m.megolm.v1.aes-sha2";

export interface EncryptedRoomState {
  currentState: {
    getStateEvents(eventType: string, stateKey?: string): unknown;
  };
}

interface MatrixStateEventLike {
  getContent?: () => unknown;
  getStateKey?: () => string;
}

function asStateEvent(value: unknown): MatrixStateEventLike | null {
  if (!value || typeof value !== "object") return null;
  return value as MatrixStateEventLike;
}

/**
 * Execute a send callback only after the selected room's current state proves
 * that it uses the Matrix Megolm algorithm supported by this client.
 */
export async function sendOnlyToSupportedEncryptedRoom<T>(
  room: EncryptedRoomState | null,
  send: () => Promise<T>
): Promise<T> {
  if (!room) {
    throw new Error("Cannot send securely: the selected room is not available.");
  }

  const stateResult = room.currentState.getStateEvents(
    "m.room.encryption",
    ""
  );
  const stateEvents = Array.isArray(stateResult) ? stateResult : [stateResult];
  const encryptionEvent = stateEvents
    .map(asStateEvent)
    .find((event) => event && (!event.getStateKey || event.getStateKey() === ""));
  const content = encryptionEvent?.getContent?.();
  const algorithm =
    content && typeof content === "object"
      ? (content as { algorithm?: unknown }).algorithm
      : undefined;

  if (algorithm !== SUPPORTED_ROOM_ENCRYPTION) {
    throw new Error(
      "Message not sent: this room is not verified as end-to-end encrypted."
    );
  }

  return send();
}
