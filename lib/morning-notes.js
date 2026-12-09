// Everything the morning job drafts for /outreach, in one call (added
// 2026-12-08): gift check-ins first (lib/gift-notes.js), because they have a
// date, then the list check (lib/list-notes.js) with whatever time is left.
// Used by /api/cron/list-notes and the "Draft notes now" button.
//
// Drafts only. Nothing is sent from here.

import { draftGiftNotes } from './gift-notes.js';
import { draftListNotes, DAILY_LIMIT } from './list-notes.js';

// The routes have 60 seconds. Four gift notes take 10 to 20, and so does a
// list check run.
const TOTAL_MS = 55000;
const LIST_MIN_MS = 20000;

export async function draftMorningNotes({ admin, client }) {
  const started = Date.now();
  // A problem with the gift notes must not cost the list check its morning.
  const gift = await draftGiftNotes({ admin, client }).catch((e) => ({
    due: 0,
    drafted: 0,
    failed: [{ account: 'gift notes', error: String(e?.message || e).slice(0, 200) }],
  }));

  const left = TOTAL_MS - (Date.now() - started);
  const list = left >= LIST_MIN_MS
    ? await draftListNotes({ admin, limit: DAILY_LIMIT, client, timeoutMs: Math.min(45000, left - 5000) })
    : { checked: 0, worth: 0, drafted: 0, failed: [], later: true };

  return {
    drafted: gift.drafted + list.drafted,
    gift: { due: gift.due, drafted: gift.drafted, waiting: gift.waiting || 0 },
    list: { checked: list.checked, worth: list.worth, drafted: list.drafted, later: !!list.later },
    failed: [...(gift.failed || []), ...(list.failed || [])],
  };
}
