import { createClient } from '@/lib/supabase-server';
import { checkFilmLinks } from '@/lib/film-link-check';

// POST /api/film-check  { links: [...] }
//      { results: { [link]: 'open' | 'private' | 'unknown' } } for the Google
//      Drive links among them: can someone who isn't signed in open it?
//
// Signed-in families only, and it reads and saves nothing of theirs. The
// server never visits the link as typed: lib/film-link-check.js rebuilds a
// drive.google.com address from the file's id.

export const maxDuration = 30;

export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in again.' }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!Array.isArray(body?.links)) return Response.json({ error: 'Nothing to check.' }, { status: 400 });
  return Response.json({ results: await checkFilmLinks(body.links) }, { headers: { 'Cache-Control': 'private, no-store' } });
}
