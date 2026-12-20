import Demo from './Demo';

// recruitgrid.app/teams/demo (Dec 19 2026): the coach's Team tab, the
// athlete's side, the Sunday email, the team page and the QR sheet, working
// with made-up athletes, for clubs and schools who want to see it before
// they buy. Nothing is fetched or saved (CoachTeam's demo mode).

export const metadata = {
  title: 'Team plan demo | RecruitGrid',
  description: 'Try the RecruitGrid Team plan with a sample team: the coach view, team updates, the team page and the QR sheet.',
  alternates: { canonical: '/teams/demo' },
  // Made-up athletes; the /teams page is the one for search.
  robots: { index: false, follow: true },
};

export default function TeamsDemoPage() {
  return <Demo />;
}
