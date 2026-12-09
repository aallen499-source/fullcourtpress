import { redirect } from 'next/navigation';

// The Coach Finder used to be its own dark page here. Since Dec 8 2026 it is
// the coach line on each row of the College Finder tab (lib/college-finder.js),
// so old links, bookmarks and emails forward there.
export const metadata = { title: 'Coach Finder | RecruitGrid', robots: { index: false, follow: false } };

export default function FinderPage() {
  redirect('/app?tab=college');
}
