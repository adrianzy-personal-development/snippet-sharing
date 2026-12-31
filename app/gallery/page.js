'use client';
import Link from 'next/link';
import { IMAGES, imgUrl } from '../../lib/images';

export default function Gallery() {
  return (
    <div className="stack">
      <div>
        <h1>Galeri Coding</h1>
        <p className="mute">5 visual bertema coding dan workspace, dimuat dari Unsplash. Untuk aset offline, unduh dan simpan lokal setelah memeriksa lisensinya.</p>
      </div>
      <div className="gallery-grid">
        {IMAGES.map((im, i) => (
          <article className="card gallery-card" key={im.id} style={{ '--i': i }}>
            <img src={imgUrl(im, 1000)} alt={im.alt} loading="lazy" />
            <div className="gallery-copy">
              <h3>{im.title}</h3>
              <p className="mute">{im.sub}</p>
              <button className="btn sm" onClick={() => navigator.clipboard?.writeText(imgUrl(im, 1000))}>Salin URL gambar</button>
            </div>
          </article>
        ))}
      </div>
      <Link href="/new" className="go">Bagikan snippet</Link>
    </div>
  );
}
