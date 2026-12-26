// Partner finder (added 2026-12-19). Once a week it looks for adults who
// already work with high school athletes in the states Angela picks: club
// teams, trainers and sports photographers (the Tyler and Logan kind). Each
// one becomes a card on /outreach with a drafted note offering their own
// Season Pass code. Angela reads, edits and sends every note herself from her
// own mail; nothing here sends anything. (A partner who says yes can then be
// emailed their code from the page: lib/emails/partner-code.js.)
//
// Two Claude calls:
//   1. Research, with web search and web fetch. Claude finds businesses and
//      reads their own websites for what they do and a business email.
//   2. Writing, no tools, structured output (callClaude in
//      lib/list-note-writer.js): turns the research into rows and notes.
// Then every lead's website is fetched here, and its email only counts as
// confirmed if that exact address is on the business's own page. A 200 and a
// right-looking title prove nothing (see the questionnaire link mess).
//
// Rules the prompts carry: business contact details from the business's own
// public site only. Never players, parents, minors or personal social
// accounts. Nothing behind a login or a CAPTCHA.
//
// Cost (Dec 2026 prices): web search is $10 per 1,000 searches, capped at 10 a
// run; page text and search results bill as input tokens at Opus 5.5's $4 per
// million, output at $20. Expect roughly 50 cents to $1 a run, once a week.
// Usage is saved on every lead and in partner_finder_settings.last_run.

import Anthropic from '@anthropic-ai/sdk';
import { randomUUID } from 'node:crypto';
import { callClaude, LIST_NOTE_MODEL } from './list-note-writer.js';

export const PARTNER_KINDS = {
  club: 'Club teams',
  trainer: 'Trainers',
  photographer: 'Photographers',
};

export const STATE_NAMES = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado',
  CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia',
  HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas',
  KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts',
  MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana',
  NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico',
  NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma',
  OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina',
  SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia',
  WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
};

// At most this many new partners a week, across all states.
export const WEEKLY_LIMIT = 5;
// One follow-up, this many days after the first note.
export const FOLLOW_UP_DAYS = 14;

// The commercial mailbox (same as the newsletter footer). A business email
// that offers a discount is commercial, so it carries the address and a way
// to say no.
// Warmer wording, her ask on Dec 19: the opt-out reads as a P.S. and the
// address sits last on its own line.
const POSTAL = 'RecruitGrid, 9620 S Las Vegas Blvd, Suite E4 #1146, Las Vegas, NV 89123';
const SIGNATURE = 'Thank you for all you do for these athletes.\n\nAngela\nRecruitGrid\nrecruitgrid.app';
const FOOTER = `P.S. If the timing isn't right, no worries at all. Just reply "no thanks" and I won't follow up.\n\n${POSTAL}`;

export function withSignature(body) {
  return `${body.trimEnd()}\n\n${SIGNATURE}\n\n${FOOTER}`;
}

/** The one follow-up, two weeks after the first note. Written here, not by Claude. */
export function followUpNote(lead) {
  const who = lead.kind === 'club' ? `${lead.name} families` : 'the families you work with';
  return {
    subject: `Re: ${lead.note_subject || 'A code for your families'}`,
    body: withSignature(
      `Hi again,\n\nJust floating this back up in case it got buried. If a code for ${who} would help, I'm glad to set it up, along with a printable card.`
    ),
  };
}

// Her rules for anything a reader sees: no em or en dashes.
function noDashes(s) {
  return String(s || '')
    .replace(/(\d)\s*[–—]\s*(\d)/g, '$1 to $2')
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/ , /g, ', ');
}

export function domainOf(url) {
  try {
    return new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
}

// Sites people use for a page rather than a website of their own. A lead on
// one of these is a personal account, not a business site, so it's dropped.
const NOT_A_BUSINESS_SITE = /(^|\.)(instagram|facebook|tiktok|x|twitter|linkedin|youtube|yelp|google|maxpreps|hudl|ncsasports|fieldlevel|gofundme|linktr)\.(com|ee)$/;

const RESEARCH_SYSTEM = `You research possible local partners for RecruitGrid, a website that helps high school athletes find college recruiting questionnaires, coach emails and camps at every level, from D1 to junior college. Angela, who built it, offers partners a code that takes $14 off RecruitGrid's Season Pass for the families they work with.

A good partner is a local business or organization, with its own website, that works directly with high school athletes (roughly ages 14 to 18) and their families:
- club: youth club or travel teams with high school age teams (any sport)
- trainer: sports performance, speed, skills or strength trainers with high school athletes
- photographer: sports photographers or videographers who sell to high school athletes and families

How to work:
- Use web_search to find candidates in the state and kinds you are given. Spread across cities and kinds.
- Use web_fetch to open each candidate's own website (home, about, contact pages) to confirm what they do and to find a business contact email exactly as it is written on the page.
- Skip: national chains and franchises' corporate sites, recruiting services, colleges, high schools and school districts, leagues and governing bodies, anyone without their own website, and every domain on the skip list.
- Never collect or report anything about players, parents or other minors. Never use personal social media accounts. Don't open anything behind a login or a CAPTCHA.
- Only report what you read on the business's own site. If you can't find an email on their site, say "none". Never guess an address.

Finish with a plain text report, one block per business, up to the number asked for:
name, kind (club, trainer or photographer), city, sports, website URL, the exact URL of the page where the email appears, the email exactly as shown (or none), and one or two sentences of specific facts from their site that make them a fit (for example the age groups they coach or that they post college commitments).`;

const WRITE_SYSTEM = `You turn research about possible partners into rows and draft one short email to each, for Angela, who built RecruitGrid. RecruitGrid helps high school athletes find college recruiting questionnaires, coach emails and camps at every level, from D1 to junior college. She reads each draft, edits it if she wants and sends it from her own address, so write exactly what she would send.

The offer: their own code, for example STORM25, that takes $14 off RecruitGrid's Season Pass, so their families pay $25 instead of $39 for four months. Angela can also send a printable card they can hand out. The code isn't made yet, so offer to set it up.

How Angela writes these:
- Open with "Hi," or, for a club, "Hi Coach,". Never use a person's name.
- Introduce herself and RecruitGrid in one or two sentences.
- Say one specific thing she noticed about them, from the research only.
- Make the offer in one or two sentences, naming the example code.
- End with a short, kind line like "No pressure at all." Don't thank them or sign off: a thank-you line, her signature and her mailing address are added after.

Rules:
- Plain text. Under 120 words. Short paragraphs.
- Never use an em dash or an en dash. Use a comma, a period or the word "to".
- No serial comma: write "A, B and C", never "A, B, and C".
- No links. No hype or sales language. Don't promise results.
- Use only facts in the research. Don't invent names, numbers or claims.

subject: short, sentence case, under 8 words, no exclamation mark, for example "A code for Storm Volleyball families".
suggested_code: capital letters and digits only, 5 to 15 characters, a short form of their name followed by 25.
email: exactly as in the research, or "" if it said none.
why: one sentence for Angela on why they fit. found_on: a few words on where the email came from, for example "their Contact page".
Leave out any business the research says has no website of its own.`;

const LEAD_SCHEMA = {
  type: 'object',
  properties: {
    leads: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          kind: { type: 'string', enum: ['club', 'trainer', 'photographer'] },
          city: { type: 'string' },
          sports: { type: 'string' },
          website: { type: 'string' },
          contact_url: { type: 'string' },
          email: { type: 'string' },
          why: { type: 'string' },
          found_on: { type: 'string' },
          suggested_code: { type: 'string' },
          subject: { type: 'string' },
          body: { type: 'string' },
        },
        required: ['name', 'kind', 'city', 'sports', 'website', 'contact_url', 'email', 'why', 'found_on', 'suggested_code', 'subject', 'body'],
        additionalProperties: false,
      },
    },
  },
  required: ['leads'],
  additionalProperties: false,
};

/** Fetch a page as text, or '' if it won't load. Never throws. */
async function pageText(url, timeoutMs = 8000) {
  if (!url) return '';
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; RecruitGrid partner check; +https://recruitgrid.app)' },
    });
    if (!res.ok) return '';
    return (await res.text()).slice(0, 2_000_000);
  } catch {
    return '';
  }
}

/** True when this exact address appears on the page (plain, mailto or &#64;). */
function emailOnPage(email, html) {
  if (!email || !html) return false;
  const e = email.toLowerCase();
  const h = html.toLowerCase().replace(/&#0*64;|&commat;|%40/g, '@').replace(/&#0*46;|&period;/g, '.');
  return h.includes(e);
}

async function research({ anthropic, state, kinds, n, skip, deadline }) {
  const stateName = STATE_NAMES[state] || state;
  const tools = [
    {
      type: 'web_search_20260209',
      name: 'web_search',
      max_uses: 10,
      user_location: { type: 'approximate', region: stateName, country: 'US' },
      blocked_domains: ['instagram.com', 'facebook.com', 'tiktok.com', 'x.com', 'twitter.com', 'linkedin.com'],
    },
    { type: 'web_fetch_20260209', name: 'web_fetch', max_uses: 15, max_content_tokens: 6000 },
  ];
  const ask =
    `Find up to ${n} possible partners in ${stateName} (${state}).\n` +
    `Kinds to look for: ${kinds.join(', ')}.\n` +
    `Skip list (already found, don't report): ${skip.length ? skip.join(', ') : 'none'}.`;
  const messages = [{ role: 'user', content: ask }];
  const usage = { input: 0, output: 0, searches: 0, fetches: 0 };
  let res;
  // Web search can pause a long turn; carry on a few times while time allows.
  for (let round = 0; round < 4; round++) {
    const left = deadline - Date.now();
    if (left < 20000) throw new Error('ran out of time while searching');
    res = await anthropic.messages.create({
      model: LIST_NOTE_MODEL,
      max_tokens: 16000,
      output_config: { effort: 'medium' },
      system: RESEARCH_SYSTEM,
      tools,
      messages,
    }, { timeout: left - 15000, maxRetries: 0 });
    usage.input += res.usage?.input_tokens || 0;
    usage.output += res.usage?.output_tokens || 0;
    usage.searches += res.usage?.server_tool_use?.web_search_requests || 0;
    usage.fetches += res.usage?.server_tool_use?.web_fetch_requests || 0;
    if (res.stop_reason !== 'pause_turn') break;
    messages.push({ role: 'assistant', content: res.content });
  }
  if (res.stop_reason === 'refusal') throw new Error('Claude declined the search');
  const text = res.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
  if (!text) throw new Error(`the search ended without a report (${res.stop_reason})`);
  return { text, usage };
}

/**
 * Find and draft up to WEEKLY_LIMIT new partners. Never sends anything.
 * Returns a short summary; throws only when nothing could run at all.
 */
export async function findPartners({ admin, client, budgetMs = 270000 } = {}) {
  const started = Date.now();
  const deadline = started + budgetMs;
  const anthropic = client || new Anthropic();
  const runId = randomUUID();

  const { data: settings } = await admin.from('partner_finder_settings').select('*').eq('id', 1).maybeSingle();
  const states = (settings?.states?.length ? settings.states : ['NV']).filter((s) => STATE_NAMES[s]);
  const kinds = (settings?.kinds?.length ? settings.kinds : Object.keys(PARTNER_KINDS)).filter((k) => PARTNER_KINDS[k]);
  if (!states.length || !kinds.length) return { added: 0, note: 'No states or kinds picked.' };

  // A different state each week when several are picked, so the five a week
  // aren't all from the first one.
  const week = Math.floor(started / (7 * 86400000));
  const state = states[week % states.length];

  const { data: known } = await admin.from('partner_leads').select('domain');
  const skip = (known || []).map((r) => r.domain).filter(Boolean);

  await admin.from('partner_finder_settings').update({ last_run_at: new Date().toISOString() }).eq('id', 1);

  let summary;
  try {
    const found = await research({ anthropic, state, kinds, n: WEEKLY_LIMIT + 2, skip, deadline });

    const left = deadline - Date.now();
    if (left < 15000) throw new Error('ran out of time before writing the notes');
    const wrote = await callClaude({
      client: anthropic,
      system: WRITE_SYSTEM,
      schema: LEAD_SCHEMA,
      content: `State: ${STATE_NAMES[state]} (${state})\n\nResearch:\n${found.text}`,
      timeoutMs: Math.min(90000, left - 10000),
      effort: 'low',
    });

    const usage = {
      input: found.usage.input + wrote.usage.input,
      output: found.usage.output + wrote.usage.output,
      searches: found.usage.searches,
      fetches: found.usage.fetches,
    };

    const seen = new Set(skip);
    const rows = [];
    for (const l of wrote.raw.leads || []) {
      if (rows.length >= WEEKLY_LIMIT) break;
      if (!kinds.includes(l.kind)) continue;
      const domain = domainOf(l.website);
      if (!domain || seen.has(domain) || NOT_A_BUSINESS_SITE.test(domain)) continue;

      // The business's own pages, as they are now. No website, no lead.
      const home = await pageText(l.website);
      if (!home) continue;
      const contactUrl = l.contact_url && domainOf(l.contact_url) === domain ? l.contact_url : '';
      const contact = contactUrl && contactUrl !== l.website ? await pageText(contactUrl) : '';
      const email = String(l.email || '').trim().toLowerCase();
      const validEmail = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email) ? email : '';
      const confirmed = !!validEmail && (emailOnPage(validEmail, contact) || emailOnPage(validEmail, home));

      seen.add(domain);
      rows.push({
        run_id: runId,
        state,
        kind: l.kind,
        name: noDashes(l.name).slice(0, 120),
        city: noDashes(l.city).slice(0, 80),
        sports: noDashes(l.sports).slice(0, 120),
        website: l.website,
        domain,
        contact_url: contactUrl || l.website,
        email: validEmail || null,
        email_confirmed: confirmed,
        why: noDashes(l.why).slice(0, 400),
        found_on: noDashes(l.found_on).slice(0, 120),
        suggested_code: String(l.suggested_code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15) || null,
        note_subject: noDashes(l.subject).slice(0, 120),
        note_body: withSignature(noDashes(l.body)),
        usage,
      });
    }

    if (rows.length) {
      const { error } = await admin.from('partner_leads').insert(rows);
      if (error) throw new Error(`couldn't save: ${error.message}`);
    }
    summary = {
      ok: true,
      state,
      added: rows.length,
      confirmed: rows.filter((r) => r.email_confirmed).length,
      usage,
      seconds: Math.round((Date.now() - started) / 1000),
    };
  } catch (err) {
    summary = { ok: false, state, added: 0, error: String(err?.message || err), seconds: Math.round((Date.now() - started) / 1000) };
  }

  summary.finished_at = new Date().toISOString();
  await admin.from('partner_finder_settings').update({ last_run: summary }).eq('id', 1);
  return summary;
}
