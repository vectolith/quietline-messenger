import { useState } from 'react';
import type { TrustPrompt } from '../services/deviceTrustService';

export function DeviceVerificationPanel({ trustPrompt, onVerify, onDismiss }: { trustPrompt: TrustPrompt | null; onVerify?: () => void; onDismiss?: () => void }) {
  const [verifying, setVerifying] = useState(false);

  if (!trustPrompt?.show) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: '#fff', borderRadius: 12, padding: 24, maxWidth: 400, boxShadow: '0 10px 40px rgba(0,0,0,0.2)' }}>
        <h3 style={{ margin: '0 0 12px' }}>Verify Device</h3>
        <p style={{ margin: '0 0 16px', color: '#666', lineHeight: 1.5 }}>{trustPrompt.message || 'A new or unverified device has joined this conversation.'}</p>
        <p style={{ margin: '0 0 16px', fontSize: 12, color: '#999' }}>Device ID: <code style={{ background: '#f5f5f5', padding: '2px 6px' }}>{trustPrompt.newDeviceId}</code></p>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => { setVerifying(true); onVerify?.(); }} disabled={verifying} style={{ flex: 1, padding: '10px 12px', background: '#0052cc', color: '#fff', border: 'none', borderRadius: 6, cursor: verifying ? 'not-allowed' : 'pointer', opacity: verifying ? 0.6 : 1 }}>{verifying ? 'Verifying...' : 'Verify'}</button>
          <button onClick={onDismiss} disabled={verifying} style={{ flex: 1, padding: '10px 12px', background: '#f0f0f0', border: '1px solid #ddd', borderRadius: 6, cursor: verifying ? 'not-allowed' : 'pointer' }}>Later</button>
        </div>
      </div>
    </div>
  );
}
