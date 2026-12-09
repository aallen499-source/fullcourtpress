import { mergeFinderRows, filterFinderRows, finderSportForProfile, coachGender, finderSport, divisionChips, pageKey } from '../lib/college-finder.js';

// The College Finder tab (Dec 8 2026): the school list joined to the Coach
// Finder's coach lines. These pin the join, because a wrong one either shows
// a school twice or puts one school's coach on another school's row.

let failures = 0;
const ok = (label, cond, detail = '') => {
  console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${label}${cond || !detail ? '' : `   (${detail})`}`);
  if (!cond) failures++;
};
const group = (t) => console.log(t);
const names = (rows) => rows.map((r) => r.school).join(', ');

group('joining the list to the coach lines');
{
  const list = [
    { school: 'UNLV', division: 'D1', state: 'NV', staffUrl: 'https://unlvrebels.com/staff-directory' },
    { school: 'Miami University', division: 'D1', state: 'OH' },
    { school: 'University of Miami', division: 'D1', state: 'FL' },
    { school: 'Sample State University', division: 'D2', state: 'CA', conference: 'CCAA' },
  ];
  const coach = [
    { school: 'University of Nevada, Las Vegas', state: 'NV', division: 'D1', sourceUrl: 'https://www.unlvrebels.com/staff-directory/', best: { name: 'A' } },
    { school: 'University of Miami', state: 'FL', division: 'D1', best: { name: 'B' } },
    { school: 'Sample State', state: 'CA', division: 'NCAA', best: { name: 'C' } },
    { school: 'Football Only College', state: 'TX', division: 'NCAA', kind: 'coach' },
  ];
  const m = mergeFinderRows(list, coach);
  const by = (n) => m.find((r) => r.school === n);
  ok('a short name joins by staff page ("UNLV")', by('UNLV')?.coach?.best?.name === 'A');
  ok('the full name is not a second row', !by('University of Nevada, Las Vegas'), names(m));
  ok('a shared alternate spelling needs the same state (Miami OH gets no coach)', !by('Miami University')?.coach);
  ok('Miami FL gets its own coach', by('University of Miami')?.coach?.best?.name === 'B');
  ok('"Sample State" joins "Sample State University"', by('Sample State University')?.coach?.best?.name === 'C');
  ok('the list division wins over the coach data', by('Sample State University')?.division === 'D2');
  ok('a coach-only school is its own row', by('Football Only College')?.division === 'NCAA');
  ok('one row per school', m.length === 5, names(m));
  ok('sorted by name', names(m) === names([...m].sort((a, b) => a.school.localeCompare(b.school))));
  ok('a coach row is used once', mergeFinderRows([{ school: 'X University', state: 'AL' }, { school: 'University of X', state: 'AL' }], [{ school: 'X University', state: 'AL', best: {} }]).filter((r) => r.coach).length === 1);
  ok('page addresses compare without www, scheme, slash or query', pageKey('https://www.A.com/staff/?x=1') === pageKey('http://a.com/staff'));
}

group('filters');
{
  const m = mergeFinderRows(
    [{ school: 'Alpha College', division: 'D1', state: 'TX', conference: 'Big Sky' }, { school: 'Beta College', division: 'D3', state: 'NV' }],
    [{ school: 'Gamma University', division: 'NCAA', state: 'TX' }],
  );
  ok('no filters, every row', filterFinderRows(m).length === 3);
  ok('divisions', names(filterFinderRows(m, { divisions: ['D1', 'D3'] })) === 'Alpha College, Beta College');
  ok('states', names(filterFinderRows(m, { states: ['TX'] })) === 'Alpha College, Gamma University');
  ok('search by conference', names(filterFinderRows(m, { search: 'big sky' })) === 'Alpha College');
  ok('search by two-letter state', filterFinderRows(m, { search: 'nv' }).length === 1);
  ok('the unknown-division chip shows only when needed', divisionChips(m).includes('NCAA') && !divisionChips(m.slice(0, 2)).includes('NCAA'));
}

group('the sport a profile opens on');
for (const [text, want] of [['Girls Volleyball', 'volleyball-women'], ['Boys Soccer', 'soccer-men'], ['Football', 'football'], ['Softball', 'softball-women'],
  ['Field Hockey', 'field hockey'], ['Ice Hockey', 'hockey'], ['Swimming & Diving', 'swimming'], ['', 'basketball'], ["Women's Basketball", 'basketball']]) {
  ok(`"${text}" opens ${want}`, finderSportForProfile(text) === want, finderSportForProfile(text));
}
ok('a fixed-gender sport ignores the team pick', coachGender(finderSport('softball-women'), 'men') === 'women');
ok('basketball uses the team pick', coachGender(finderSport('basketball'), 'men') === 'men');
ok('football asks for no gender', coachGender(finderSport('football'), 'women') === '');

console.log(failures ? `college finder: ${failures} FAILED` : 'college finder: all good');
process.exit(failures ? 1 : 0);
