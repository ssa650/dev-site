# Visitor data collection: implementation contract

Visitor collection is **disabled and not connected to a route or storage**. This
change adds only a provider-neutral record builder. It does not persist IPs,
create public/admin endpoints, call analytics services, or enable collection.

If enabled in a future release, the intended record is the literal client IP,
hosting-provided country/region/city when present, a sanitized pathname without
query/fragment, and the collection timestamp. No GPS, precise address,
fingerprinting, query values, form content, or user-agent are part of this
contract. Missing location headers remain `null` (including local development).

## Required before release

- Select a durable server-side database and define its credentials in secure
  deployment environment variables. Do not use local files, browser storage, or
  hosting logs as the database.
- Add a private admin identity/authorization mechanism before creating any
  endpoint that lists or exports records. Ordinary visitors must never read
  records. No auth mechanism is configured by this patch.
- Have the hosting adapter verify it is running behind the trusted hosting
  proxy before setting `trustedHostingBoundaryVerified`. Do not trust arbitrary
  `x-forwarded-for` or `x-vercel-ip-*` values supplied by direct clients.
- Keep `enabled` false until storage, auth, proxy-boundary verification, and the
  public privacy disclosure are all configured and reviewed.
- Delete records after 30 days at most. The store adapter must implement and
  operate deletion; the helper's cutoff alone does not perform deletion.
- Add request rate limiting/abuse controls at the trusted edge before release.

## Minimal setup options

1. **Reuse an existing private database** (preferred if the owner has one):
   identify its provider, provide a server-only connection string through the
   deployment's secret manager, and confirm backups/access controls and a
   deletion job. Add an authenticated admin identity and server-side role check.
2. **Managed Postgres**: choose a provider/account, create a private database
   and least-privilege server credential, configure the credential as a secret,
   then add an authenticated admin identity and role-protected review path.
   Provider/account selection and provisioning are intentionally not performed.

The collection helper is in `src/lib/visitor-collection.js`. It is safe to
import only in server-side code; no route currently imports it. Tests:
`npm run test:visitor-collection`.
