const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);
export function validateHomeserverUrl(value: string, isDevelopment: boolean): string {
  const candidate = value.trim();
  if (!candidate) throw new Error('Homeserver is not configured. Set VITE_HOMESERVER_URL to your Matrix homeserver.');
  let parsed: URL;
  try { parsed = new URL(candidate); } catch { throw new Error('Homeserver URL is invalid.'); }
  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error('Homeserver URL must not contain credentials, query parameters, or fragments.');
  }
  const loopback = LOOPBACK_HOSTS.has(parsed.hostname.toLowerCase());
  if (parsed.protocol !== 'https:' && !(isDevelopment && loopback && parsed.protocol === 'http:')) {
    throw new Error('Homeserver must use HTTPS. HTTP is permitted only for loopback development.');
  }
  return parsed.toString().replace(/\/+$/, '');
}
