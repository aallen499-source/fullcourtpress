import { FREE_ADDRESSES, revealKey, revealState, withoutEmails } from '../lib/coach-reveals.js';

// Ten free coach addresses (Dec 8 2026). The Free plan gets the coach's
// address for ten schools, ever; these pin who sees what.

let failures = 0;
const ok = (label, cond, detail = '') => {
  console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${label}${cond || !detail ? '' : `   (${detail})`}`);
  if (!cond) failures++;
};
const group = (t) => console.log(t);
const pages = (n) => Array.from({ length: n }, (_, i) => `school${i}.edu/staff`);

group('the ten');
ok('the limit is ten', FREE_ADDRESSES === 10);
ok('a new account can spend one', revealState([], 'a.edu/staff').spend === true && revealState([], 'a.edu/staff').left === 10);
ok('nine spent: one left, still spendable', revealState(pages(9), 'new.edu/staff').spend && revealState(pages(9), 'new.edu/staff').left === 1);
ok('ten spent: a new school is refused', !revealState(pages(10), 'new.edu/staff').spend && !revealState(pages(10), 'new.edu/staff').show);
ok('ten spent: a school already spent still shows', revealState(pages(10), 'school3.edu/staff').show === true);
ok('a school already spent never spends again', revealState(pages(4), 'school1.edu/staff').spend === false);
ok('no page, nothing shows', !revealState([], '').show);

group('one school, one row');
ok('www, scheme and trailing slash do not make a second school', revealKey('https://www.A.edu/Staff-Directory/') === revealKey('http://a.edu/staff-directory'));
ok('a query string is ignored', revealKey('https://a.edu/staff?sport=wbb') === 'a.edu/staff');
ok('nothing in, nothing out', revealKey('') === '' && revealKey(null) === '');

group('what a Free account sees before spending');
{
  const picked = {
    best: { name: 'Pat Coach', title: 'Head Coach', email: 'pat@a.edu', kind: 'coach' },
    coaches: [{ name: 'Pat Coach', email: 'pat@a.edu' }, { name: 'Sam Assistant', email: 'sam@a.edu' }],
    staff: [{ name: 'Ops Person', email: 'ops@a.edu' }],
    unlisted: [], checkedAt: '2026-11-10',
  };
  const out = withoutEmails(picked);
  const json = JSON.stringify(out);
  ok('no address anywhere in it', !/@/.test(json), json);
  ok('the name and title stay', out.best.name === 'Pat Coach' && out.best.title === 'Head Coach');
  ok('the counts stay', out.coaches.length === 2 && out.staff.length === 1);
  ok('the original is not changed', picked.best.email === 'pat@a.edu');
  ok('no best stays no best', withoutEmails({ best: null, coaches: [], staff: [], unlisted: [] }).best === null);
}

console.log(failures ? `coach reveals: ${failures} FAILED` : 'coach reveals: all good');
process.exit(failures ? 1 : 0);
