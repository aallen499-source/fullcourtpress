// School suggestions for the setup wizard (lib/school-picks.js, Dec 18 2026).
import { createJiti } from 'jiti';
const jiti = createJiti(import.meta.url);
const { schoolPicks, schoolNames } = await jiti.import('../lib/school-picks.js');
let failed = 0;
const ok = (name, cond) => { console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${name}`); if (!cond) failed++; };

const R = (school, state, level, gender, sport) => [school, state, level, gender, sport, 'https://f'];
const rows = [
  R('Ohio State University', 'OH', 'D1', 'Men', 'Football'),
  R('University of Akron', 'OH', 'D1', 'Men', 'Football'),
  R('Ashland University', 'OH', 'D2', 'Men', 'Football'),
  R('Baldwin Wallace University', 'OH', 'D3', 'Men', 'Football'),
  R('Mount Union', 'OH', 'D3', 'Men', 'Football'),
  R('Ohio State University', 'OH', 'D1', 'Women', 'Volleyball'),
  R('Michigan State University', 'MI', 'D1', 'Men', 'Football'),
  R('Biola', 'CA', 'D2', 'Women', 'Volleyball'),
  R('Biola University', 'CA', 'D2', 'Both', 'Volleyball'),
];
const oh = schoolPicks(rows, { sport: 'Football', gender: 'men', state: 'OH' });
ok('only in-state schools with the sport', oh.length === 5 && oh.every((p) => p.name !== 'Michigan State University'));
ok('levels take turns (D1, D2, D3 first)', oh.slice(0, 3).map((p) => p.level).join(',') === 'D1,D2,D3');
ok('limit respected', schoolPicks(rows, { sport: 'Football', state: 'OH', limit: 2 }).length === 2);
ok('a school with two sports is offered once', oh.filter((p) => p.name === 'Ohio State University').length === 1);
ok('gender filter: men get no women-only rows', schoolPicks(rows, { sport: 'Volleyball', gender: 'men', state: 'OH' }).length === 0);
ok('"Both" rows fit either team', schoolPicks(rows, { sport: 'Volleyball', gender: 'men', state: 'CA' }).length === 1);
ok('merged spellings show once', schoolPicks(rows, { sport: 'Volleyball', gender: 'women', state: 'CA' }).length === 1);
ok('no state, no picks', schoolPicks(rows, { sport: 'Football' }).length === 0);
ok('sport match ignores case', schoolPicks(rows, { sport: 'football', state: 'OH' }).length === 5);

const names = schoolNames(rows, [{ school: 'Ohio State University', level: '' }, { school: 'Walsh University', level: 'NAIA' }, { school: 'Kenyon College', level: '' }]);
ok('names: catalogue level kept', names.find((n) => n[0] === 'Ohio State University')?.[1] === 'D1');
ok('names: directory adds new schools with their level', names.find((n) => n[0] === 'Walsh University')?.[1] === 'NAIA');
ok('names: unknown level is blank', names.find((n) => n[0] === 'Kenyon College')?.[1] === '');
ok('names: one entry per school', names.filter((n) => n[0] === 'Ohio State University').length === 1);
ok('names: sorted', names.map((n) => n[0]).join() === [...names.map((n) => n[0])].sort((a, b) => a.localeCompare(b)).join());
if (failed) { console.log(`${failed} failed`); process.exit(1); }
console.log('school picks: all passed');
