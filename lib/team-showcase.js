import { createAdminClient } from '@/lib/supabase-admin';

// The public team page (/team/<slug>, Dec 19 2026). Lists only athletes who
// turned on "Show me on the team page" (profiles.team_showcase) AND have a
// published profile, and only the fields the public profile already shows
// (the public_profiles view). Read with the service role on the server so
// team membership never becomes publicly queryable.

export const SITE = 'https://recruitgrid.app';

export async function getShowcase(slug) {
  const s = String(slug || '').toLowerCase();
  if (!/^[a-z0-9-]{1,60}$/.test(s)) return null;
  const admin = createAdminClient();
  const { data: team } = await admin.from('teams').select('id, name, owner_id, slug').eq('slug', s).maybeSingle();
  if (!team) return null;
  const [{ data: owner }, { data: members }] = await Promise.all([
    admin.from('profiles').select('sport').eq('id', team.owner_id).maybeSingle(),
    admin.from('profiles').select('id').eq('team_id', team.id).eq('team_showcase', true),
  ]);
  const ids = (members || []).map((m) => m.id);
  let athletes = [];
  if (ids.length) {
    const { data } = await admin
      .from('public_profiles')
      .select('id, name, public_slug, grad_year, position, height, avatar_url, school, school_state')
      .in('id', ids);
    athletes = (data || []).filter((a) => a.public_slug).sort((a, b) => String(a.grad_year || '').localeCompare(String(b.grad_year || '')) || String(a.name || '').localeCompare(String(b.name || '')));
  }
  return { team: { name: team.name, slug: team.slug, sport: owner?.sport || '' }, athletes, url: `${SITE}/team/${team.slug}` };
}

export const initials = (name) => String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
