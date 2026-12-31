'use client';
import Icon from '../../components/Icon';
import Link from 'next/link';
import { useApp } from '../../components/Providers';

const styles = [
  { id: 'dark-minimalist', name: 'Dark Minimalist', desc: 'Premium SaaS: gelap, tenang, fokus pada kode.', tag: 'DEFAULT' },
  { id: 'glassmorphism', name: 'Glassmorphism', desc: 'Kaca buram berlapis dengan cahaya biru dan violet.', tag: 'GLASS' },
  { id: 'neobrutalism', name: 'Neo-brutalism', desc: 'Garis tebal, bayangan keras, warna berani.', tag: 'BOLD' },
];

export default function StylePage() {
  const { theme, setTheme } = useApp();
  return (
    <div className="stack style-page">
      <div>
        <h1>Style Studio</h1>
        <p className="mute">Pilih tampilan SnipHub. Pilihan tersimpan di perangkat ini.</p>
      </div>
      <div className="style-grid">
        {styles.map((s, i) => (
          <button key={s.id} style={{ '--i': i }} className={'style-card style-' + s.id + (theme === s.id ? ' selected' : '')} onClick={() => setTheme(s.id)}>
            <div className="style-preview"><span /><span /><span /><i /></div>
            <div className="row between"><strong>{s.name}</strong><span className="chip">{s.tag}</span></div>
            <p>{s.desc}</p>
            <div className="row between">
              <span className="small mute">{theme === s.id ? 'Sedang digunakan' : 'Pakai tema'}</span>
              <Icon name={theme === s.id ? 'check-circle' : 'arrow-up-right'} size={17} />
            </div>
          </button>
        ))}
      </div>
      <div className="row wrapf">
        <button className="btn" onClick={() => setTheme('dark-minimalist')}><Icon name="rotate-ccw" size={16} /> Reset ke Dark</button>
        <Link className="btn" href="/gallery"><Icon name="image" size={16} /> Galeri coding</Link>
      </div>
    </div>
  );
}
