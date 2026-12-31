'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useApp } from '../../components/Providers';
import Avatar from '../../components/Avatar';
import Icon from '../../components/Icon';
import { api, timeAgo } from '../../lib/client';

function Detail() {
  const id = useSearchParams().get('id');
  const router = useRouter();
  const { toast } = useApp();
  const [d, setD] = useState(null);
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(0);
  const [saved, setSaved] = useState(false);
  useEffect(() => { if (!id) return; try { setSaved((JSON.parse(localStorage.getItem('sniphub-saved') || '[]')).includes(id)); } catch {} }, [id]);
  function toggleSaved() { try { const arr = JSON.parse(localStorage.getItem('sniphub-saved') || '[]'); const next = arr.includes(s.id) ? arr.filter(x => x !== s.id) : [...arr, s.id]; localStorage.setItem('sniphub-saved', JSON.stringify(next)); setSaved(next.includes(s.id)); toast(next.includes(s.id) ? 'Snippet disimpan ke koleksi' : 'Snippet dihapus dari koleksi'); } catch { toast('Tidak bisa menyimpan koleksi', true); } }

  useEffect(() => {
    if (!id) return router.replace('/');
    api('snippets/' + id)
      .then((r) => {
        setD(r);
        setLiked(r.snippet.liked);
        setLikes(r.snippet.likes);
      })
      .catch((e) => {
        toast(e.message, true);
        router.replace('/');
      });
  }, [id, router, toast]);

  if (!d) return <div className="empty">Memuat…</div>;
  const s = d.snippet;
  const lines = s.code.replace(/\n$/, '').split('\n');

  async function copy() {
    try {
      await navigator.clipboard.writeText(s.code);
      toast('Kode disalin');
    } catch {
      toast('Gagal menyalin — salin manual', true);
    }
  }
  async function like() {
    try {
      const r = await api(`snippets/${s.id}/like`, { method: 'POST', body: {} });
      setLiked(r.liked);
      setLikes(r.likes);
    } catch (e) {
      toast(e.message, true);
    }
  }
  async function del() {
    if (!window.confirm('Hapus snippet ini secara permanen?')) return;
    try {
      await api('snippets/' + s.id, { method: 'DELETE' });
      toast('Snippet dihapus');
      router.replace('/');
    } catch (e) {
      toast(e.message, true);
    }
  }

  return (
    <div className="stack">
      <div className="card stack">
        <div>
          <h1 style={{ fontSize: 22, overflowWrap: 'anywhere' }}>{s.title}</h1>
          <Link href={`/u?name=${s.author.username}`} className="row" style={{ marginTop: 12 }}>
            <Avatar user={s.author} size={32} />
            <span className="small">@{s.author.username} <span className="mute">· {timeAgo(s.createdAt)}</span></span>
          </Link>
        </div>
        {s.desc ? <p className="mute" style={{ overflowWrap: 'anywhere' }}>{s.desc}</p> : null}
        <div className="meta" style={{ marginTop: 0 }}>
          <span className="chip hi m">{s.lang}</span>
          {s.tags.map((t) => <span key={t} className="chip">#{t}</span>)}
        </div>
        <div className="codebox">
          <pre>
            <span className="ln" aria-hidden="true">{lines.map((_, i) => i + 1).join('\n')}</span>
            <code>{s.code}</code>
          </pre>
        </div>
        <button className="go" onClick={copy}><Icon name="copy" size={18} /> Salin kode</button>
        <div className="endpoint-box"><span className="small mute">Raw source endpoint</span><code>{typeof window !== 'undefined' ? `${window.location.origin}/api/snippets/${s.id}/raw` : `/api/snippets/${s.id}/raw`}</code><div className="row wrapf"><button className="btn sm" onClick={() => navigator.clipboard?.writeText(`${window.location.origin}/api/snippets/${s.id}/raw`)}><Icon name="copy" size={14}/> Salin endpoint</button><a className="btn sm" href={`/api/snippets/${s.id}/raw`} target="_blank" rel="noreferrer"><Icon name="external-link" size={14}/> Lihat raw code</a></div></div>
        <div className="row wrapf">
          <button className={'btn' + (saved ? ' on' : '')} onClick={toggleSaved}><Icon name="bookmark" size={16} fill={saved}/> {saved ? 'Tersimpan' : 'Simpan'}</button>
          <button className={'btn' + (liked ? ' on' : '')} onClick={like}><Icon name="heart" size={16} fill={liked} /> {likes}</button>
          {d.canEdit ? <Link className="btn" href={`/new?id=${s.id}`}><Icon name="edit" size={16} /> Edit</Link> : null}
          {d.canDelete ? <button className="btn bad" onClick={del}><Icon name="trash" size={16} /> Hapus</button> : null}
        </div>
      </div>
    </div>
  );
}

export default function SnippetPage() {
  return (
    <Suspense fallback={<div className="empty">Memuat…</div>}>
      <Detail />
    </Suspense>
  );
}
