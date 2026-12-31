'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Icon from '../../components/Icon';
import { api } from '../../lib/client';
import { useApp } from '../../components/Providers';

export default function TagsPage() {
  const { toast } = useApp();
  const [items,setItems] = useState([]);
  const [q,setQ] = useState('');
  useEffect(()=>{ api('snippets?sort=top').then(d=>setItems(d.items||[])).catch(e=>toast(e.message,true)); },[toast]);
  const tags = useMemo(()=>{
    const counts = new Map();
    items.forEach(s=>(s.tags||[]).forEach(t=>counts.set(t,(counts.get(t)||0)+1)));
    return [...counts.entries()].sort((a,b)=>b[1]-a[1]).filter(([t])=>t.includes(q.trim().toLowerCase()));
  },[items,q]);
  return <div className="stack">
    <div><h1>Jelajahi tag</h1><p className="mute">Temukan snippet berdasarkan topik dan teknologi.</p></div>
    <label className="field"><Icon name="search" size={18}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Cari tag…" aria-label="Cari tag"/></label>
    <div className="row between"><span className="small mute">{tags.length} tag ditemukan</span><span className="small mute">Terpopuler dulu</span></div>
    {tags.length ? <div className="tag-grid">{tags.map(([tag,count])=><Link key={tag} className="card tag-tile" href={'/?q='+encodeURIComponent(tag)}><span className="chip hi">#{tag}</span><span className="small mute">{count} snippet</span><Icon name="arrow-up-right" size={16}/></Link>)}</div> : <div className="card empty">{items.length?'Tag tidak ditemukan.':'Belum ada tag. Coba buat snippet dengan tag!'}</div>}
    <Link className="btn" href="/new"><Icon name="plus" size={16}/> Bagikan snippet</Link>
  </div>;
}
