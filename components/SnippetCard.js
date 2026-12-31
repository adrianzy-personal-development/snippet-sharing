import Link from 'next/link';
import Icon from './Icon';
import { timeAgo } from '../lib/client';

export default function SnippetCard({ s, i = 0 }) {
  return (
    <Link href={`/s?id=${s.id}`} className="card link snip" style={{ '--i': i }}>
      <div className="row between">
        <span className="chip hi m">{s.lang}</span>
        <span className="likes"><Icon name="heart" size={14} /> {s.likes}</span>
      </div>
      <div className="title">{s.title}</div>
      {s.desc ? <p className="excerpt">{s.desc}</p> : null}
      {s.tags.length ? <div className="meta">{s.tags.map((t) => <span key={t} className="chip">#{t}</span>)}</div> : null}
      <div className="by"><span className="mini">{(s.author || '?')[0]}</span>@{s.author}<span className="dot" />{timeAgo(s.createdAt)}</div>
    </Link>
  );
}
