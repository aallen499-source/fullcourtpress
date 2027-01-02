import { createClient } from '@/lib/supabase-server';
import { notFound } from 'next/navigation';
import ProfileView from './ProfileView';
import { beforeHighSchool } from '@/lib/grad-years';

async function getPublishedProfile(slug) {
  const supabase = await createClient();
  const { data: profile } = await supabase
    // Only the columns a visitor may see (supabase/58). The view already
    // limits it to published profiles and masks hidden fields.
    .from('public_profiles')
    .select('*')
    .eq('public_slug', slug)
    .single();
  // Paused until freshman year (lib/young-pause.js).
  if (!profile || beforeHighSchool(profile.grad_year)) return null;

  const { data: film } = await supabase
    .from('film')
    .select('*')
    .eq('user_id', profile.id)
    .order('created_at', { ascending: true });

  // Upcoming only. A schedule is the one part of a profile that rots in
  // public — last month's games tell a coach the athlete stopped updating it,
  // which is worse than showing nothing. Multi-day events stay listed until
  // the last day passes. Today is taken in Pacific time rather than UTC so a
  // game tonight does not vanish from the page at 5pm.
  const todayPT = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
  const { data: events } = await supabase
    // The masked view (supabase/87): times and notes come back blank unless
    // the athlete chose Full details. The table itself is no longer public.
    .from('public_athlete_events')
    .select('*')
    .eq('user_id', profile.id)
    .or(`end_date.gte.${todayPT},and(end_date.is.null,date.gte.${todayPT})`)
    .order('date', { ascending: true })
    .limit(8);

  // Saved camps the athlete ticked "Show on my profile" for (supabase/91).
  // Null, not an error, if that view isn't there yet.
  const { data: camps } = await supabase
    .from('public_athlete_camps')
    .select('*')
    .eq('user_id', profile.id)
    .gte('camp_date', todayPT)
    .order('camp_date', { ascending: true })
    .limit(8);

  return { profile, film: film || [], events: events || [], camps: camps || [] };
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const result = await getPublishedProfile(slug);
  return {
    title: result ? `${result.profile.name || 'Athlete'} | Recruiting Profile` : 'Profile not found',
    // These pages carry a minor's name, grad year, school and film. They exist
    // so an athlete can hand a link to a coach — not so the page turns up when
    // someone searches the kid's name. Keeping them out of the index costs
    // nothing: the link still works for anyone the athlete sends it to.
    robots: { index: false, follow: false },
  };
}

export default async function AthleteProfilePage({ params }) {
  const { slug } = await params;
  const result = await getPublishedProfile(slug);
  if (!result) notFound();
  const { profile, film, events, camps } = result;

  // An athlete checking their own link, or testing it, is not a coach
  // opening it, so the open beacon is never rendered for the owner.
  const supabase = await createClient();
  const { data: { user: viewer } } = await supabase.auth.getUser();
  const isOwner = viewer?.id === profile.id;

  return <ProfileView slug={slug} profile={profile} film={film} events={events} camps={camps} isOwner={isOwner} />;
}
