/* Criptografia da demonstração privada — apenas Web Crypto (funciona no proxy e no Node). */

const enc = new TextEncoder();

function toB64Url(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(s: string): Uint8Array<ArrayBuffer> {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function pbkdf2(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  return new Uint8Array(
    await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256),
  );
}

/** Formato: pbkdf2$<iterações>$<salt>$<hash> (base64url). */
export async function hashDemoPassword(password: string, iterations = 210_000): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(new ArrayBuffer(16)));
  const hash = await pbkdf2(password, salt, iterations);
  return `pbkdf2$${iterations}$${toB64Url(salt)}$${toB64Url(hash)}`;
}

export async function verifyDemoPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 100_000) return false;
  const expected = fromB64Url(parts[3]);
  const actual = await pbkdf2(password, fromB64Url(parts[2]), iterations);
  return timingSafeEqual(actual, expected);
}

async function hmac(secret: string, data: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

/** Token do cookie: "<expira em (s)>.<hmac>". */
export async function signDemoToken(expiresAtSec: number, secret: string): Promise<string> {
  const payload = String(Math.floor(expiresAtSec));
  return `${payload}.${toB64Url(await hmac(secret, `demo:${payload}`))}`;
}

export async function verifyDemoToken(
  token: string | undefined,
  secret: string,
  nowSec = Date.now() / 1000,
): Promise<boolean> {
  if (!token || secret.length < 32) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig || !/^\d+$/.test(payload)) return false;
  if (Number(payload) <= nowSec) return false;
  const expected = await hmac(secret, `demo:${payload}`);
  let given: Uint8Array;
  try {
    given = fromB64Url(sig);
  } catch {
    return false;
  }
  return timingSafeEqual(given, expected);
}
