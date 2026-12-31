'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import Icon from '../../components/Icon';
import { useApp } from '../../components/Providers';

export default function ToolsPage() {
  const { toast } = useApp();
  const [mode, setMode] = useState('json');
  const [input, setInput] = useState('');
  const output = useMemo(() => {
    try {
      if (!input) return '';
      if (mode === 'json') return JSON.stringify(JSON.parse(input), null, 2);
      if (mode === 'url-encode') return encodeURIComponent(input);
      if (mode === 'url-decode') return decodeURIComponent(input);
      if (mode === 'base64-encode') return btoa(unescape(encodeURIComponent(input)));
      if (mode === 'base64-decode') return decodeURIComponent(escape(atob(input)));
      if (mode === 'lines') return input.split(/\r?\n/).map((x, i) => `${String(i + 1).padStart(3, ' ')}  ${x}`).join('\n');
      if (mode === 'trim') return input.split(/\r?\n/).map(x => x.trim()).join('\n').trim();
      if (mode === 'sort-lines') return input.split(/\r?\n/).sort((a,b)=>a.localeCompare(b)).join('\n');
      if (mode === 'unique-lines') return [...new Set(input.split(/\r?\n/))].join('\n');
      if (mode === 'reverse') return [...input].reverse().join('');
      if (mode === 'html-escape') return input.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
      if (mode === 'html-unescape') return input.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
      if (mode === 'regex') { const m = input.match(/^\/(.*)\/([gimsuy]*)\n([\s\S]*)$/); if (!m) return 'Format: /pattern/flags lalu baris baru kemudian teks'; const re = new RegExp(m[1],m[2]); return [...m[3].matchAll(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags+'g'))].map(x=>`${x[0]} (index ${x.index})`).join('\n') || 'Tidak ada kecocokan'; }
      if (mode === 'timestamp') { const n=Number(input.trim()); const d=new Date(n < 1e12 ? n*1000 : n); if (Number.isNaN(d.getTime())) throw new Error('Timestamp tidak valid'); return d.toISOString(); }
      return input;
    } catch (e) {
      return `Error: ${e.message}`;
    }
  }, [input, mode]);
  async function copy() {
    try { await navigator.clipboard.writeText(output); toast('Hasil disalin'); }
    catch { toast('Tidak bisa menyalin hasil', true); }
  }
  const modes = [
    ['json','Format JSON'],['url-encode','URL Encode'],['url-decode','URL Decode'],
    ['base64-encode','Base64 Encode'],['base64-decode','Base64 Decode'],['lines','Nomor baris'],['trim','Trim whitespace'],['sort-lines','Urutkan baris'],['unique-lines','Hapus baris duplikat'],['reverse','Balik teks'],['html-escape','HTML Escape'],['html-unescape','HTML Unescape'],['regex','Regex tester'],['timestamp','Timestamp → tanggal']
  ];
  return <div className="stack">
    <div>
      <h1>Developer Tools</h1>
      <p className="mute">Alat kecil buat bantu kerja coding — proses langsung di browser.</p>
    </div>
    <div className="hscroll">{modes.map(([id,label]) => <button key={id} className={'chip'+(mode===id?' hi':'')} onClick={()=>setMode(id)}>{label}</button>)}</div>
    <div className="card stack">
      <label className="lbl" htmlFor="tool-input">Input</label>
      <div className="field code"><textarea id="tool-input" value={input} onChange={e=>setInput(e.target.value)} placeholder={mode==='json' ? '{\n  "hello": "world"\n}' : mode==='regex' ? '/\\d+/g\ncontoh 123 dan 456' : mode==='timestamp' ? '1720000000' : 'Tempel teks di sini…'} spellCheck={false} /></div>
      <div className="row between wrapf">
        <span className="small mute">{input.length.toLocaleString('id-ID')} karakter</span>
        <button className="btn sm" onClick={()=>setInput('')}>Bersihkan</button>
      </div>
    </div>
    <div className="card stack">
      <div className="row between"><h3>Hasil</h3><button className="btn sm" disabled={!output || output.startsWith('Error:')} onClick={copy}><Icon name="copy" size={14}/> Salin</button></div>
      <pre className="tool-output">{output || 'Hasil akan muncul di sini…'}</pre>
      {output.startsWith('Error:') ? <p className="small" style={{color:'var(--bad)'}}>Periksa input dan coba lagi.</p> : null}
    </div>
    <Link className="btn" href="/"><Icon name="search" size={16}/> Kembali jelajahi snippet</Link>
  </div>;
}
