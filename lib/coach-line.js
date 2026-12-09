// The coach-email helper (added 2026-12-08). In "Write to your coaches",
// every template has one personal line in [brackets]: why this program,
// what's new, one thing from camp. Most athletes leave it empty or skip the
// coach, and the Dec 7 read showed the gap: 15 new athletes added schools,
// 6 emailed a coach. "Help me write it" turns what the athlete knows, plus
// the true facts on file, into up to three versions of that one line. The
// athlete picks one, edits it and sends the email themselves, as before.
//
// The rule that shapes everything here, from the template itself: "A blank
// says less than a guess." Claude gets no facts about the program beyond its
// name, level and state, and is told to invent nothing. With nothing real to
// say it writes no line and asks the athlete one question instead.
//
// Claude never gets the athlete's name, email, phone, high school, stats or
// how they rank the school (dream, target, safety). See /privacy.

import { schoolKey } from './list-matches.js';
import { SPORT_SCHOOLS } from './college-sports-data.js';
import { SCHOOL_STATES } from './college-states.js';
import { callClaude } from './list-note-writer.js';

export const COACH_LINE_DAILY = 20;
const DAY = 24 * 60 * 60 * 1000;

let stateMap = null;
/** A school's two-letter state, only where the name points at one state. */
export function stateOfSchool(school) {
  if (!stateMap) {
    const seen = new Map();
    for (const [name, , st] of SPORT_SCHOOLS) {
      const k = schoolKey(name);
      if (!k || !st) continue;
      if (!seen.has(k)) seen.set(k, new Set());
      seen.get(k).add(st);
    }
    for (const [name, st] of Object.entries(SCHOOL_STATES)) {
      const k = schoolKey(name);
      if (k && st && !seen.has(k)) seen.set(k, new Set([st]));
    }
    stateMap = new Map([...seen].filter(([, s]) => s.size === 1).map(([k, s]) => [k, [...s][0]]));
  }
  return stateMap.get(schoolKey(school)) || '';
}

const day = (ms) => new Date(ms).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'America/Los_Angeles' });
const ymdDay = (ymd) => {
  const [y, m, d] = String(ymd || '').split('-').map(Number);
  return y ? new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }) : '';
};

/** Their own words, tidied: links, addresses and phone numbers out. */
export function cleanWords(text, max = 400) {
  return String(text || '')
    .replace(/\b[\w.+-]+@[\w-]+\.[\w.-]+\b/g, '')
    .replace(/\bhttps?:\/\/\S+|\bwww\.\S+/gi, '')
    .replace(/(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

/**
 * What Claude may use for one line. Pure, so it can be tested.
 *
 * @param o.purpose  what the template's line is for (its [bracket] text)
 * @param o.profile  profiles row: sport, position, grad_year, school_state, intended_major
 * @param o.coach    coaches row: school, level, last_emailed_at, questionnaire_submitted_at
 * @param o.camp     { name, date (YYYY-MM-DD), saved } or null: a camp at this school
 * @param o.newFilmAt the athlete's newest film, if any (created_at)
 * @param o.words    what the athlete typed, if anything
 */
export function lineFacts({ purpose, profile = {}, coach = {}, camp = null, newFilmAt = null, words = '', now = Date.now() }) {
  const home = String(profile.school_state || '').trim().toUpperCase();
  const state = stateOfSchool(coach.school);
  const film = Date.parse(newFilmAt || '');
  const emailed = Date.parse(coach.last_emailed_at || '');
  const qDone = Date.parse(coach.questionnaire_submitted_at || '');
  const campDate = /^\d{4}-\d{2}-\d{2}$/.test(String(camp?.date || '')) ? camp.date : '';
  const upcoming = campDate && Date.parse(`${campDate}T23:59:59Z`) >= now;
  return {
    line: String(purpose || 'One personal line for this coach.').replace(/^\[|\]$/g, '').slice(0, 400),
    athlete: {
      sport: profile.sport || '',
      position: profile.position || '',
      classOf: profile.grad_year ? String(profile.grad_year) : '',
      homeState: home,
      intendedMajor: String(profile.intended_major || '').slice(0, 80),
    },
    school: {
      name: String(coach.school || '').slice(0, 120),
      level: coach.level || '',
      state,
      sameStateAsHome: !!(home && state && home === state),
    },
    withThisSchool: {
      emailedBefore: emailed ? day(emailed) : null,
      questionnaireDone: qDone ? day(qDone) : null,
      camp: campDate && camp?.name
        ? { name: String(camp.name).slice(0, 120), date: ymdDay(campDate), when: upcoming ? 'coming up' : 'already happened', saved: !!camp.saved }
        : null,
    },
    newFilm: film && now - film < 45 * DAY ? `added ${day(film)}` : null,
    theirWords: cleanWords(words),
  };
}

export const COACH_LINE_SYSTEM = `You help a high school athlete write one line in an email to a college coach. The rest of the email is already written: a greeting, their position, class year, measurements, stats, GPA, a link to their profile and film, and a polite close. You write only the one personal line that goes in the middle. "line" says what that line is for.

You get what the athlete told you ("theirWords", maybe rough, maybe empty), a few facts about them and the school, and their history with this school. Write up to 3 versions of the line for them to choose from: each one sentence, two at most, under 30 words. Write in the athlete's own voice: plain, polite and sure of themselves, the way a serious teenager writes when they are trying hard. Not a sales pitch and not an adult's business letter. Make the versions different from each other, not the same sentence reworded.

The truth rules matter more than anything else:
- Every claim must come from theirWords or the facts given. Never invent anything about the program (style of play, coaches, players, majors offered, facilities, rankings, records, history, location details) or about the athlete (feelings, visits, games watched, plans, offers) that you weren't given.
- You may state what the facts say: the school's level and state, that the athlete is from the same state, a camp at the school and its date, that they filled out the questionnaire, that they added new film.
- Their intended major is their own plan, nothing more. Never tie it to the school: no "study nursing at Western Oregon", "your nursing program" or "work toward a nursing degree there", and nothing that suggests the school offers it. Say it as a plain fact about them, like "I plan to study nursing".
- Add no feelings, opinions or story they didn't give: no "stood out to me", "could see myself", "ever since", "dream school", "fell in love with", and no order of events they didn't state.
- Don't describe how they would fit the team (their position, role, minutes or the team's system) unless theirWords says it.
- A camp with "saved": true is one they plan to attend if it's coming up. A camp that isn't saved: you may mention it or ask about it, never say they are going.
- Don't repeat what the email already has: stats, measurements, GPA, the profile link, position and class year.
- If theirWords has something real, build the line around it, keeping their meaning. Don't add reasons they didn't give.
- If there is nothing true and specific to say, return no lines. Put one short, friendly question in "ask" that would get them to tell you something real, like "What made you add Utah State to your list?". Otherwise "ask" is empty.

Style: no flattery ("your amazing program"), no exclamation marks, no emojis, no links, no em dashes or en dashes, and no serial comma (write "A, B and C"). Don't start with "Hi" or "Coach", and don't thank them for reading.`;

export const COACH_LINE_SCHEMA = {
  type: 'object',
  properties: {
    lines: { type: 'array', items: { type: 'string' } },
    ask: { type: 'string' },
  },
  required: ['lines', 'ask'],
  additionalProperties: false,
};

/** Up to three short, clean lines, or a question back to the athlete. */
export function cleanLines(raw) {
  const fix = (t) => String(t || '')
    .replace(/\s*[–—]\s*/g, ', ')
    .replace(/\*\*/g, '')
    .replace(/!+/g, '.')
    .replace(/\bhttps?:\/\/\S+/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^["“]|["”]$/g, '');
  const lines = [...new Set((raw?.lines || []).map(fix).filter((t) => t.length >= 8 && t.length <= 280))].slice(0, 3);
  const ask = lines.length ? '' : fix(raw?.ask) || 'What made you add this school to your list?';
  return { lines, ask };
}

export async function writeCoachLines(facts, { client, timeoutMs = 25000 } = {}) {
  const call = await callClaude({
    system: COACH_LINE_SYSTEM,
    schema: COACH_LINE_SCHEMA,
    content: JSON.stringify(facts, null, 2),
    client,
    timeoutMs,
    effort: 'low',
  });
  return { ...cleanLines(call.raw), model: call.model, usage: call.usage };
}
