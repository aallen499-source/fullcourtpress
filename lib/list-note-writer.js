// Turns one athlete's list check (lib/list-check.js) into a short personal
// note in Angela's voice (added 2026-12-08).
//
// The checks decide what is worth saying. Claude only writes it, and only from
// the facts it is handed: no web search and no tools, so it cannot reach for
// anything the site doesn't already know. Angela reads and edits every draft
// on /outreach before it goes, and nothing is sent from here.
//
// Model: Claude Opus 5.5 at medium effort. A note is about 3,000 tokens in and
// 1,500 out (with thinking), so roughly 5 to 10 cents each at the Dec 2026
// API price ($4 in, $20 out per million tokens). The usage of every call is
// saved on the list_notes row, so the real cost can be checked.
//
// The API key is ANTHROPIC_API_KEY (Vercel, Production). Without it nothing
// here runs and the morning job says so.

import Anthropic from '@anthropic-ai/sdk';
import { schoolKey } from './list-matches.js';

export const LIST_NOTE_MODEL = 'claude-opus-5-5';

export const SYSTEM_PROMPT = `You draft short personal emails for Angela, who built RecruitGrid. RecruitGrid is a website where high school athletes build a list of college programs, email the coaches and fill out recruiting questionnaires. Angela reads athletes' lists herself and writes to the ones who seem stuck, with honest, specific advice. She reads your draft, edits it if she wants and sends it from her own address, so write exactly what she would send.

Who reads it: usually the athlete, a high school student. If athlete.parent is true, a parent runs the account, so write to the parent ("Hi,") and call the athlete by first name.

What you get: JSON about one account. "athlete" is the basics. "list" is the schools they added: division, the job title of each person they added there, whether they have emailed that school, questionnaire status ("done", "available" meaning RecruitGrid has the link and they haven't done it, or "none") and upcoming camps. "findings" are what the site's checks flagged. "nearby" is programs in their sport near home that are not on their list yet.

How Angela writes these:
- Open with "Hi <first name>," on its own line. If you don't have a first name, "Hi there,".
- Introduce herself in one sentence, for example "I'm Angela, and I built RecruitGrid." Then say she looked at their list.
- Say one specific thing they did well, from the data.
- Then give the two or three most useful fixes from findings, most important first. Fewer is better: a short note they act on beats a complete one they skim. Name the schools.
- wrong_contact matters most when it is there. Say who they added by job title (for example "the assistant athletic trainer at Miami") and that the email should go to the coach for their position or the recruiting coordinator. Don't say the person won't pass it on.
- all_d1 or short_list: suggest 3 to 5 schools from nearby that fit what you know (position, size, GPA, intended major), with a few words on why. If every school on their list is D1, pick from other levels and say kindly, without judging their talent, that most college athletes play outside D1. If any school on their list is not D1, don't bring up D1 at all.
- questionnaires: name the schools where one is available and say the link is on their list in RecruitGrid.
- none_emailed: encourage them to send the first email this week, naming one school to start with.
- profile_gaps: mention at most one, the one a coach in their sport would look for first. "published" means coaches can't see their profile yet.
- camps: mention a camp only if it fits naturally, by school and date.
- End by inviting a reply, for example to ask about any school on the list. Sign off with "Angela" and "RecruitGrid" on two lines.

Rules Angela always follows:
- Plain text only: no markdown, bold or headings. Short paragraphs. A few lines starting with "- " are fine for a list of schools.
- Keep the body under 200 words.
- Never use an em dash or an en dash. Use a comma, a period or the word "to".
- No serial comma: write "A, B and C", never "A, B, and C".
- No prices, plans, upgrades, links or sales language. This note is help, not a pitch.
- Use only facts in the data. Don't invent stats, offers, coach names, deadlines, scholarships, academic programs, majors or what a coach thinks, and don't promise results.
- Suggest schools only from nearby, spelled exactly as given there.
- Don't mention checks, data, AI or that the note was drafted.

Subject: short and specific to them, under 8 words, sentence case, no exclamation mark. Don't count the steps or fixes in it, because Angela may add or cut one. For example "Your list, and a few next steps".

suggested_schools: every school from nearby that the body names, spelled as in nearby. Empty if the body suggests none.`;

export const NOTE_SCHEMA = {
  type: 'object',
  properties: {
    subject: { type: 'string' },
    body: { type: 'string' },
    suggested_schools: { type: 'array', items: { type: 'string' } },
  },
  required: ['subject', 'body', 'suggested_schools'],
  additionalProperties: false,
};

export function userMessage(facts) {
  return `Draft the note for this account.\n\n${JSON.stringify(facts, null, 2)}`;
}

const SIGN_OFF = 'Angela\nRecruitGrid';

/**
 * Checks a draft against her rules and the data. Fixes what can be fixed
 * safely (dashes, the sign-off) and reports the rest. A draft that suggests a
 * school the data didn't offer is refused outright: that is the one mistake
 * Angela might not catch, because the school sounds plausible.
 *
 * @returns {{ ok: boolean, subject: string, body: string, warnings: string[], reason?: string }}
 */
export function cleanNote(raw, facts) {
  const warnings = [];
  let subject = String(raw?.subject || '').trim();
  let body = String(raw?.body || '').replace(/\r\n/g, '\n').trim();
  if (!subject || !body) return { ok: false, subject, body, warnings, reason: 'empty subject or body' };

  const offered = new Set((facts?.nearby || []).map((n) => schoolKey(n.school)));
  const strays = (raw?.suggested_schools || []).filter((s) => !offered.has(schoolKey(s)));
  if (strays.length) {
    return { ok: false, subject, body, warnings, reason: `suggested schools not in the data: ${strays.join(', ')}` };
  }

  if (/[–—]/.test(subject + body)) {
    subject = subject.replace(/\s*[–—]\s*/g, ', ');
    body = body.replace(/\s*[–—]\s*/g, ', ');
    warnings.push('Dashes were replaced with commas. Read those sentences.');
  }
  if (/\*\*|^#+\s/m.test(body)) {
    body = body.replace(/\*\*/g, '').replace(/^#+\s*/gm, '');
    warnings.push('Markdown was removed.');
  }
  if (/\b[\w'’-]+, [\w'’ -]+, (and|or) /.test(body)) warnings.push('Possible serial comma.');
  if (/https?:\/\/|www\./i.test(body)) warnings.push('Has a link.');
  if (/\$\d|\bprice|\bupgrade|\bplan\b/i.test(body)) warnings.push('Mentions money or plans.');
  // Both slipped into the first real drafts (Dec 8): a subject promising
  // "three next steps" over a note with four, and "most players compete
  // outside D1" to an athlete with no D1 school on the list.
  if (/\b(\d|one|two|three|four|five)\s+(\w+\s+)?(steps?|fix(es)?|things?|ideas?|tips?)\b/i.test(subject)) {
    warnings.push('The subject counts steps. Check it matches the note.');
  }
  const levels = (facts?.list || []).map((s) => s.level).filter(Boolean);
  const allD1 = levels.length > 0 && levels.every((l) => l === 'D1');
  if (!allD1 && /outside (of )?(D1|Division I)\b/i.test(body)) {
    warnings.push('Says most athletes play outside D1, but the list is not all D1.');
  }

  if (!body.endsWith(SIGN_OFF)) {
    body = body.replace(/\n*(Angela)?\s*(RecruitGrid)?\s*$/, '').trimEnd() + `\n\n${SIGN_OFF}`;
  }
  const words = body.split(/\s+/).length;
  if (words > 260) warnings.push(`Long: ${words} words.`);

  return { ok: true, subject, body, warnings };
}

/**
 * One call to Claude for one account. Throws on anything other than a usable
 * draft, with a message short enough to log.
 *
 * @param facts     checkList(...).facts
 * @param client    an Anthropic client (tests and scripts pass their own)
 * @param timeoutMs give up on this one after this long; it is tried again
 *                  another morning
 */
export async function writeListNote(facts, { client, timeoutMs = 45000 } = {}) {
  const anthropic = client || new Anthropic();
  const res = await anthropic.beta.messages.create({
    model: LIST_NOTE_MODEL,
    max_tokens: 16000,
    // If Claude declines, the API retries on the model Anthropic recommends
    // instead of returning nothing. Unlikely for these notes; cheap insurance.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: NOTE_SCHEMA } },
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userMessage(facts) }],
  }, { timeout: timeoutMs, maxRetries: 0 });

  if (res.stop_reason === 'refusal') throw new Error('Claude declined to write this one');
  if (res.stop_reason === 'max_tokens') throw new Error('ran out of room');
  const text = res.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('the reply was not the expected format');
  }
  const note = cleanNote(raw, facts);
  if (!note.ok) throw new Error(note.reason);
  return {
    ...note,
    model: res.model || LIST_NOTE_MODEL,
    usage: { input: res.usage?.input_tokens || 0, output: res.usage?.output_tokens || 0 },
  };
}
