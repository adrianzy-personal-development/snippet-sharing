# SnipHub — website berbagi code snippet

Aplikasi Next.js App Router untuk berbagi snippet kode.

## Login dan deploy

- Pengguna bisa membuat akun lewat tab **Daftar**, lalu masuk dengan username dan password.
- Tidak perlu membuat/bind KV namespace.
- Tidak perlu mengisi environment variable.
- Tidak perlu konfigurasi Google Login; tombol Google otomatis tidak muncul sampai Google Client ID dikonfigurasi (opsional).
- Deploy project sebagai aplikasi Next.js di EdgeOne Pages.

Build lokal:
```bash
npm install
npm run build
```

## Fitur

- Daftar dan login dengan username + password
- Membuat, mengedit, dan menghapus snippet
- Menyalin kode, suka, tag, dan pilihan bahasa
- Pencarian berdasarkan judul, bahasa, tag, penulis, dan isi kode
- Profil dengan bio, foto profil, dan banner
- Panel admin untuk moderasi

## Penting tentang penyimpanan

Versi tanpa binding ini menyimpan data di memori server agar bisa berjalan tanpa setup tambahan. Akun pengguna biasa, snippet, dan gambar **bisa hilang saat instance server restart atau project di-deploy ulang**. Pada hosting serverless/edge, memori juga tidak dijamin dibagi antar-instance. Tanpa database atau storage persisten, login dan data tidak dapat dijamin bertahan.

## Admin

Konfigurasi akun admin dan session secret berada di `server/config.js`. Password admin disimpan sebagai hash PBKDF2. Untuk mengganti password, jalankan:
```bash
node scripts/hash.mjs "password-baru-yang-panjang"
```
Lalu tempel hasil hash ke `ADMIN_PASS` di `server/config.js`. Ganti `SESSION_SECRET` dengan string acak sebelum penggunaan publik.

Jangan menyimpan password plaintext atau kredensial rahasia di repository publik.

## Fitur tambahan (versi UI+)
- **Jelajahi tag** (`/tags`): tag terpopuler, jumlah snippet per tag, dan pencarian tag.
- **Developer Tools** (`/tools`): format JSON, URL encode/decode, Base64 encode/decode, dan nomor baris. Pemrosesan berlangsung di browser.
- Menu hamburger kini memuat shortcut ke Jelajahi tag dan Developer Tools.

## SnipHub Plus — fitur lanjutan
- **Style Studio** (`/style`): 7 tema (Dark Minimalist sebagai tema utama, Glassmorphism, Neo-brutalism, Neumorphism, Cyberpunk, Forest Terminal, Paper Light). Pilihan tersimpan di browser.
- **Galeri Coding** (`/gallery`): 7 visual terkait coding dan developer workspace.
- **Koleksi** (`/collections`): bookmark snippet tersimpan secara lokal di browser.
- **Raw source endpoint**: setiap snippet memiliki URL ` /api/snippets/<id>/raw ` yang mengembalikan isi kode sebagai teks biasa.
- **Developer Tools tambahan**: trim whitespace, urutkan baris, hapus baris duplikat, balik teks, HTML escape/unescape, regex tester, dan konversi timestamp.

Catatan endpoint: endpoint raw hanya mengembalikan kode dari snippet yang dapat dibaca API aplikasi. Uji setelah deploy karena penyimpanan tanpa database persisten bisa membuat snippet tidak tersedia setelah restart.


## Yann Portfolio-inspired UI refresh
- Global horizontal album of seven coding/source-code images appears on all authenticated pages.
- Navigation dropdown now expands in document flow rather than floating over the profile/editor, avoiding overlapping text and cards.
- Increased vertical rhythm, card padding, form-label spacing, paragraph line-height and mobile spacing.
- Image cards use subtle hover zoom; reduced-motion preference is respected.
- Images load from Unsplash over the network; online image loading is required.
