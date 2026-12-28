import { createPublicKey, randomBytes, verify } from "node:crypto"
import { getCache } from "@vercel/functions"
import { client, host, mobile } from "./keys"
import { page } from "./shell"

export const dynamic = "force-dynamic"
export const preferredRegion = "iad1"
export const runtime = "nodejs"
const origin = "https://www.sharvini.dev"
const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
}
const empty = (status = 404) => new Response(null, { status, headers })
const key = (value: string) => createPublicKey({ type: "spki", format: "der", key: Buffer.from(value, "base64") })
const keys = { c: key(client), h: key(host), m: key(mobile), p: key(host) }
const peer = { c: "h", h: "c", m: "p", p: "m" }

function allowed(req: Request) {
  return req.headers.get("host") === "www.sharvini.dev" &&
    (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production")
}

export function GET(req: Request) {
  if (!allowed(req)) return empty()
  const nonce = randomBytes(24).toString("base64")
  const policy = [
    "default-src 'none'", "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'",
    "object-src 'none'", "frame-src 'self' about:", "connect-src 'self'", "img-src data:",
    "script-src 'nonce-" + nonce + "'", "style-src 'unsafe-inline'",
  ].join("; ")
  return new Response(page(nonce, host), {
    headers: { ...headers, "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": policy },
  })
}

// The cache only holds signed, encrypted, short-lived messages. Each sender
// can replace only its own slot. The endpoints also verify the peer directly.
export async function POST(req: Request) {
  if (!allowed(req) || req.headers.get("content-type") !== "application/octet-stream") return empty()
  const size = Number(req.headers.get("content-length"))
  if (!Number.isSafeInteger(size) || size < 100 || size > 1_500_000) return empty()
  const from = req.headers.get("origin")
  if (from && from !== origin) return empty()
  const body = await req.text()
  if (body.length !== size) return empty()
  const [v, role, ts, data, signature, extra] = body.split(".", 6)
  const browser = role === "c" || role === "m"
  if (v !== "s1" || (!browser && role !== "h" && role !== "p") || extra !== undefined ||
      !/^\d{10}$/.test(ts) || Math.abs(Date.now()/1000 - Number(ts)) > 25 ||
      !signature || !/^[\w+/]{86}==$/.test(signature) ||
      (browser && (size > 4096 || from !== origin || !data)) ||
      (!browser && from !== null)) return empty()
  if (!verify(null, Buffer.from(body.slice(0, -1-signature.length)), keys[role], Buffer.from(signature, "base64"))) return empty()
  try {
    const cache = getCache({ namespace: "sharvini-private-v1" })
    if (data) await cache.set(role, body, { ttl: 30, name: "" })
    const result = await cache.get(peer[role])
    if (typeof result !== "string") return empty(204)
    return new Response(result, { headers: { ...headers, "Content-Type": "application/octet-stream" } })
  } catch {
    return empty(503)
  }
}
