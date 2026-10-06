import type { TrustState } from '../types/matrix';

export function TrustBadge({ trust }: { trust: TrustState }) {
  if (!trust.encrypted) {
    return <span style={{ color: '#b42318', fontSize: 12 }}>Not encrypted</span>;
  }

  if (trust.verified) {
    return <span style={{ color: '#067647', fontSize: 12 }}>✓ Encrypted • Verified</span>;
  }

  return <span style={{ color: '#b54708', fontSize: 12 }}>⚠ Encrypted • Unverified</span>;
}
