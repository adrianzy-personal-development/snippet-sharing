'use client';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../components/Providers';
import ProfileHead from '../../components/ProfileHead';
import SnippetCard from '../../components/SnippetCard';
import Icon from '../../components/Icon';
import { api, resizeImage } from '../../lib/client';

export default function Profile() {
  const { user, setUser, toast, logout } = useApp();
  const [name, setName] = useState(user.username);
  const [bio, setBio] = useState(user.bio || '');
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState(null);
  const avRef = useRef(null);
  const bnRef = useRef(null);

  useEffect(() => {
    api('snippets?author=' + encodeURIComponent(user.username)).then((d) => setItems(d.items)).catch(() => setItems([]));
  }, [user.username]);

  async function upload(kind, file) {
    if (!file) return;
    try {
      const dataUrl = kind === 'avatar' ? await resizeImage(file, 256, 256, 0.85) : await resizeImage(file, 1200, 375, 0.8);
      const d = await api('me/' + kind, { method: 'PUT', body: { dataUrl } });
      setUser(d.user);
      toast(kind === 'avatar' ? 'Foto profil diperbarui' : 'Banner diperbarui');
    } catch (e) {
      toast(e.message, true);
    }
  }
  async function remove(kind) {
    try {
      const d = await api('me/' + kind, { method: 'PUT', body: { dataUrl: null } });
      setUser(d.user);
      toast('Gambar dihapus');
    } catch (e) {
      toast(e.message, true);
    }
  }
  async function save(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const d = await api('me', { method: 'PATCH', body: { username: name, bio } });
      setUser(d.user);
      setName(d.user.username);
      toast('Profil disimpan');
    } catch (err) {
      toast(err.message, true);
    }
    setBusy(false);
  }

  const pick = (ref, kind) => (
    <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => { upload(kind, e.target.files[0]); e.target.value = ''; }} />
  );

  return (
    <div className="stack">
      <ProfileHead
        user={user}
        bannerAction={
          <button type="button" className="pbtn" onClick={() => bnRef.current.click()}><Icon name="image" size={14} /> Ubah banner</button>
        }
      >
        <div className="row wrapf" style={{ padding: '20px 12px 8px', gap: 12 }}>
          <button type="button" className="btn sm" onClick={() => avRef.current.click()}><Icon name="image" size={14} /> Ganti foto</button>
          {user.av ? <button type="button" className="btn sm bad" onClick={() => remove('avatar')}>Hapus foto</button> : null}
          {user.bn ? <button type="button" className="btn sm bad" onClick={() => remove('banner')}>Hapus banner</button> : null}
        </div>
      </ProfileHead>
      {pick(avRef, 'avatar')}
      {pick(bnRef, 'banner')}

      <form className="card stack" onSubmit={save}>
        <h3>Edit profil</h3>
        <div>
          <label className="lbl" htmlFor="un">Username</label>
          <div className="field"><input id="un" value={name} onChange={(e) => setName(e.target.value.toLowerCase())} autoCapitalize="none" autoCorrect="off" maxLength={20} /></div>
        </div>
        <div>
          <label className="lbl" htmlFor="bio">Bio</label>
          <div className="field"><textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={160} style={{ minHeight: 80 }} placeholder="Ceritakan sedikit tentangmu" /></div>
        </div>
        {user.email ? <p className="small mute">Email: {user.email}</p> : null}
        <button className="go" disabled={busy}>{busy ? <span className="sp" /> : null}Simpan profil</button>
      </form>

      <h3 style={{ marginTop: 6 }}>Snippet saya <span className="badge">{items ? items.length : '…'}</span></h3>
      {items && items.length === 0 ? <div className="card empty">Kamu belum membagikan snippet.</div> : null}
      {(items || []).map((s) => <SnippetCard key={s.id} s={s} />)}
      <button className="btn bad" style={{ alignSelf: 'flex-start' }} onClick={logout}><Icon name="logout" size={16} /> Keluar</button>
    </div>
  );
}
