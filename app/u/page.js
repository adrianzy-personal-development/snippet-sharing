'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useApp } from '../../components/Providers';
import ProfileHead from '../../components/ProfileHead';
import SnippetCard from '../../components/SnippetCard';
import { api } from '../../lib/client';

function PublicProfile() {
  const name = useSearchParams().get('name');
  const router = useRouter();
  const { toast, user } = useApp();
  const [d, setD] = useState(null);

  useEffect(() => {
    if (!name) return router.replace('/');
    if (user && user.username === name) return router.replace('/profile');
    api('users/' + encodeURIComponent(name))
      .then(setD)
      .catch((e) => {
        toast(e.message, true);
        router.replace('/');
      });
  }, [name, user, router, toast]);

  if (!d) return <div className="empty">Memuat…</div>;
  return (
    <div className="stack">
      <ProfileHead user={d.user} />
      <h3 style={{ marginTop: 6 }}>Snippet <span className="badge">{d.items.length}</span></h3>
      {d.items.length === 0 ? <div className="card empty">Belum membagikan snippet.</div> : null}
      {d.items.map((s) => <SnippetCard key={s.id} s={s} />)}
    </div>
  );
}

export default function UserPage() {
  return (
    <Suspense fallback={<div className="empty">Memuat…</div>}>
      <PublicProfile />
    </Suspense>
  );
}
