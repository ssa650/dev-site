import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildVisitorRecord,
  retentionCutoff,
  sanitizePathname,
  visitorRetentionDays,
} from '../src/lib/visitor-collection.js';

const now = new Date('2026-10-07T12:00:00.000Z');
const validHeaders = {
  'x-forwarded-for': '203.0.113.9, 10.0.0.2',
  'x-vercel-ip-country': 'US',
  'x-vercel-ip-country-region': 'US-CA',
  'x-vercel-ip-city': 'San%20Francisco',
};
const enabled = { enabled: true, trustedHostingBoundaryVerified: true };

test('collection is off unless explicitly enabled and proxy boundary is verified', () => {
  assert.equal(buildVisitorRecord({}, validHeaders, '/', now), null);
  assert.equal(buildVisitorRecord({ enabled: true }, validHeaders, '/', now), null);
  assert.equal(buildVisitorRecord({ ...enabled, trustedHostingBoundaryVerified: false }, validHeaders, '/', now), null);
});

test('collects only valid proxy-supplied IP and approximate hosting location', () => {
  const result = buildVisitorRecord(enabled, validHeaders, '/about-me?email=private%40example.com#top', now);
  assert.deepEqual(result, {
    ip: '203.0.113.9',
    country: 'US',
    region: 'US-CA',
    city: 'San Francisco',
    pathname: '/about-me',
    collectedAt: now.toISOString(),
  });
});

test('missing, malformed, or invalid IP and invalid timestamp produce no record', () => {
  assert.equal(buildVisitorRecord(enabled, {}, '/', now), null);
  assert.equal(buildVisitorRecord(enabled, { ...validHeaders, 'x-forwarded-for': 'attacker-value' }, '/', now), null);
  assert.equal(buildVisitorRecord(enabled, { ...validHeaders, 'x-forwarded-for': '203.0.113.9\nX-Injected: yes' }, '/', now), null);
  assert.equal(buildVisitorRecord(enabled, validHeaders, '/', new Date(Number.NaN)), null);
});

test('path sanitizer strips query/fragment and redacts unusual or opaque components', () => {
  assert.equal(sanitizePathname('/projects?token=secret'), '/projects');
  assert.equal(sanitizePathname('/user/alice@example.com'), '/user/[redacted]');
  assert.equal(sanitizePathname('/api/abc1234567890defghi'), '/api/[redacted]');
  assert.equal(sanitizePathname('https://site.test/path'), '/');
  assert.equal(sanitizePathname('/'), '/');
});

test('retention policy has a 30-day maximum cutoff', () => {
  assert.equal(visitorRetentionDays, 30);
  assert.equal(retentionCutoff(now).toISOString(), '2026-09-07T12:00:00.000Z');
});
