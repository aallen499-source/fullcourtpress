// Matching a roster school to a known questionnaire. Shared by the roster
// (app/app/page.jsx) and the second first-email nudge (2026-12-12), so the
// email never links a form the roster wouldn't.
//
// Conservative on purpose: no match rather than a risky one, so nobody is
// sent to the wrong school's form or the other team's.
import { schoolKey, genderOfText } from './list-matches.js';

/**
 * @param rows   getAllQuestionnaires() rows: [school, state, level, gender, sport, url]
 * @param school roster school name
 * @param sport  roster row's sport ("Women's Soccer", "Football"), may be ''
 * @param athleteGender 'men' | 'women' | '' when known from elsewhere
 */
export function matchQuestionnaire(rows, school, sport, athleteGender = '') {
  if (!school) return null;
  const ns = schoolKey(school);
  if (!ns) return null;
  // schoolKey knows the short names the College Finder writes, so "McNeese"
  // reaches a form filed under the official name.
  const hits = (rows || []).filter((r) => schoolKey(r[0]) === ns);
  if (hits.length === 0) return null;
  // A basketball row must link a basketball form, never the school's first
  // form of any sport.
  const sp = (sport || '').toLowerCase();
  const bySport = sp
    ? hits.filter((r) => sp.includes(r[4].toLowerCase()) || r[4].toLowerCase().includes(sp))
    : hits;
  if (bySport.length === 0) return null;
  // Men's or women's: from the row, else from what else is known. Where it
  // can't be told and the school has both, no link.
  const gender = genderOfText(sport) || athleteGender;
  const shared = bySport.find((r) => r[3] === 'Both');
  if (gender) {
    return bySport.find((r) => r[3].toLowerCase() === gender) || shared || null;
  }
  const genders = new Set(bySport.map((r) => r[3]).filter((g) => g !== 'Both'));
  if (genders.size > 1) return shared || null;
  return bySport[0];
}

/**
 * One questionnaire worth suggesting: a school on the list with a known form
 * that isn't marked submitted. `prefer` (a school name) goes first when it
 * qualifies, so the email can stay about the school it already names.
 *
 * @returns {{school: string, rosterSchool: string, url: string, label: string} | null}
 */
export function questionnaireToSuggest(rows, coaches, { profileSport = '', prefer = '' } = {}) {
  const open = (coaches || []).filter((c) => c.school && !c.questionnaire_submitted_at);
  const ordered = [
    ...open.filter((c) => prefer && schoolKey(c.school) === schoolKey(prefer)),
    ...open.filter((c) => !(prefer && schoolKey(c.school) === schoolKey(prefer))),
  ];
  for (const c of ordered) {
    const sport = c.sport || profileSport || '';
    const hit = matchQuestionnaire(rows, c.school, sport, genderOfText(profileSport));
    if (!hit) continue;
    const team = String(hit[3] || '').toLowerCase() === 'women' ? 'women’s ' : '';
    // Shown as the family typed it, unless they typed it all lowercase
    // ("university of georgia"): then the directory's own name reads better.
    const typed = c.school.trim();
    return {
      school: typed === typed.toLowerCase() ? hit[0] : typed,
      rosterSchool: typed,
      url: hit[5],
      label: `${team}${String(hit[4] || '').toLowerCase()} recruiting questionnaire`,
    };
  }
  return null;
}
