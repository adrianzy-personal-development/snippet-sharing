'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '../../components/Providers';
import Avatar from '../../components/Avatar';
import Icon from '../../components/Icon';
import { api, timeAgo } from '../../lib/client';

export default function Admin() {
  const { user, toast } = useApp();
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [snips, setSnips] = useState([]);

  const load = useCallback(async () => {
    try {
      const [s, u, n] = await Promise.all([api('admin/stats'), api('admin/users'), api('snippets?sort=new')]);
      setStats(s);
      setUsers(u.users);
      setSnips(n.items);
    } catch (e) {
      toast(e.message, true);
    }
  }, [toast]);

  useEffect(() => {
    if (!user.admin) {
      router.replace('/');
      return;
    }
    load();
  }, [user.admin, router, load]);

  if (!user.admin) return null;

  async function ban(u) {
    try {
      await api(`admin/users/${u.id}/ban`, { method: 'POST', body: { banned: !u.banned } });
      toast(u.banned ? 'Blokir dibuka' : 'Pengguna diblokir');
      load();
    } catch (e) {
      toast(e.message, true);
    }
  }
  async function delUser(u) {
    if (!window.confirm(`Hapus @${u.username} beserta semua snippet-nya?`)) return;
    try {
      await api('admin/users/' + u.id, { method: 'DELETE' });
      toast('Pengguna dihapus');
      load();
    } catch (e) {
      toast(e.message, true);
    }
  }
  async function delSnip(s) {
    if (!window.confirm(`Hapus snippet "${s.title}"?`)) return;
    try {
      await api('snippets/' + s.id, { method: 'DELETE' });
      toast('Snippet dihapus');
      load();
    } catch (e) {
      toast(e.message, true);
    }
  }

  return (
    <div className="stack">
      <h1>Panel admin</h1>
      <div className="grid2">
        <div className="stat"><span className="small mute">Pengguna</span><b>{stats ? stats.users : '–'}</b></div>
        <div className="stat"><span className="small mute">Snippet</span><b>{stats ? stats.snippets : '–'}</b></div>
      </div>

      <div className="card stack">
        <h3>Pengguna</h3>
        {users.map((u) => (
          <div key={u.id} className="row" style={{ alignItems: 'center' }}>
            <Avatar user={u} size={40} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <Link href={`/u?name=${u.username}`} className="d" style={{ fontWeight: 600 }}>@{u.username}</Link>
              <div className="small mute" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.email || u.provider} · {timeAgo(u.createdAt)}</div>
            </div>
            {u.admin ? <span className="chip hi">admin</span> : (
              <>
                <button className={'btn sm' + (u.banned ? ' on' : '')} onClick={() => ban(u)} aria-label={u.banned ? 'Buka blokir' : 'Blokir'}><Icon name="ban" size={14} />{u.banned ? 'Buka' : 'Blokir'}</button>
                <button className="btn sm bad" onClick={() => delUser(u)} aria-label="Hapus pengguna"><Icon name="trash" size={14} /></button>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="card stack">
        <h3>Snippet terbaru</h3>
        {snips.length === 0 ? <p className="mute">Belum ada snippet.</p> : null}
        {snips.map((s) => (
          <div key={s.id} className="row">
            <div style={{ flex: 1, minWidth: 0 }}>
              <Link href={`/s?id=${s.id}`} className="d" style={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{s.title}</Link>
              <div className="small mute">@{s.author} · {s.lang} · {timeAgo(s.createdAt)}</div>
            </div>
            <button className="btn sm bad" onClick={() => delSnip(s)} aria-label="Hapus snippet"><Icon name="trash" size={14} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
