const enc = new TextEncoder();
const dec = new TextDecoder();
const ITER = 100000;

export const hex = (buf) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join('');
const unhex = (h) => new Uint8Array(h.match(/../g).map((x) => parseInt(x, 16)));
const b64u = (buf) => {
  let s = '';
  new Uint8Array(buf).forEach((c) => (s += String.fromCharCode(c)));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const unb64u = (s) => {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};
const safeEq = (a, b) => {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
};

export const rid = () => hex(crypto.getRandomValues(new Uint8Array(8)));

async function pbkdf2(pw, saltHex) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unhex(saltHex), iterations: ITER }, key, 256);
  return hex(bits);
}
export async function hashPassword(pw) {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  return salt + ':' + (await pbkdf2(pw, salt));
}
export async function verifyPassword(pw, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, h] = stored.split(':');
  return safeEq(await pbkdf2(String(pw || ''), salt), h);
}

async function hmac(data, secret) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}
export async function signToken(payload, secret) {
  const body = b64u(enc.encode(JSON.stringify(payload)));
  return body + '.' + (await hmac(body, secret));
}
export async function verifyToken(token, secret) {
  const [body, sig] = String(token || '').split('.');
  if (!body || !sig) return null;
  if (!safeEq(await hmac(body, secret), sig)) return null;
  try {
    const p = JSON.parse(dec.decode(unb64u(body)));
    return p.exp > Date.now() ? p : null;
  } catch {
    return null;
  }
}
