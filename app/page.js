'use client';
import { useEffect, useState } from 'react';
import { useApp } from '../components/Providers';
import SnippetCard from '../components/SnippetCard';
import Icon from '../components/Icon';
import { api, QUICK_LANGS } from '../lib/client';

export default function Home() {
  const { toast } = useApp();
  const [q, setQ] = useState('');
  const [lang, setLang] = useState('');
  const [sort, setSort] = useState('new');
  const [items, setItems] = useState(null);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let alive = true;
    const t = setTimeout(async () => {
      try {
        const p = new URLSearchParams({ sort });
        if (q.trim()) p.set('q', q.trim());
        if (lang) p.set('lang', lang);
        const d = await api('snippets?' + p);
        if (alive) {
          setItems(d.items);
          setTotal(d.total);
        }
      } catch (e) {
        toast(e.message, true);
      }
    }, 250);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [q, lang, sort, toast]);

  return (
    <div className="stack">
      <div className="hero">
        <h1 aria-label="Kode bagus pantas dibagikan">{['Kode', 'bagus', 'pantas', 'dibagikan.'].map((w, i) => <span key={w} style={{ '--w': i }}>{w}&nbsp;</span>)}</h1>
        <p>Cari snippet lewat judul, bahasa, tag, penulis, atau isi kode. Salin, simpan, lalu pakai.</p>
      </div>
      <label className="field big">
        <Icon name="search" size={20} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="cari: scraper axios…" aria-label="Cari snippet" />
      </label>
      <div className="hscroll">
        <button className={'chip' + (lang === '' ? ' hi' : '')} onClick={() => setLang('')}>Semua</button>
        {QUICK_LANGS.map((l) => (
          <button key={l} className={'chip' + (lang === l ? ' hi' : '')} onClick={() => setLang(lang === l ? '' : l)}>{l}</button>
        ))}
      </div>
      <div className="row between">
        <span className="small mute">{items ? `${total} snippet` : 'Memuat…'}</span>
        <div className="row" style={{ gap: 6 }}>
          <button className={'chip' + (sort === 'new' ? ' hi' : '')} style={{ border: 0 }} onClick={() => setSort('new')}>Terbaru</button>
          <button className={'chip' + (sort === 'top' ? ' hi' : '')} style={{ border: 0 }} onClick={() => setSort('top')}>Populer</button>
        </div>
      </div>
      {items && items.length === 0 ? (
        <div className="card empty">Belum ada snippet yang cocok.<br />Jadilah yang pertama membagikannya!</div>
      ) : null}
      <div className="feed">
        {(items || []).map((s, i) => (
          <SnippetCard key={s.id} s={s} i={i} />
        ))}
      </div>
    </div>
  );
}
