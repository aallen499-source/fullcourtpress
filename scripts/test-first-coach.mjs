// "Write to your first coach" on Today (lib/first-coach.js, Dec 28 2026).
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) };
const { MAX_SCHOOLS, contactFor, isPlaceholder, needsAddress, publicItem, readTeam, roleLine, rowPatch, saveTeam, schoolsToLookUp } = await import('../lib/first-coach.js');
const { fillMergeTags } = await import('../lib/default-templates.js');
let failed = 0;
const ok = (name, cond) => { console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${name}`); if (!cond) failed++; };

const directoryFor = (school) => (/nowhere/i.test(school) ? '' : `https://${school.toLowerCase().replace(/[^a-z]/g, '')}.example/staff-directory`);
const row = (o) => ({ id: o.school, name: 'Coaching Staff', status: 'not_contacted', tier: 'target', ...o });
const look = (coaches, o = {}) => schoolsToLookUp(coaches, { sport: 'Football', directoryFor, ...o });
const names = (list) => list.map((x) => x.school).join();

// Which schools
ok('a school with no address is looked up', names(look([row({ school: 'Lakeview State' })])) === 'Lakeview State');
ok('one with an address is not', look([row({ school: 'Lakeview State', email: 'a@b.edu' })]).length === 0);
ok('one already contacted is not', !needsAddress(row({ school: 'X', status: 'contacted' })) && !needsAddress(row({ school: 'X', last_emailed_at: '2026-12-01' })));
ok('no staff page known: left for the search link', look([row({ school: 'Nowhere College' })]).length === 0);
ok('no sport at all: nothing to look up', look([row({ school: 'Lakeview State' })], { sport: '' }).length === 0);
ok('targets before dreams', names(look([row({ school: 'Dream U', tier: 'dream' }), row({ school: 'Target U' })])) === 'Target U,Dream U');
ok('a questionnaire just sent goes first', names(look([row({ school: 'Target U' }), row({ school: 'Dream U', tier: 'dream', questionnaire_submitted_at: '2026-12-20' })])) === 'Dream U,Target U');
ok('already has a coach there with an address: skipped', look([row({ school: 'Lakeview State' }), row({ id: 'b', school: 'Lakeview State', name: 'Ana Cruz', email: 'a@b.edu' })]).length === 0);
ok('same school, another sport: kept', look([row({ school: 'Lakeview State' }), row({ id: 'b', school: 'Lakeview State', sport: 'Track & Field', email: 'a@b.edu' })]).length === 1);
ok('the same school twice is offered once', look([row({ school: 'Lakeview State' }), row({ id: 'b', school: 'Lakeview State' })]).length === 1);
ok(`never more than ${MAX_SCHOOLS} at once`, look([...'abcdefghijklmnop'].map((l) => row({ school: `${l}${l}${l} College` }))).length === MAX_SCHOOLS);
ok('the row’s own sport wins over the profile’s', look([row({ school: 'Lakeview State', sport: 'Track & Field' })])[0].sport === 'track');
ok('a trailing space in the sport is fine', look([row({ school: 'Lakeview State' })], { sport: 'Football ' })[0].sport === 'football');
ok("the sport's own words settle the team", look([row({ school: 'Lakeview State', sport: "Women's Basketball" })], { gender: 'men' })[0].gender === 'women');

// Which person
const c = (o) => ({ kind: 'coach', rank: 3, gender: '', heading: 'Football', checked_at: '2026-11-10T00:00:00Z', email: `${o.name.toLowerCase().replace(/\W/g, '.')}@x.edu`, title: 'Assistant Coach', ...o });
const [fb] = look([row({ school: 'Lakeview State' })]);
const staff = [c({ name: 'Al Ash' }), c({ name: 'Bo Reed', title: 'Recruiting Coordinator', rank: 0 }), c({ name: 'Cy Moss', title: 'Director of Football Operations', kind: 'staff', rank: null })];
ok('the recruiting coordinator first', contactFor(fb, staff).contact.name === 'Bo Reed');
ok('no coach address: the program contact', contactFor(fb, [staff[2]]).contact.kind === 'staff');
ok('names with no address are never offered', contactFor(fb, [c({ name: 'Al Ash', email: '' }), c({ name: 'Di Fox', email: null })]) === null);
ok('nobody on file: nothing', contactFor(fb, []) === null);

const [bb] = look([row({ school: 'Lakeview State', sport: 'Basketball' })]);
const hoops = [c({ name: 'Mo Hill', gender: 'men', heading: "Men's Basketball" }), c({ name: 'Wren Day', gender: 'women', heading: "Women's Basketball" })];
ok('men’s and women’s staffs and no team known: ask', contactFor(bb, hoops).needTeam === true);
ok('a boy gets the men’s coach', contactFor({ ...bb, gender: 'men' }, hoops).contact.name === 'Mo Hill');
ok('a girl gets the women’s coach', contactFor({ ...bb, gender: 'women' }, hoops).contact.name === 'Wren Day');
ok('only the other team on file: nothing, never the wrong coach', contactFor({ ...bb, gender: 'men' }, [hoops[1]]) === null);
ok('only the women’s coach on file, team unknown: still ask', contactFor(bb, [hoops[1]]).needTeam === true);
ok('a staff page that names no team: no need to ask', contactFor(bb, [c({ name: 'Mo Hill', heading: 'Basketball' })]).contact.name === 'Mo Hill');
ok('football never asks', contactFor(fb, [c({ name: 'Mo Hill', gender: 'men' }), c({ name: 'Wren Day', gender: 'women' })]).contact.name === 'Mo Hill');

const typed = { ...fb, name: 'Coach Al Ash' };
ok('a coach typed by name gets their own address', contactFor(typed, staff).contact.name === 'Al Ash');
ok('and never somebody else’s', contactFor({ ...fb, name: 'Pat Vale' }, staff) === null);

// What the page is told, and what is saved
const item = publicItem(fb, contactFor(fb, staff));
ok('no address in what the page gets', !JSON.stringify(item).includes('@') && item.name === 'Bo Reed' && !('email' in item));
ok('asking for the team gives no name either', !('name' in publicItem(bb, { needTeam: true })));
ok('the sport is added when the title leaves it out', roleLine(staff[1]) === 'Recruiting Coordinator, Football');
ok('and not when it is there', roleLine({ title: 'Head Football Coach', heading: 'Football' }) === 'Head Football Coach');
ok('and the team', roleLine({ title: 'Head Coach', heading: "WOMEN'S BASKETBALL", sport: 'basketball', gender: 'women' }) === "Head Coach, Women's Basketball");
ok('phone numbers are taken out', roleLine({ title: 'Director of Recruiting Relations - Phone: 555-010-0142', sport: 'football' }) === 'Director of Recruiting Relations, Football');
ok('so are handles and addresses', roleLine({ title: 'Head Softball Coach (@TeamSB)', sport: 'softball' }) === 'Head Softball Coach' && roleLine({ title: 'Assistant Coach a.b@x.edu', sport: 'football' }) === 'Assistant Coach, Football');
ok('a title that is just the name is dropped', roleLine({ name: 'Bo Reed', title: 'Bo Reed', sport: 'football' }) === 'Football');
ok('saving fills in the name and the address', JSON.stringify(rowPatch(fb, staff[1])) === '{"email":"bo.reed@x.edu","name":"Bo Reed"}');
ok('a typed name is left alone', !('name' in rowPatch(typed, staff[0])));
ok('a program contact stays Coaching Staff', rowPatch(fb, staff[2]).name === 'Coaching Staff');
ok('placeholders', isPlaceholder('') && isPlaceholder('Coaching Staff') && isPlaceholder('coach staff') && !isPlaceholder('Bo Reed'));

// The greeting
const hi = (name) => fillMergeTags('Hi Coach {{coach_last}},\n\nThanks', { name, school: 'X' }, {}).split('\n')[0];
ok('Hi Coach Reed,', hi('Bo Reed') === 'Hi Coach Reed,');
ok('no named coach: Hi Coach,', hi('Coaching Staff') === 'Hi Coach,' && hi('') === 'Hi Coach,');
ok('Jr. and a $ in a name are safe', hi('Bo Reed Jr.') === 'Hi Coach Reed,' && hi('Bo $&x') === 'Hi Coach $&x,');

// The team answer
ok('team remembered per account', (saveTeam('u1', 'women'), readTeam('u1') === 'women' && readTeam('u2') === ''));
store.set('rg-first-coach-team-u3', 'x');
ok('a bad saved value is ignored', readTeam('u3') === '');

console.log(failed ? `\n${failed} FAILED` : '\nall passed');
process.exit(failed ? 1 : 0);
