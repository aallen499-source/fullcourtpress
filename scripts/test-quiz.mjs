// The 60-second quiz (lib/quiz.js): every possible set of answers gets exactly
// three next steps, in the right voice, for the right grade.
const { QUESTIONS, quizResult, gradeFor, gradeLabel, quizLanes } = await import('../lib/quiz.js');
let failed = 0;
const ok = (name, cond, extra = '') => { console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${name}${cond ? '' : ` ${extra}`}`); if (!cond) failed++; };
const vals = (id) => QUESTIONS.find((q) => q.id === id).options.map(([v]) => v);
const now = new Date(2026, 11, 27);

ok('grades in December 2026', ['2026', '2027', '2028', '2029', '2030', '2031', '2032'].map((g) => gradeFor(g, now)).join() === 'graduated,senior,junior,sophomore,freshman,middle,middle');
ok('a new school year moves everyone up in August', gradeFor('2029', new Date(2027, 6, 31)) === 'sophomore' && gradeFor('2029', new Date(2027, 7, 1)) === 'junior');
ok('labels read as grades', ['2026', '2029', '2031', '2032'].map((g) => gradeLabel(g, now)).join() === 'Graduated,Sophomore,8th grade,7th grade');

const bad = { count: [], token: [], dash: [], comma: [], title: [], capital: [], grammar: [], twice: [] };
const note = (k, a, t) => { if (bad[k].length < 3) bad[k].push(`${JSON.stringify(a)} ${t}`); };
let combos = 0;
for (const who of vals('who')) for (const grad of ['2026', '2027', '2028', '2029', '2030', '2031', '2032'])
  for (const level of vals('level')) for (const contact of vals('contact')) for (const film of vals('film'))
    for (const gpa of vals('gpa')) for (const distance of vals('distance')) {
      combos++;
      const a = { who, grad, level, contact, film, gpa, distance, sport: 'Basketball', state: 'NV' };
      const r = quizResult(a, now);
      const lines = [r.headline, r.lead, ...r.notes, ...r.steps.flatMap((s) => [s.title, s.text])];
      const all = lines.join(' ');
      if (r.steps.length !== 3 || r.steps.some((s) => !s.title || !s.text)) note('count', a, r.steps.length);
      if (new Set(r.steps.map((s) => s.title)).size !== 3) note('title', a, 'repeated');
      if (/[{}]|undefined|null/.test(all)) note('token', a, all.match(/.{20}([{}]|undefined|null).{10}/)?.[0]);
      if (/[–—]/.test(all)) note('dash', a, '');
      if (/\w+, [\w’ ]+, (and|or) /.test(all)) note('comma', a, all.match(/\w+, [\w’ ]+, (and|or) /)[0]);
      if (lines.some((l) => !/^[A-Z]/.test(l))) note('capital', a, lines.find((l) => !/^[A-Z]/.test(l)));
      if (who !== 'athlete' && /\b(your athlete|your player) (are|have|stand|pick|like|love)\b/i.test(all)) note('grammar', a, '');
      if (who === 'athlete' && /your athlete|your player|\byou (is|has|stands|picks|likes|loves)\b/i.test(all)) note('grammar', a, '');
      if (who !== 'athlete' && /\byour (level|counselor|list|best plays|own address)\b/i.test(all)) note('grammar', a, all.match(/\byour (level|counselor|list|best plays|own address)\b/i)[0]);
      if (/\b(\w+) \1\b/i.test(all)) note('twice', a, all.match(/\b(\w+) \1\b/i)[0]);
    }
ok(`exactly three steps in all ${combos} results`, !bad.count.length, bad.count.join('\n'));
ok('no step repeated', !bad.title.length, bad.title.join('\n'));
ok('no leftover placeholders', !bad.token.length, bad.token.join('\n'));
ok('no em or en dashes', !bad.dash.length, bad.dash.join('\n'));
ok('no serial commas', !bad.comma.length, bad.comma.join('\n'));
ok('every line starts with a capital', !bad.capital.length, bad.capital.join('\n'));
ok('verbs and "your" match who is reading', !bad.grammar.length, bad.grammar.join('\n'));
ok('no doubled words', !bad.twice.length, bad.twice.join('\n'));

const titles = (o) => quizResult({ who: 'athlete', level: 'varsity', contact: 'none', film: 'highlight', gpa: '30', distance: 'region', ...o }, now).steps.map((s) => s.title);
ok('a sophomore with film gets the June 15 step', titles({ grad: '2029' }).includes('Get ready for June 15'));
ok('a senior without film still gets apply and FAFSA', titles({ grad: '2027', film: 'none' }).includes('Apply and file the FAFSA'));
ok('missing film comes first', ['2026', '2027', '2028', '2029', '2030', '2031'].every((grad) => /film|clips/i.test(titles({ grad, film: 'none' })[0])));
ok('coaches already talking come before a cold list', ['2027', '2028', '2029', '2030'].every((grad) => titles({ grad, contact: 'several' })[0].startsWith('Stay close')));
ok('no team: that comes first, except for seniors and graduates', titles({ grad: '2029', level: 'none' })[0] === 'Get on a team' && !titles({ grad: '2027', level: 'none' }).includes('Get on a team'));
ok('lanes unchanged for setup', quizLanes({ level: 'varsity_starter', contact: 'none', grad: '2029' }, now).map((l) => l.text).join('|') === 'Division II and NAIA|Division III and NAIA|Junior college');

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
