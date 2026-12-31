'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { api } from '../lib/client';
import Icon from './Icon';
import { IMAGES, imgUrl, THEMES } from '../lib/images';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const DOCK = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/tags', label: 'Tag', icon: 'hash' },
  { href: '/new', label: 'Buat', icon: 'plus' },
  { href: '/tools', label: 'Tools', icon: 'terminal' },
];
const MORE = [
  { href: '/profile', label: 'Profil', icon: 'user' },
  { href: '/collections', label: 'Koleksi', icon: 'bookmark' },
  { href: '/gallery', label: 'Galeri', icon: 'image' },
  { href: '/style', label: 'Style', icon: 'palette' },
  { href: '/about', label: 'Tentang', icon: 'info' },
];

function Album() {
  return (
    <section className="album" aria-label="Album visual coding">
      <h2>Dari meja developer</h2>
      <div className="alb-grid">
        {IMAGES.map((im) => (
          <Link href="/gallery" key={im.id} aria-label={`Buka galeri: ${im.title}`}>
            <img src={imgUrl(im, 800)} alt={im.alt} loading="lazy" decoding="async" />
            <span>{im.title}<small>{im.sub}</small></span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function Providers({ children }) {
  const router = useRouter();
  const path = (usePathname() || '/').replace(/\/$/, '') || '/';
  const [user, setUser] = useState(undefined); // undefined = memuat, null = belum login
  const [menu, setMenu] = useState(false);
  const [theme, setThemeState] = useState('dark-minimalist');
  const [scrolled, setScrolled] = useState(false);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  const refresh = useCallback(async () => {
    try {
      const d = await api('me');
      setUser(d.user);
      return d.user;
    } catch {
      setUser(null);
      return null;
    }
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    let t = 'dark-minimalist';
    try { t = localStorage.getItem('sniphub-style') || t; } catch {}
    if (!THEMES.some((x) => x.id === t)) t = 'dark-minimalist';
    setThemeState(t);
    document.documentElement.dataset.theme = t;
    const onScroll = () => setScrolled(window.scrollY > 12);
    const onMove = (e) => {
      const c = e.target.closest && e.target.closest('.card');
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', e.clientX - r.left + 'px');
      c.style.setProperty('--my', e.clientY - r.top + 'px');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); document.removeEventListener('pointermove', onMove); };
  }, []);
  const setTheme = useCallback((id) => {
    setThemeState(id);
    document.documentElement.dataset.theme = id;
    try { localStorage.setItem('sniphub-style', id); } catch {}
  }, []);
  const cycleTheme = () => setTheme(THEMES[(THEMES.findIndex((x) => x.id === theme) + 1) % THEMES.length].id);

  const toast = useCallback((msg, error = false) => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, msg, error }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api('auth/logout', { method: 'POST', body: {} });
    } catch {}
    setUser(null);
    setMenu(false);
    router.replace('/login');
  }, [router]);

  const onLogin = path === '/login';
  useEffect(() => {
    if (user === undefined) return;
    if (!user && !onLogin) router.replace('/login');
    if (user && onLogin) router.replace('/');
  }, [user, onLogin, router]);
  useEffect(() => setMenu(false), [path]);

  const ready = user !== undefined;
  const show = ready && (onLogin ? !user : !!user);
  let navIdx = DOCK.findIndex((n) => n.href === path);
  if (navIdx < 0) navIdx = path === '/s' || path === '/u' ? 0 : MORE.some((m) => m.href === path) || path === '/admin' ? 4 : -1;
  if (menu) navIdx = 4;

  return (
    <Ctx.Provider value={{ user, refresh, setUser, toast, logout, theme, setTheme }}>
      <div id="ig" className={ready ? 'out' : ''} aria-hidden={ready}>
        <div className="igb"><i /></div>
      </div>
      <div className="bg" aria-hidden="true"><i /><i /><i /></div>
      <div className="app">
        {user ? <div className="ticker" aria-hidden="true"><span>{'SHIP LOUD ✦ BUILD BOLD ✦ SHARE CODE ✦ COPY & RUN ✦ '.repeat(8)}</span></div> : null}
        <header className={scrolled ? 'scrolled' : ''}>
          <div className="hd">
            <Link href="/" className="logo">
              <span className="sq"><Icon name="code" size={18} /></span>
              SnipHub
            </Link>
            {user ? (
              <button className="ib theme-btn" key={theme} aria-label="Ganti tema" title={THEMES.find((x) => x.id === theme)?.name} onClick={cycleTheme}>
                <Icon name="palette" size={18} />
              </button>
            ) : null}
          </div>
        </header>

        <main>
          <div className="wrap">{show ? <div key={path} className="page">{children}<Album /></div> : null}</div>
        </main>

        {user ? (
          <>
            <div className={'sheet' + (menu ? ' open' : '')} aria-hidden={!menu}>
              <div className="scrim" onClick={() => setMenu(false)} />
              <nav>
                {MORE.map((n, i) => (
                  <Link key={n.href} href={n.href} style={{ '--i': i }} tabIndex={menu ? 0 : -1}><Icon name={n.icon} size={22} />{n.label}</Link>
                ))}
                {user.admin ? <Link href="/admin" style={{ '--i': MORE.length }} tabIndex={menu ? 0 : -1}><Icon name="shield" size={22} />Admin</Link> : null}
                <button onClick={logout} className="out" style={{ '--i': MORE.length + 1 }} tabIndex={menu ? 0 : -1}><Icon name="logout" size={22} />Keluar</button>
              </nav>
            </div>
            <div className="bn">
              <div>
                <span className="ind" style={{ transform: `translateX(${Math.max(navIdx, 0) * 100}%)`, opacity: navIdx < 0 ? 0 : 1 }} />
                {DOCK.map((n, i) => (
                  <Link key={n.href} href={n.href} className={i === navIdx ? 'on' : ''}>
                    <Icon name={n.icon} size={22} />
                    {n.label}
                  </Link>
                ))}
                <button className={'nb' + (navIdx === 4 ? ' on' : '')} aria-expanded={menu} onClick={() => setMenu(!menu)}>
                  <Icon name={menu ? 'plus' : 'grid'} size={22} />
                  Menu
                </button>
              </div>
            </div>
          </>
        ) : null}
      </div>
      <div className="toasts" role="status">
        {toasts.map((t) => (
          <div key={t.id} className={'t' + (t.error ? ' e' : '')}><i />{t.msg}</div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
