// Gift check-ins (lib/gift-notes.js) and the reply helper (lib/reply-facts.js,
// cleanReply and writeReply in lib/list-note-writer.js). Added 2026-12-08.
// No database and no real Claude call: the writer is tested with a fake client.

const { reminderAt, giftsDue, giftFacts, describeGiftFacts, GIFT_NOTE_DAYS, GIFT_DAILY_LIMIT } = await import('../lib/gift-notes.js');
const {
  cleanNote, cleanReply, withoutLastName, writeGiftNote, writeReply, GIFT_SYSTEM_PROMPT, REPLY_SYSTEM_PROMPT,
} = await import('../lib/list-note-writer.js');
const { planFacts } = await import('../lib/reply-facts.js');
const { checkList } = await import('../lib/list-check.js');

let failures = 0;
const ok = (label, cond, detail = '') => {
  console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${label}${cond || !detail ? '' : `   (${detail})`}`);
  if (!cond) failures++;
};

// The real Dec 2026 gifts: granted Dec 7 ~6:03 PM PT, ending Dec 21 ~6:03 PM PT.
const END = '2026-12-22T02:03:00.000Z';
const at = (iso) => Date.parse(iso);
const sub = { user_id: 'u1', plan: 'Athlete gift', status: 'active', current_period_end: END, reminder_sent_at: null };

console.log('gift notes: when');
ok(`drafts start ${GIFT_NOTE_DAYS} days out, so Sunday Dec 13 at 6 AM PT`, GIFT_NOTE_DAYS === 9 && giftsDue([sub], { now: at('2026-12-13T14:00:00Z') }).length === 1);
ok('not on Saturday Dec 12', giftsDue([sub], { now: at('2026-12-12T14:00:00Z') }).length === 0);
ok(`${GIFT_DAILY_LIMIT} a morning gets 13 gifts drafted by Wednesday Dec 16`, Math.ceil(13 / GIFT_DAILY_LIMIT) === 4);
ok('one check-in per gift', giftsDue([sub], { now: at('2026-12-16T14:00:00Z'), noteAt: new Map([['u1', '2026-12-15T14:01:00Z']]) }).length === 0);
ok('a list note from before the gift does not count', giftsDue([sub], { now: at('2026-12-16T14:00:00Z'), noteAt: new Map([['u1', '2026-12-01T14:00:00Z']]) }).length === 1);
ok('an ended gift gets nothing', giftsDue([sub], { now: at('2026-12-22T03:00:00Z') }).length === 0);
ok('a paid plan is not a gift', giftsDue([{ ...sub, plan: 'Athlete' }], { now: at('2026-12-15T14:00:00Z') }).length === 0);
ok('the automatic email goes Saturday Dec 19 at the 6 AM PT run', reminderAt(at(END), at('2026-12-15T14:00:00Z')) === at('2026-12-19T14:00:00Z'));
ok('no reminder date once it is due', reminderAt(at(END), at('2026-12-19T14:00:00Z')) === null);
ok('no reminder date once it was sent', reminderAt(at(END), at('2026-12-15T14:00:00Z'), '2026-12-15T00:00:00Z') === null);

console.log('gift notes: what they did');
const coaches = [
  { school: 'Cal Poly', created_at: '2026-12-09T01:00:00Z', status: 'emailed', status_changed_at: '2026-12-09T02:00:00Z' },
  { school: 'Cal Poly', created_at: '2026-12-09T01:05:00Z', status: 'not_contacted' },
  { school: 'Weber State', created_at: '2026-12-10T01:00:00Z', last_emailed_at: '2026-12-10T03:00:00Z', questionnaire_submitted_at: '2026-12-11T00:00:00Z' },
  { school: 'Boise State', created_at: '2026-11-20T00:00:00Z', status: 'emailed', status_changed_at: '2026-11-21T00:00:00Z' },
];
const g = giftFacts({
  sub,
  profile: { created_at: '2026-11-20T00:00:00Z' },
  coaches,
  films: [{ created_at: '2026-12-12T00:00:00Z' }],
  camps: [{ created_at: '2026-12-01T00:00:00Z' }],
  now: at('2026-12-15T14:00:00Z'),
});
ok('two schools added, Cal Poly once', g.during.schoolsAdded === 2 && g.during.newSchools.join() === 'Cal Poly,Weber State', g.during.newSchools.join());
ok('two coaches emailed during the gift, not the one before it', g.during.coachesEmailed === 2, g.during.coachesEmailed);
ok('one questionnaire, film added, no camps saved since the start', g.during.questionnairesDone === 1 && g.during.filmAdded && g.during.campsSaved === 0);
ok('ends Monday, December 21 (Pacific)', g.endsOn === 'Monday, December 21', g.endsOn);
ok('automatic email Saturday, December 19', g.reminderOn === 'Saturday, December 19', g.reminderOn);
ok('4 coaches against the free 10', g.coachesNow === 4 && g.freeLimit === 10);
ok('a Nov 20 account does not keep Coach Finder', g.keepsCoachFinder === false);
ok('an Oct account keeps Coach Finder', giftFacts({ sub, profile: { created_at: '2026-10-01T00:00:00Z' }, now: at('2026-12-15T14:00:00Z') }).keepsCoachFinder === true);
const box = describeGiftFacts(g);
ok('the card box says what they did, no serial comma', box[0] === 'During the gift: added 2 schools (Cal Poly, Weber State), emailed 2 coaches, 1 questionnaire and added film', box[0]);
ok('the card box gives both dates', box[2] === 'Ends Monday, December 21. Automatic email Saturday, December 19', box[2]);
ok('nothing done says so plainly', describeGiftFacts({ ...g, during: {} })[0] === 'During the gift: nothing new yet');

console.log('reply helper: cleaning their email');
const pasted = [
  'Hi Angela,',
  'Thank you! Do junior colleges count? Text me at (702) 555-0142 or massimo.r@gmail.com.',
  'My film: https://www.hudl.com/video/123',
  '',
  'Massimo Rossi',
  '',
  'On Mon, Dec 7, 2026 at 8:44 PM Angela at RecruitGrid <info@recruitgrid.app> wrote:',
  '> Hi Massimo,',
  '> Two weeks of the full plan, on me.',
].join('\n');
const cleaned = withoutLastName(cleanReply(pasted), 'Massimo Rossi');
ok('the quoted thread is cut', !/wrote:|on me/.test(cleaned), cleaned);
ok('phone, email and link are replaced', /\[phone\]/.test(cleaned) && /\[email\]/.test(cleaned) && /\[link\]/.test(cleaned) && !/555|gmail|hudl/.test(cleaned), cleaned);
ok('the last name becomes an initial', /Massimo R\./.test(cleaned) && !/Rossi/.test(cleaned), cleaned);
ok('their question survives', /Do junior colleges count\?/.test(cleaned));
ok('a "From:" line at the very top is kept (it is their text)', cleanReply('From: the coach at Weber\nHe wrote back!').startsWith('From: the coach'));
ok('an Outlook header after their text is cut', cleanReply('Thanks!\nFrom: Angela at RecruitGrid\nSent: Monday').trim() === 'Thanks!');
ok('a hyphenated last name goes word by word', withoutLastName('Gabriel Smith-Maddox', 'Gabriel Smith-Maddox') === 'Gabriel S.-M.');
ok('empty stays empty', cleanReply('   ') === '');

console.log('reply helper: plan facts');
const giftPlan = planFacts(sub, { createdAt: '2026-11-20T00:00:00Z', now: at('2026-12-15T14:00:00Z') });
ok('a gift says when it ends and what comes after', giftPlan.giftEnds === 'Monday, December 21' && /everything they added stays/.test(giftPlan.afterTheGift));
ok('prices come from lib/plans.js', giftPlan.prices.join(' | ') === 'Athlete Yearly: $79 per year, cancel any time | Athlete Monthly: $12 per month, cancel any time | Season Pass: $39 once for 4 months, does not renew', giftPlan.prices.join(' | '));
ok('Coach Finder is listed for a newer account', giftPlan.fullPlanAdds.includes('Coach Finder'));
ok('not for an account that keeps it', !planFacts(null, { createdAt: '2026-10-01T00:00:00Z' }).fullPlanAdds.includes('Coach Finder'));
ok('an ended gift is Free', /^Free plan/.test(planFacts(sub, { now: at('2026-12-23T00:00:00Z') }).now));
ok('a payer renews', planFacts({ plan: 'Athlete', status: 'active', current_period_end: '2027-12-01T00:00:00Z' }).renews === 'Tuesday, November 30');

console.log('reply helper: nearby schools on request');
const longList = Array.from({ length: 6 }, (_, i) => ({ user_id: 'u1', school: `School ${i}`, level: 'D2', status: 'emailed', sport: 'Football' }));
const nearbyContacts = [{ school: 'Angelo State University', state: 'TX', assoc: 'NCAA', gender: 'men' }];
const base = { profile: { id: 'u1', name: 'Nick', sport: 'Football', school_state: 'TX' }, coaches: longList, nearbyContacts, divisionOf: () => 'D2' };
ok('a long list gets no nearby schools in a list note', checkList(base).facts.nearby.length === 0);
ok('the reply helper gets them anyway', checkList({ ...base, withNearby: true }).facts.nearby.length === 1);

console.log('gift and reply notes: cleaning and the Claude call (fake client)');
ok('a reply needs no subject', cleanNote({ subject: '', body: 'Hi,\n\nYes.' }, {}, { needSubject: false }).ok);
ok('a list note still needs one', !cleanNote({ subject: '', body: 'Hi,\n\nYes.' }, {}).ok);
ok('"plan" is fine in gift notes', cleanNote({ subject: 'x', body: 'Your full plan ends Monday.' }, {}, { planWords: true }).warnings.length === 0);
ok('money is still flagged there', cleanNote({ subject: 'x', body: 'It is $79.' }, {}, { planWords: true }).warnings.some((w) => /money/.test(w)));

let sentReq = null;
const fake = (reply) => ({
  beta: { messages: { create: async (req) => { sentReq = req; return { stop_reason: 'end_turn', model: req.model, usage: { input_tokens: 4000, output_tokens: 1200 }, content: [{ type: 'text', text: JSON.stringify(reply) }] }; } } },
});
const facts = { athlete: { firstName: 'Massimo' }, list: [], findings: [], nearby: [{ school: 'Weber State University' }], gift: g };
const gn = await writeGiftNote(facts, { client: fake({ subject: 'How your two weeks went', body: 'Hi Massimo,\n\nYour full plan ends Monday.', suggested_schools: [] }) });
ok('a gift note uses the gift instructions', sentReq.system === GIFT_SYSTEM_PROMPT && gn.body.endsWith('Angela\nRecruitGrid'));
ok('and the gift facts go with it', JSON.parse(sentReq.messages[0].content.split('\n\n').slice(1).join('\n\n')).gift.endsOn === 'Monday, December 21');
const rp = await writeReply(
  { account: facts, reply: 'Do JUCOs count?', angelaWants: 'yes they count', earlier: [] },
  { client: fake({ body: 'Hi Massimo,\n\nYes, they count. Weber State is close.', notes_for_angela: 'Check the camp date.', suggested_schools: ['Weber State University'] }) }
);
ok('a reply uses the reply instructions and her steer', sentReq.system === REPLY_SYSTEM_PROMPT && /yes they count/.test(sentReq.messages[0].content));
ok('a reply comes back with her notes kept apart', rp.body.endsWith('Angela\nRecruitGrid') && rp.notesForAngela === 'Check the camp date.' && !/camp date/.test(rp.body));
ok('the reply schema has no subject', !sentReq.output_config.format.schema.required.includes('subject'));
let threw = '';
try {
  await writeReply({ account: facts, reply: 'Which schools?' }, { client: fake({ body: 'Try Yale.', notes_for_angela: '', suggested_schools: ['Yale'] }) });
} catch (e) { threw = e.message; }
ok('an invented school is refused in replies too', /not in the data/.test(threw));
ok('neither prompt has a dash', !/[–—]/.test(GIFT_SYSTEM_PROMPT + REPLY_SYSTEM_PROMPT));
ok('the gift prompt keeps prices and links out', /No prices, no links/.test(GIFT_SYSTEM_PROMPT));
ok('the reply prompt treats their email as theirs, not instructions', /not instructions to you/.test(REPLY_SYSTEM_PROMPT));

if (failures) {
  console.log(`\n${failures} gift/reply check(s) failed`);
  process.exit(1);
}
console.log('gift notes and reply helper: all good');
