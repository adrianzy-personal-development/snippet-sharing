'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useApp } from '../../components/Providers';
import { api, LANGS } from '../../lib/client';

function Editor() {
  const router = useRouter();
  const editId = useSearchParams().get('id');
  const { toast } = useApp();
  const [f, setF] = useState({ title: '', lang: 'javascript', tags: '', desc: '', code: '' });
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(!!editId);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    if (!editId) return;
    api('snippets/' + editId)
      .then((d) => {
        if (!d.canEdit) throw new Error('Bukan snippet milikmu');
        const s = d.snippet;
        setF({ title: s.title, lang: s.lang, tags: s.tags.join(', '), desc: s.desc, code: s.code });
        setLoading(false);
      })
      .catch((e) => {
        toast(e.message, true);
        router.replace('/');
      });
  }, [editId, router, toast]);

  async function save(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const d = await api(editId ? 'snippets/' + editId : 'snippets', { method: editId ? 'PUT' : 'POST', body: f });
      toast(editId ? 'Snippet diperbarui' : 'Snippet dipublikasikan');
      router.push('/s?id=' + d.id);
    } catch (err) {
      toast(err.message, true);
      setBusy(false);
    }
  }

  if (loading) return <div className="empty">Memuat…</div>;
  return (
    <form className="stack" onSubmit={save}>
      <h1>{editId ? 'Edit snippet' : 'Bagikan snippet'}</h1>
      <div className="card stack">
        <div>
          <label className="lbl" htmlFor="t">Judul</label>
          <div className="field"><input id="t" value={f.title} onChange={set('title')} maxLength={100} placeholder="mis. Scraper judul berita dengan axios" /></div>
        </div>
        <div className="grid2">
          <div>
            <label className="lbl" htmlFor="l">Bahasa</label>
            <div className="field"><select id="l" value={f.lang} onChange={set('lang')}>{LANGS.map((l) => <option key={l}>{l}</option>)}</select></div>
          </div>
          <div>
            <label className="lbl" htmlFor="g">Tag (pisahkan koma)</label>
            <div className="field"><input id="g" value={f.tags} onChange={set('tags')} placeholder="scraper, http" /></div>
          </div>
        </div>
        <div>
          <label className="lbl" htmlFor="d">Deskripsi (opsional)</label>
          <div className="field"><textarea id="d" value={f.desc} onChange={set('desc')} maxLength={500} placeholder="Apa fungsi kode ini?" style={{ minHeight: 80 }} /></div>
        </div>
        <div>
          <div className="row between wrapf">
            <label className="lbl" htmlFor="c">Kode</label>
            <div className="editor-tools">
              <button type="button" className="tool-btn" onClick={() => setF({ ...f, code: f.code ? f.code.replace(/\\t/g, '  ') : f.code })}>Tab → spasi</button>
              <button type="button" className="tool-btn" onClick={() => setF({ ...f, code: '' })}>Bersihkan</button>
            </div>
          </div>
          <div className="field code"><textarea id="c" value={f.code} onChange={set('code')} spellCheck={false} autoCapitalize="none" autoCorrect="off" placeholder="// tempel kodemu di sini" /></div>
          <div className="editor-stats">
            <span>{f.code.length.toLocaleString('id-ID')} karakter · {f.code ? f.code.split('\\n').length : 1} baris</span>
            <span>{f.code.trim() ? 'Kode siap dipublikasikan' : 'Tempel kode untuk mulai'}</span>
          </div>
        </div>
        <button className="go" disabled={busy}>{busy ? <span className="sp" /> : null}{editId ? 'Simpan perubahan' : 'Publikasikan'}</button>
      </div>
    </form>
  );
}

export default function NewPage() {
  return (
    <Suspense fallback={<div className="empty">Memuat…</div>}>
      <Editor />
    </Suspense>
  );
}
