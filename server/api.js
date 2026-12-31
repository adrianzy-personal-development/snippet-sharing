import { CONFIG } from './config.js';
import { hashPassword, verifyPassword, signToken, verifyToken, rid } from './crypto.js';
import { kv } from './store.js';

const LANGS = ['javascript', 'typescript', 'python', 'html', 'css', 'json', 'bash', 'php', 'java', 'c', 'cpp', 'csharp', 'go', 'rust', 'sql', 'kotlin', 'swift', 'lua', 'markdown', 'text'];
const RESERVED = ['admin', 'administrator', 'root', 'system', 'support'];
const DAY30 = 30 * 24 * 3600 * 1000;

const HEAD = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { ...HEAD, ...extra } });
const fail = (msg, status = 400) => json({ error: msg }, status);
const getJ = async (k) => (await kv().get(k, 'json')) ?? null;
const putJ = (k, v) => kv().put(k, JSON.stringify(v));
const readBody = async (req) => {
  try {
    return (await req.json()) || {};
  } catch {
    return {};
  }
};

const isAdmin = (u) => !!u && !!u.email && u.email.toLowerCase() === CONFIG.ADMIN_EMAIL.toLowerCase();
const pub = (u) => ({ id: u.id, username: u.username, bio: u.bio || '', admin: isAdmin(u), av: u.av || 0, bn: u.bn || 0, createdAt: u.createdAt, banned: !!u.banned });
const mine = (u) => ({ ...pub(u), email: u.email || null, provider: u.provider });

const cookie = (v, maxAge) => `sid=${v}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
async function loginResponse(user) {
  const token = await signToken({ uid: user.id, adm: isAdmin(user), exp: Date.now() + DAY30 }, CONFIG.SESSION_SECRET);
  return json({ user: mine(user) }, 200, { 'set-cookie': cookie(token, DAY30 / 1000) });
}
async function sessionUser(req) {
  const m = (req.headers.get('cookie') || '').match(/(?:^|;\s*)sid=([^;]+)/);
  if (!m) return null;
  const p = await verifyToken(m[1], CONFIG.SESSION_SECRET);
  if (!p) return null;
  const u = await getJ('user:' + p.uid);
  if (!u && p.adm) return ensureAdmin(); // data hilang (restart) — admin tetap bisa masuk
  return u && !u.banned ? u : null;
}

// ---------- pengguna ----------
const validUsername = (n) => /^[a-z0-9_]{3,20}$/.test(n);
async function uniqueUsername(base) {
  let b = String(base || 'user').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 14);
  if (b.length < 3) b = (b + 'user').slice(0, 14);
  if (RESERVED.includes(b)) b += '1';
  let name = b;
  while (await kv().get('uname:' + name)) name = b + Math.floor(100 + Math.random() * 900);
  return name;
}
async function createUser({ username, email, pass, provider }) {
  const id = rid();
  const u = { id, username, email: email || null, pass: pass || null, provider, bio: '', av: 0, bn: 0, banned: false, createdAt: Date.now() };
  await putJ('user:' + id, u);
  await kv().put('uname:' + username.toLowerCase(), id);
  if (email) await kv().put('email:' + email.toLowerCase(), id);
  const idx = (await getJ('users:index')) || [];
  idx.push(id);
  await putJ('users:index', idx);
  return u;
}
async function ensureAdmin() {
  const id = await kv().get('email:' + CONFIG.ADMIN_EMAIL.toLowerCase());
  const existing = id && (await getJ('user:' + id));
  if (existing) return existing;
  let name = 'admin';
  if (await kv().get('uname:admin')) name = await uniqueUsername('admin');
  return createUser({ username: name, email: CONFIG.ADMIN_EMAIL, provider: 'admin' });
}

// pembatas percobaan login (per IP + identitas)
async function rateKey(req, ident) {
  const ip = (req.headers.get('eo-connecting-ip') || req.headers.get('x-forwarded-for') || 'ip').split(',')[0].trim();
  return 'rl:' + ip + ':' + ident.replace(/[^a-z0-9@._-]/g, '').slice(0, 40);
}
const blocked = (r) => r && r.n >= 8 && Date.now() - r.t < 15 * 60 * 1000;
async function bumpFail(key, r) {
  const fresh = r && Date.now() - r.t < 15 * 60 * 1000;
  await putJ(key, { n: (fresh ? r.n : 0) + 1, t: fresh ? r.t : Date.now() });
}

// ---------- snippet ----------
function cleanSnippet(b) {
  const title = String(b.title || '').trim().slice(0, 100);
  const code = String(b.code || '');
  const desc = String(b.desc || '').trim().slice(0, 500);
  const lang = LANGS.includes(b.lang) ? b.lang : 'text';
  const raw = Array.isArray(b.tags) ? b.tags : String(b.tags || '').split(',');
  const tags = [...new Set(raw.map((t) => String(t).trim().toLowerCase().replace(/[^a-z0-9+#._-]/g, '').slice(0, 24)).filter(Boolean))].slice(0, 6);
  if (!title) return { error: 'Judul wajib diisi' };
  if (!code.trim()) return { error: 'Kode tidak boleh kosong' };
  if (code.length > 100000) return { error: 'Kode terlalu panjang (maks 100.000 karakter)' };
  return { title, code, desc, lang, tags };
}
const toEntry = (s, an, n) => ({ id: s.id, a: s.authorId, an, t: s.title, l: s.lang, g: s.tags, d: s.desc.slice(0, 160), k: s.code.slice(0, 300).toLowerCase(), c: s.createdAt, u: s.updatedAt, n });
const toItem = (e) => ({ id: e.id, authorId: e.a, author: e.an, title: e.t, lang: e.l, tags: e.g, desc: e.d, createdAt: e.c, updatedAt: e.u, likes: e.n });

async function removeSnippet(id) {
  await kv().delete('snip:' + id);
  const idx = ((await getJ('snips:index')) || []).filter((e) => e.id !== id);
  await putJ('snips:index', idx);
}

// ---------- gambar ----------
function parseDataUrl(d, max) {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(d || '');
  if (!m || d.length > max) return null;
  return m;
}

export async function handle(request) {
  const url = new URL(request.url);
  const seg = url.pathname.replace(/^\/api\/?/, '').replace(/\/$/, '').split('/');
  const m = request.method;
  const path = seg.join('/');

  try {
    if (m === 'GET' && path === 'config') return json({ googleClientId: CONFIG.GOOGLE_CLIENT_ID || '' });

    // gambar profil (publik, di-cache lewat ?v=)
    if (m === 'GET' && seg[0] === 'img' && seg.length === 3) {
      const kind = seg[1] === 'avatar' ? 'av' : seg[1] === 'banner' ? 'bn' : null;
      const data = kind && (await kv().get(`img:${kind}:${seg[2].replace(/[^a-f0-9]/g, '')}`));
      const p = data && parseDataUrl(data, 2000000);
      if (!p) return new Response('Not found', { status: 404 });
      const bin = Uint8Array.from(atob(p[2]), (c) => c.charCodeAt(0));
      return new Response(bin, { headers: { 'content-type': p[1], 'cache-control': 'public, max-age=31536000, immutable' } });
    }

    // ---------- auth ----------
    if (m === 'POST' && path === 'auth/register') {
      const b = await readBody(request);
      const username = String(b.username || '').trim().toLowerCase();
      const password = String(b.password || '');
      if (!validUsername(username)) return fail('Username 3–20 karakter: huruf kecil, angka, atau _');
      if (RESERVED.includes(username)) return fail('Username ini tidak tersedia');
      if (password.length < 8) return fail('Password minimal 8 karakter');
      if (password.length > 200) return fail('Password terlalu panjang');
      if (await kv().get('uname:' + username)) return fail('Username sudah dipakai', 409);
      const u = await createUser({ username, pass: await hashPassword(password), provider: 'password' });
      return loginResponse(u);
    }

    if (m === 'POST' && path === 'auth/login') {
      const b = await readBody(request);
      const ident = String(b.id || '').trim().toLowerCase();
      if (!ident || !b.password) return fail('Isi username/email dan password');
      const key = await rateKey(request, ident);
      const r = await getJ(key);
      if (blocked(r)) return fail('Terlalu banyak percobaan. Coba lagi 15 menit lagi.', 429);
      let user = null;
      if (ident === CONFIG.ADMIN_EMAIL.toLowerCase()) {
        if (await verifyPassword(b.password, CONFIG.ADMIN_PASS)) user = await ensureAdmin();
      } else {
        const uid = await kv().get((ident.includes('@') ? 'email:' : 'uname:') + ident);
        const cand = uid && (await getJ('user:' + uid));
        if (cand && cand.pass && (await verifyPassword(b.password, cand.pass))) user = cand;
      }
      if (!user) {
        await bumpFail(key, r);
        return fail('Username/email atau password salah', 401);
      }
      if (user.banned) return fail('Akun ini diblokir', 403);
      await kv().delete(key);
      return loginResponse(user);
    }

    if (m === 'POST' && path === 'auth/google') {
      if (!CONFIG.GOOGLE_CLIENT_ID) return fail('Login Google belum dikonfigurasi', 501);
      const b = await readBody(request);
      const res = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(String(b.credential || '')));
      if (!res.ok) return fail('Token Google tidak valid', 401);
      const t = await res.json();
      const okIss = t.iss === 'accounts.google.com' || t.iss === 'https://accounts.google.com';
      if (t.aud !== CONFIG.GOOGLE_CLIENT_ID || !okIss || t.email_verified !== 'true' || !t.email) return fail('Token Google tidak valid', 401);
      const email = t.email.toLowerCase();
      let user;
      if (email === CONFIG.ADMIN_EMAIL.toLowerCase()) user = await ensureAdmin();
      else {
        const uid = await kv().get('email:' + email);
        user = uid && (await getJ('user:' + uid));
        if (!user) user = await createUser({ username: await uniqueUsername(email.split('@')[0]), email, provider: 'google' });
      }
      if (user.banned) return fail('Akun ini diblokir', 403);
      return loginResponse(user);
    }

    if (m === 'POST' && path === 'auth/logout') return json({ ok: true }, 200, { 'set-cookie': cookie('', 0) });

    // ---------- semua di bawah ini wajib login ----------
    const user = await sessionUser(request);
    if (!user) return fail('Silakan login dulu', 401);
    const admin = isAdmin(user);

    if (m === 'GET' && path === 'me') return json({ user: mine(user) });

    if (m === 'PATCH' && path === 'me') {
      const b = await readBody(request);
      if (typeof b.bio === 'string') user.bio = b.bio.trim().slice(0, 160);
      if (typeof b.username === 'string') {
        const nu = b.username.trim().toLowerCase();
        if (nu !== user.username.toLowerCase()) {
          if (!validUsername(nu)) return fail('Username 3–20 karakter: huruf kecil, angka, atau _');
          if (RESERVED.includes(nu) && !admin) return fail('Username ini tidak tersedia');
          if (await kv().get('uname:' + nu)) return fail('Username sudah dipakai', 409);
          await kv().delete('uname:' + user.username.toLowerCase());
          await kv().put('uname:' + nu, user.id);
          user.username = nu;
          const idx = (await getJ('snips:index')) || [];
          idx.forEach((e) => {
            if (e.a === user.id) e.an = nu;
          });
          await putJ('snips:index', idx);
        }
      }
      await putJ('user:' + user.id, user);
      return json({ user: mine(user) });
    }

    if (m === 'PUT' && seg[0] === 'me' && (seg[1] === 'avatar' || seg[1] === 'banner') && seg.length === 2) {
      const kind = seg[1] === 'avatar' ? 'av' : 'bn';
      const b = await readBody(request);
      if (b.dataUrl === null) {
        await kv().delete(`img:${kind}:${user.id}`);
        user[kind] = 0;
      } else {
        if (!parseDataUrl(b.dataUrl, kind === 'av' ? 400000 : 1200000)) return fail('Gambar tidak valid atau terlalu besar');
        await kv().put(`img:${kind}:${user.id}`, b.dataUrl);
        user[kind] = Date.now();
      }
      await putJ('user:' + user.id, user);
      return json({ user: mine(user) });
    }

    // ---------- snippet ----------
    if (m === 'GET' && path === 'snippets') {
      let list = (await getJ('snips:index')) || [];
      const sp = url.searchParams;
      const q = (sp.get('q') || '').trim().toLowerCase();
      if (sp.get('lang')) list = list.filter((e) => e.l === sp.get('lang'));
      if (sp.get('tag')) list = list.filter((e) => e.g.includes(sp.get('tag')));
      if (sp.get('author')) list = list.filter((e) => e.an.toLowerCase() === sp.get('author').toLowerCase());
      if (q) {
        const terms = q.split(/\s+/);
        list = list.filter((e) => {
          const hay = [e.t, e.l, e.g.join(' '), e.d, e.an, e.k].join(' ').toLowerCase();
          return terms.every((t) => hay.includes(t));
        });
      }
      list = [...list].sort(sp.get('sort') === 'top' ? (a, b) => b.n - a.n || b.c - a.c : (a, b) => b.c - a.c);
      return json({ total: list.length, items: list.slice(0, 100).map(toItem) });
    }

    if (m === 'POST' && path === 'snippets') {
      const c = cleanSnippet(await readBody(request));
      if (c.error) return fail(c.error);
      const now = Date.now();
      const s = { id: rid(), authorId: user.id, ...c, createdAt: now, updatedAt: now, likes: [] };
      await putJ('snip:' + s.id, s);
      const idx = (await getJ('snips:index')) || [];
      idx.unshift(toEntry(s, user.username, 0));
      await putJ('snips:index', idx);
      return json({ id: s.id });
    }

    if (seg[0] === 'snippets' && seg.length >= 2) {
      const id = seg[1].replace(/[^a-f0-9]/g, '');
      const s = await getJ('snip:' + id);
      if (!s) return fail('Snippet tidak ditemukan', 404);
      const canEdit = s.authorId === user.id;

      if (m === 'GET' && seg.length === 2) {
        const au = await getJ('user:' + s.authorId);
        return json({
          snippet: { id: s.id, title: s.title, lang: s.lang, tags: s.tags, desc: s.desc, code: s.code, createdAt: s.createdAt, updatedAt: s.updatedAt, likes: s.likes.length, liked: s.likes.includes(user.id), author: au ? pub(au) : { id: s.authorId, username: '(dihapus)', av: 0, bn: 0 } },
          canEdit,
          canDelete: canEdit || admin,
        });
      }
      if (m === 'PUT' && seg.length === 2) {
        if (!canEdit) return fail('Bukan snippet milikmu', 403);
        const c = cleanSnippet(await readBody(request));
        if (c.error) return fail(c.error);
        Object.assign(s, c, { updatedAt: Date.now() });
        await putJ('snip:' + s.id, s);
        const idx = (await getJ('snips:index')) || [];
        const i = idx.findIndex((e) => e.id === s.id);
        if (i >= 0) idx[i] = toEntry(s, user.username, s.likes.length);
        await putJ('snips:index', idx);
        return json({ id: s.id });
      }
      if (m === 'DELETE' && seg.length === 2) {
        if (!canEdit && !admin) return fail('Tidak diizinkan', 403);
        await removeSnippet(s.id);
        return json({ ok: true });
      }
      if (m === 'POST' && seg[2] === 'like') {
        const i = s.likes.indexOf(user.id);
        if (i >= 0) s.likes.splice(i, 1);
        else s.likes.push(user.id);
        await putJ('snip:' + s.id, s);
        const idx = (await getJ('snips:index')) || [];
        const e = idx.find((x) => x.id === s.id);
        if (e) e.n = s.likes.length;
        await putJ('snips:index', idx);
        return json({ liked: i < 0, likes: s.likes.length });
      }
    }

    // ---------- profil publik ----------
    if (m === 'GET' && seg[0] === 'users' && seg.length === 2) {
      const uid = await kv().get('uname:' + decodeURIComponent(seg[1]).toLowerCase());
      const u = uid && (await getJ('user:' + uid));
      if (!u) return fail('Pengguna tidak ditemukan', 404);
      const items = ((await getJ('snips:index')) || []).filter((e) => e.a === u.id).map(toItem);
      return json({ user: pub(u), items });
    }

    // ---------- admin ----------
    if (seg[0] === 'admin') {
      if (!admin) return fail('Khusus admin', 403);
      if (m === 'GET' && seg[1] === 'stats') {
        return json({ users: ((await getJ('users:index')) || []).length, snippets: ((await getJ('snips:index')) || []).length });
      }
      if (m === 'GET' && seg[1] === 'users') {
        const ids = ((await getJ('users:index')) || []).slice(-200).reverse();
        const users = (await Promise.all(ids.map((i) => getJ('user:' + i)))).filter(Boolean).map((u) => ({ ...pub(u), email: u.email || null, provider: u.provider }));
        return json({ users });
      }
      if (seg[1] === 'users' && seg.length >= 3) {
        const tid = seg[2].replace(/[^a-f0-9]/g, '');
        const t = await getJ('user:' + tid);
        if (!t) return fail('Pengguna tidak ditemukan', 404);
        if (isAdmin(t)) return fail('Akun admin tidak bisa diubah', 403);
        if (m === 'POST' && seg[3] === 'ban') {
          const b = await readBody(request);
          t.banned = !!b.banned;
          await putJ('user:' + t.id, t);
          return json({ ok: true, banned: t.banned });
        }
        if (m === 'DELETE' && seg.length === 3) {
          const idx = (await getJ('snips:index')) || [];
          for (const e of idx.filter((x) => x.a === t.id)) await kv().delete('snip:' + e.id);
          await putJ('snips:index', idx.filter((e) => e.a !== t.id));
          await kv().delete('user:' + t.id);
          await kv().delete('uname:' + t.username.toLowerCase());
          if (t.email) await kv().delete('email:' + t.email.toLowerCase());
          await kv().delete('img:av:' + t.id);
          await kv().delete('img:bn:' + t.id);
          await putJ('users:index', ((await getJ('users:index')) || []).filter((i) => i !== t.id));
          return json({ ok: true });
        }
      }
    }

    return fail('Endpoint tidak ditemukan', 404);
  } catch (e) {
    return fail('Terjadi kesalahan server', 500);
  }
}
