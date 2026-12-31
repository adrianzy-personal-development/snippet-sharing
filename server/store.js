// Adapter penyimpanan. Jika UPSTASH_URL dan UPSTASH_TOKEN diisi di config.js,
// data disimpan permanen di Upstash Redis (lewat REST API, tanpa binding khusus).
// Jika kosong, fallback ke memori (sementara, hilang saat restart/redeploy).
import { CONFIG } from './config.js';

const mem = globalThis.__sniphub_mem || (globalThis.__sniphub_mem = new Map());

const parse = (v, t) => (v === null || v === undefined ? null : t === 'json' ? JSON.parse(v) : v);

const memoryStore = {
  async get(k, t) {
    return parse(mem.has(k) ? mem.get(k) : null, t);
  },
  async put(k, v) {
    mem.set(k, String(v));
  },
  async delete(k) {
    mem.delete(k);
  },
};

async function redis(args) {
  const res = await fetch(CONFIG.UPSTASH_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${CONFIG.UPSTASH_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify(args),
  });
  if (!res.ok) throw new Error('Penyimpanan tidak tersedia (' + res.status + ')');
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data.result;
}

const remoteStore = {
  async get(k, t) {
    return parse(await redis(['GET', k]), t);
  },
  async put(k, v) {
    await redis(['SET', k, String(v)]);
  },
  async delete(k) {
    await redis(['DEL', k]);
  },
};

const useRemote = !!(CONFIG.UPSTASH_URL && CONFIG.UPSTASH_TOKEN);

export const kv = () => (useRemote ? remoteStore : memoryStore);
export const storageMode = () => (useRemote ? 'persistent' : 'memory');
