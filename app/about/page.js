export const metadata = { title: 'Tentang — SnipHub' };

export default function About() {
  return (
    <div className="stack">
      <h1>Tentang SnipHub</h1>
      <div className="card stack">
        <p>SnipHub adalah tempat berbagi potongan kode, scraper, dan source code. Semua pengguna yang sudah login bisa membuat, mencari, menyalin, dan menyukai snippet.</p>
        <p className="mute">Atur username, foto profil, dan banner lewat tab Profil. Jangan membagikan password, token, atau data pribadi di dalam snippet.</p>
      </div>
    </div>
  );
}
