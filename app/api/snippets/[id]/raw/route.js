import { handle } from '../../../../../server/api.js';
export const dynamic = 'force-dynamic';
export async function GET(request, { params }) {
  const { id } = params;
  const url = new URL(request.url);
  const apiUrl = new URL('/api/snippets/' + encodeURIComponent(id), url.origin);
  const response = await handle(new Request(apiUrl, { method: 'GET', headers: request.headers }));
  let data;
  try { data = await response.json(); } catch { return new Response('Snippet tidak ditemukan', { status: 404 }); }
  const snippet = data.snippet || data;
  if (!response.ok || typeof snippet.code !== 'string') return new Response('Snippet tidak ditemukan', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  return new Response(snippet.code, { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=60', 'X-Content-Type-Options': 'nosniff' } });
}
