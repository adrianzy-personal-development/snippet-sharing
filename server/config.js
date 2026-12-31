// Konfigurasi server (edge function). Password admin disimpan sebagai HASH (PBKDF2-SHA256), bukan plaintext.
// Ganti password admin: node scripts/hash.mjs "password-baru" lalu tempel hasilnya ke ADMIN_PASS.
export const CONFIG = {
  ADMIN_EMAIL: 'yahoomarcelrikudo0@gmail.com',
  ADMIN_PASS: 'ef2bd2a345fd831fb250e395581cf9e4:52084f41a299c7311cea09bb98a7f90b119581bf9de6dd4eec3aee9cb136c63f',
  // Isi dengan Google OAuth Client ID (Web). Kosong = tombol "Masuk dengan Google" disembunyikan.
  GOOGLE_CLIENT_ID: '',
  // Penyimpanan permanen (Upstash Redis, gratis). Wajib diisi agar snippet TIDAK hilang.
  // Ambil dari dashboard Upstash > database > REST API (UPSTASH_REDIS_REST_URL & _TOKEN).
  UPSTASH_URL: 'https://on-grubworm-236758.upstash.io',
  UPSTASH_TOKEN: 'gQAAAAAAA5zWAAIgcDE4N2UyZWE1OTYwMTM0OGE4YjdiZTJhZGE3MmRiODAzNw',
  // Kunci penanda sesi. Ganti dengan string acak milikmu sendiri.
  SESSION_SECRET: '43286e75c2d91eb07e76af7b1631568e87d96b802a578bf44bf1d158182ca56b',
};
