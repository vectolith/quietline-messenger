import type { ChatRoom, DeviceVerificationState, TrustState } from '../types/matrix';

export function SecurityPanel({ room, trust, verificationState }: { room: ChatRoom | null; trust: TrustState | null; verificationState: DeviceVerificationState }) {
  return (
    <aside style={{ width: 280, borderLeft: '1px solid #e5e7eb', background: '#fff', padding: 18, overflowY: 'auto' }}>
      <div style={{ marginBottom: 20 }}>
        <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 600 }}>Security Status</h4>

        {room ? <>
          <div style={{ marginBottom: 12, padding: 12, background: '#f3f4f6', borderRadius: 6 }}>
            <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>Room Encryption</div>
            {trust && <span style={{ color: trust.verified ? '#067647' : '#b54708', fontSize: 12 }}>{trust.verified ? 'Verified and encrypted' : 'Encrypted but unverified'}</span>}
          </div>
          <div style={{ marginBottom: 12 }}><div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>Room Name</div><div style={{ fontSize: 13, fontWeight: 500 }}>{room.name}</div></div>
          <div style={{ marginBottom: 12 }}><div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>Participants</div><div style={{ fontSize: 13, fontWeight: 500 }}>{room.members.length} member(s)</div></div>
        </> : <div style={{ color: '#9ca3af', fontSize: 13 }}>Select a room to view details.</div>}
      </div>

      <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '16px 0' }} />

      <div>
        <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 600 }}>Device Status</h4>
        {verificationState.currentDeviceId ? <>
          <div style={{ marginBottom: 12, padding: 12, background: '#f3f4f6', borderRadius: 6 }}>
            <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>Current Device</div>
            <div style={{ fontSize: 12, fontFamily: 'monospace', marginBottom: 6 }}>{verificationState.currentDeviceId.slice(0, 16)}...</div>
            <div style={{ fontSize: 11, color: verificationState.currentDeviceTrusted ? '#067647' : '#b54708' }}>{verificationState.currentDeviceTrusted ? '✓ Verified' : '⚠ Unverified'}</div>
          </div>

          {verificationState.unverifiedDevices.length > 0 && <div style={{ padding: 10, background: '#fef3c7', borderLeft: '3px solid #fbbf24', borderRadius: 4 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#b54708', marginBottom: 6 }}>{verificationState.unverifiedDevices.length} unverified device(s)</div>
            <div style={{ fontSize: 11, color: '#92400e' }}>Verify your devices to ensure secure communication.</div>
          </div>}
        </> : <div style={{ color: '#9ca3af', fontSize: 13 }}>Device info unavailable.</div>}
      </div>
    </aside>
  );
}
