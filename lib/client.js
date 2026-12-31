export const LANGS = ['javascript', 'typescript', 'python', 'html', 'css', 'json', 'bash', 'php', 'java', 'c', 'cpp', 'csharp', 'go', 'rust', 'sql', 'kotlin', 'swift', 'lua', 'markdown', 'text'];
export const QUICK_LANGS = ['javascript', 'typescript', 'python', 'bash', 'php', 'html', 'css', 'json', 'sql'];

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch('/api/' + path, {
    method,
    headers: body !== undefined ? { 'content-type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  let data = null;
  try {
    data = await res.json();
  } catch {}
  if (!res.ok) {
    const e = new Error((data && data.error) || 'Terjadi kesalahan');
    e.status = res.status;
    throw e;
  }
  return data;
}

// Potong & perkecil gambar di browser sebelum diunggah (hemat storage KV).
export function resizeImage(file, w, h, q = 0.82) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const r = Math.max(w / img.width, h / img.height);
      const dw = img.width * r;
      const dh = img.height * r;
      c.getContext('2d').drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', q));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('File bukan gambar yang valid'));
    };
    img.src = url;
  });
}

export function timeAgo(ts) {
  const s = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  const t = [[31536000, 'tahun'], [2592000, 'bulan'], [86400, 'hari'], [3600, 'jam'], [60, 'menit']];
  for (const [n, l] of t) if (s >= n) return `${Math.floor(s / n)} ${l} lalu`;
  return 'baru saja';
}
