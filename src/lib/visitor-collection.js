import { isIP } from 'node:net';

/**
 * Provider-neutral request metadata collection contract.
 * This module never persists or returns data to a client. A future server-only
 * adapter must call it only after verifying the hosting proxy boundary.
 */

const LOCATION_HEADERS = {
  country: 'x-vercel-ip-country',
  region: 'x-vercel-ip-country-region',
  city: 'x-vercel-ip-city',
};

const MAX_RETENTION_DAYS = 30;
const SAFE_PATH_SEGMENT = /^[a-zA-Z0-9_-]{1,64}$/;

/**
 * Collection is opt-in and requires an adapter-confirmed trusted proxy boundary.
 * @param {{ enabled?: boolean, trustedHostingBoundaryVerified?: boolean }} config
 * @param {Headers | Map<string, string> | Record<string, string | undefined>} headers
 * @param {string} pathname URL pathname only; query and fragment are discarded.
 * @param {Date} [now]
 * @returns {null | { ip: string, country: string|null, region: string|null, city: string|null, pathname: string, collectedAt: string }}
 */
export function buildVisitorRecord(config, headers, pathname, now = new Date()) {
  if (!config?.enabled || !config.trustedHostingBoundaryVerified) return null;

  const ip = readHeader(headers, 'x-forwarded-for')
    ?.split(',')[0]
    ?.trim();
  if (!ip || isIP(ip) === 0) return null;

  const collectedAt = now instanceof Date && Number.isFinite(now.getTime())
    ? now.toISOString()
    : null;
  if (!collectedAt) return null;

  return {
    ip,
    country: safeLocation(readHeader(headers, LOCATION_HEADERS.country)),
    region: safeLocation(readHeader(headers, LOCATION_HEADERS.region)),
    city: safeLocation(readHeader(headers, LOCATION_HEADERS.city)),
    pathname: sanitizePathname(pathname),
    collectedAt,
  };
}

/**
 * Remove query/fragment data, redact unusual or high-entropy path components,
 * and cap the resulting path length. Never pass a full URL here.
 * @param {string} pathname
 */
export function sanitizePathname(pathname) {
  if (typeof pathname !== 'string' || !pathname.startsWith('/')) return '/';
  const barePath = pathname.split(/[?#]/, 1)[0];
  const segments = barePath.split('/').map((segment) => {
    if (!segment) return '';
    if (!SAFE_PATH_SEGMENT.test(segment)) return '[redacted]';
    // Do not retain likely opaque IDs even when they use ordinary URL chars.
    if (/^(?=.*[a-z])(?=.*\d)[a-z0-9_-]{16,}$/i.test(segment)) return '[redacted]';
    return segment;
  });
  const result = segments.join('/') || '/';
  return result.length <= 256 ? result : `${result.slice(0, 255)}…`;
}

/** @param {string | undefined} value */
function safeLocation(value) {
  if (!value || value.length > 100 || /[\u0000-\u001f\u007f]/.test(value)) return null;
  try {
    const decoded = decodeURIComponent(value);
    if (decoded.length > 100 || /[\u0000-\u001f\u007f]/.test(decoded)) return null;
    return decoded;
  } catch {
    return null;
  }
}

/** @param {Headers | Map<string, string> | Record<string, string | undefined>} headers @param {string} name */
function readHeader(headers, name) {
  if (typeof Headers !== 'undefined' && headers instanceof Headers) return headers.get(name) ?? undefined;
  if (headers instanceof Map) {
    for (const [key, value] of headers) if (key.toLowerCase() === name) return value;
    return undefined;
  }
  if (headers && typeof headers === 'object') {
    const key = Object.keys(headers).find((candidate) => candidate.toLowerCase() === name);
    return key ? headers[key] : undefined;
  }
  return undefined;
}

/**
 * Adapter contract only; intentionally no storage or list/read implementation.
 * A concrete implementation must enforce access control and delete records
 * older than the documented 30-day maximum retention.
 */
export const visitorRetentionDays = MAX_RETENTION_DAYS;

/** @param {Date} now */
export function retentionCutoff(now = new Date()) {
  return new Date(now.getTime() - MAX_RETENTION_DAYS * 24 * 60 * 60 * 1000);
}
