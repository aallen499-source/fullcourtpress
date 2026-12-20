// Served at /sitemap.xml by Next.js.
//
// Marketing pages plus the public questionnaire directory. Athlete profiles and
// film share links are deliberately absent — they are noindex, and listing them
// here would be handing a crawler the exact URLs we just asked it to skip.
//
// The directory pages are generated from the data, so a new sport or state
// appears in the sitemap the moment it has rows — no edit here.

import { createClient } from '@supabase/supabase-js';
import { STATE_NAMES, REGION_NAMES, slugify, getAllQuestionnaires, directoryIndex, schoolIndex, levelIndex, LEVELS } from '@/lib/questionnaire-directory';
import { campIndex } from '@/lib/camp-directory';
import { GUIDES } from '@/lib/guides';
import { allStaffDirectories } from '@/lib/staff-directory';
import { absenceSchoolSlugs } from '@/lib/no-public-form';

const SITE = 'https://recruitgrid.app';

export const revalidate = 3600;

export default async function sitemap() {
  const now = new Date();
  const base = [
    { url: `${SITE}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE}/questionnaires`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE}/camps`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE}/quiz`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE}/challenge`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE}/coaches`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    // One page per school with a known staff directory. Static data, so these
    // are added here rather than inside the try/catch that needs the database.
    ...allStaffDirectories().map((row) => ({
      url: `${SITE}/coaches/${row.slug}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    })),
    ...[...new Set(allStaffDirectories().map((row) => row.state))]
      .filter((code) => STATE_NAMES[code])
      .map((code) => ({
        url: `${SITE}/coaches/state/${slugify(STATE_NAMES[code])}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.8,
      })),
    { url: `${SITE}/pricing`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE}/teams`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE}/resources`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    ...GUIDES.map((g) => ({ url: `${SITE}/resources/${g.slug}`, lastModified: new Date(`${g.updated}T00:00:00Z`), changeFrequency: 'monthly', priority: 0.8 })),
    { url: `${SITE}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  let pages = [];
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      { auth: { persistSession: false } }
    );
    const rows = await getAllQuestionnaires(supabase);

    // Per-school pages. Higher priority than the sport/state pages because
    // they match how people actually search — "iowa state football recruiting
    // questionnaire" rather than a sport-and-state combination — and because
    // nothing else on the site links to all 242 of them.
    // Absence-only schools are included deliberately. A school whose only
    // record is a confirmed "there is no working form, here is what to do
    // instead" has a real page, nothing on the site links to it, and it is
    // exactly the page someone searching "<school> football recruiting
    // questionnaire" should land on. Left out of the sitemap it is unfindable,
    // which is how three of them sat invisible until 2026-10-29.
    const schoolSlugs = new Set(Object.keys(schoolIndex(rows)));
    for (const slug of absenceSchoolSlugs()) schoolSlugs.add(slug);
    for (const slug of schoolSlugs) {
      pages.push({
        url: `${SITE}/questionnaires/school/${slug}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.8,
      });
    }

    const index = directoryIndex(rows);
    for (const sport of Object.keys(index)) {
      for (const { state } of index[sport]) {
        pages.push({
          // REGION_NAMES, not STATE_NAMES: questionnaire pages cover Canadian
          // provinces too. The coaches and camps URLs below stay on STATE_NAMES
          // because neither has Canadian data, and listing a page that would be
          // empty is how you teach a crawler to distrust the sitemap.
          url: `${SITE}/questionnaires/${slugify(sport)}/${slugify(REGION_NAMES[state])}`,
          lastModified: now,
          changeFrequency: 'monthly',
          priority: 0.7,
        });
      }
    }
    // Division pages — "d3 basketball recruiting questionnaires" and the other
    // thirty-odd level+sport combinations with enough rows to be worth one.
    const byLevel = levelIndex(rows);
    for (const { code, slug } of LEVELS) {
      for (const { sport } of byLevel[code] || []) {
        pages.push({
          url: `${SITE}/questionnaires/${slug}/${slugify(sport)}`,
          lastModified: now,
          changeFrequency: 'monthly',
          priority: 0.8,
        });
      }
    }

    // Camp pages change as dates roll past, so they get a weekly cadence.
    const camps = await campIndex(supabase);
    for (const sport of Object.keys(camps)) {
      for (const { state } of camps[sport]) {
        pages.push({
          url: `${SITE}/camps/${sport}/${slugify(STATE_NAMES[state])}`,
          lastModified: now,
          changeFrequency: 'weekly',
          priority: 0.8,
        });
      }
    }
  } catch {
    // A sitemap missing the directory beats a build that fails on a fetch.
  }

  return [...base, ...pages];
}
