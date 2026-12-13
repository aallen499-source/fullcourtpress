// lib/questionnaire-match.js: the roster's questionnaire links and the
// second first-email nudge's "Not ready to write yet?" box (2026-12-12).
const { matchQuestionnaire, questionnaireToSuggest } = await import('../lib/questionnaire-match.js');

let failures = 0;
const ok = (label, cond, detail = '') => {
  console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${label}${cond || !detail ? '' : `   (${detail})`}`);
  if (!cond) failures++;
};

const rows = [
  ['Kent State University', 'OH', 'D1', 'Men', 'Football', 'https://q.example/kent-fb'],
  ['Kent State University', 'OH', 'D1', 'Men', 'Basketball', 'https://q.example/kent-mbb'],
  ['Kent State University', 'OH', 'D1', 'Women', 'Basketball', 'https://q.example/kent-wbb'],
  ['Ohio University', 'OH', 'D1', 'Men', 'Football', 'https://q.example/ohio-fb'],
  ['Oregon State University', 'OR', 'D1', 'Both', 'Track & Field', 'https://q.example/osu-tf'],
];

console.log('matchQuestionnaire');
ok('school + sport match', matchQuestionnaire(rows, 'Kent State University', 'Football')?.[5] === 'https://q.example/kent-fb');
ok('wrong sport gives nothing, never another sport\'s form', matchQuestionnaire(rows, 'Ohio University', 'Basketball') === null);
ok('both teams and gender unknown gives nothing', matchQuestionnaire(rows, 'Kent State University', 'Basketball') === null);
ok('gender from the row picks that team', matchQuestionnaire(rows, 'Kent State University', "Women's Basketball")?.[5] === 'https://q.example/kent-wbb');
ok('gender from elsewhere picks that team', matchQuestionnaire(rows, 'Kent State University', 'Basketball', 'men')?.[5] === 'https://q.example/kent-mbb');
ok('"Both" form serves either', matchQuestionnaire(rows, 'Oregon State University', 'Track & Field', 'women')?.[5] === 'https://q.example/osu-tf');
ok('Oregon State is not Oregon', matchQuestionnaire(rows, 'University of Oregon', 'Track & Field') === null);
ok('unknown school gives nothing', matchQuestionnaire(rows, 'Nowhere College', 'Football') === null);

console.log('questionnaireToSuggest');
const roster = [
  { school: 'Ohio University', sport: 'Football', questionnaire_submitted_at: null },
  { school: 'Kent State University', sport: 'Football', questionnaire_submitted_at: null },
];
ok('prefers the school the email names', questionnaireToSuggest(rows, roster, { prefer: 'Kent State University' })?.url === 'https://q.example/kent-fb');
ok('falls back to the first school with a form', questionnaireToSuggest(rows, roster, { prefer: 'Nowhere College' })?.school === 'Ohio University');
ok('skips a questionnaire already marked submitted',
  questionnaireToSuggest(rows, [{ ...roster[1], questionnaire_submitted_at: '2026-12-01' }, roster[0]], { prefer: 'Kent State University' })?.school === 'Ohio University');
ok('nothing left gives null', questionnaireToSuggest(rows, roster.map((c) => ({ ...c, questionnaire_submitted_at: '2026-12-01' }))) === null);
ok('row without a sport uses the profile sport', questionnaireToSuggest(rows, [{ school: 'Ohio University', sport: '' }], { profileSport: 'Football' })?.url === 'https://q.example/ohio-fb');
ok('label reads naturally', questionnaireToSuggest(rows, roster)?.label === 'football recruiting questionnaire');
ok('women\'s label', questionnaireToSuggest(rows, [{ school: 'Kent State University', sport: "Women's Basketball" }])?.label === 'women’s basketball recruiting questionnaire');

ok('all-lowercase name shows the directory name', questionnaireToSuggest(rows, [{ school: 'ohio university', sport: 'Football' }])?.school === 'Ohio University');
ok('...but remembers the roster spelling', questionnaireToSuggest(rows, [{ school: 'ohio university', sport: 'Football' }])?.rosterSchool === 'ohio university');

if (failures) { console.log(`\n${failures} FAILED`); process.exit(1); }
console.log('\nall ok');
