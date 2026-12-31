'use client';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../components/Providers';
import { api } from '../../lib/client';

export default function Login() {
  const { refresh, toast } = useApp();
  const [mode, setMode] = useState('login');
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const gbtn = useRef(null);

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      if (mode === 'login') await api('auth/login', { method: 'POST', body: { id, password: pw } });
      else await api('auth/register', { method: 'POST', body: { username: id, password: pw } });
      await refresh();
    } catch (err) {
      setError(err.message);
      setShake(true);
      setTimeout(() => setShake(false), 450);
    }
    setBusy(false);
  }

  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        const { googleClientId } = await api('config');
        if (!googleClientId || dead) return;
        await new Promise((res, rej) => {
          if (window.google && window.google.accounts) return res();
          const s = document.createElement('script');
          s.src = 'https://accounts.google.com/gsi/client';
          s.async = true;
          s.onload = res;
          s.onerror = rej;
          document.head.appendChild(s);
        });
        if (dead || !gbtn.current) return;
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: async (resp) => {
            try {
              await api('auth/google', { method: 'POST', body: { credential: resp.credential } });
              await refresh();
            } catch (err) {
              toast(err.message, true);
            }
          },
        });
        window.google.accounts.id.renderButton(gbtn.current, { theme: 'filled_black', shape: 'pill', size: 'large', text: 'continue_with', width: 300 });
      } catch {}
    })();
    return () => {
      dead = true;
    };
  }, [refresh, toast]);

  return (
    <div className="stack" style={{ maxWidth: 440, margin: '12px auto 0' }}>
      <div>
        <h1>{mode === 'login' ? 'Masuk ke SnipHub' : 'Buat akun'}</h1>
        <p className="mute">Login dulu untuk melihat dan membagikan snippet.</p>
      </div>
      <form className="card stack" onSubmit={submit} noValidate>
        <div className="tabs" role="tablist">
          <button type="button" className={mode === 'login' ? 'on' : ''} onClick={() => { setMode('login'); setError(''); }}>Masuk</button>
          <button type="button" className={mode === 'register' ? 'on' : ''} onClick={() => { setMode('register'); setError(''); }}>Daftar</button>
        </div>
        <div>
          <label className="lbl" htmlFor="id">{mode === 'login' ? 'Username atau email' : 'Username'}</label>
          <div className={'field' + (shake ? ' sh' : '')}>
            <input id="id" value={id} onChange={(e) => setId(e.target.value)} autoCapitalize="none" autoCorrect="off" autoComplete="username" placeholder={mode === 'login' ? 'username / email' : 'huruf kecil, angka, _'} />
          </div>
        </div>
        <div>
          <label className="lbl" htmlFor="pw">Password</label>
          <div className={'field' + (shake ? ' sh' : '')}>
            <input id="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder={mode === 'register' ? 'minimal 8 karakter' : '••••••••'} />
          </div>
        </div>
        {error ? <p className="err" role="alert">{error}</p> : null}
        <button className="go" disabled={busy}>
          {busy ? <span className="sp" /> : null}
          {mode === 'login' ? 'Masuk' : 'Daftar'}
        </button>
        <div className="divider" />
        <div ref={gbtn} style={{ display: 'flex', justifyContent: 'center', minHeight: 4 }} />
      </form>
    </div>
  );
}
