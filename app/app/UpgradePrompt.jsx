'use client';

// The prompt a free account sees at a limit: the ten-coach roster, the two
// film uploads, or the spreadsheet import. Since 2026-12-01 also from the
// Coach Finder strip on the roster ('finder'), which a family sees at three
// schools, because fourteen of seventeen list-builders stopped at three or
// four and never met the ten-school limit at all.
//
// Rewritten 2026-11-11 after a family wrote back with 130 schools and over
// 2,000 emails kept in another tool and 10 here. The old prompt sold the plan
// with import listed last, "if you already track this somewhere", which was
// the whole reason for a family like that to pay, and it did not exist yet.
// Now it leads with bringing the list over, and the month-to-month price
// comes first because this is the family the monthly plan was made for.
//
// 2026-12-07: at the ten-school limit the first thing offered is sending the
// account to a parent (one email, app/api/parent-upgrade), because the
// athletes reaching the limit are mostly 14 to 16 and none of them had paid.
// The student's own buttons stay, all plain, and import moved into the plan
// list so the box stays about the same size.
//
// Only what the plan genuinely gates goes in the list. Templates, camp
// reminders and follow-up nudges are free for everyone, and the footnote
// says so, because selling someone what they already have is the fastest
// way to earn a refund and lose trust.

import { useState } from 'react';

const BOX = { border: '1px solid var(--line)', borderRadius: 10, padding: '14px 16px', marginBottom: 14 };

/**
 * @param {object} props
 * @param {'coaches'|'film'|'import'|'finder'} props.reason
 * @param {number} props.freeLimit          free coach slots
 * @param {{count:number, atLeast?:boolean, sport:string, nearby:number, states:string[]}} [props.finder]
 *   the strip's numbers, for reason 'finder'
 * @param {number} [props.campWindowDays]   how far ahead the free camp list reaches
 * @param {() => void} props.onClose
 * @param {() => void} props.onComparePlans
 * @param {(planId: 'monthly'|'annual') => void} props.onCheckout
 * @param {string} [props.parentEmail]   a linked parent, to fill the box in
 * @param {string} [props.parentSentTo]  masked address it already went to
 * @param {(masked: string) => void} [props.onParentSent]
 */
export default function UpgradePrompt({ reason, freeLimit, spentCount = 0, campWindowDays = 45, finder = null, onClose, onComparePlans, onCheckout, parentEmail = '', parentSentTo = '', onParentSent }) {
  const atWall = reason === 'coaches';
  const roster = atWall || reason === 'import';
  const [parentAddr, setParentAddr] = useState(parentEmail);
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState(parentSentTo);
  const [sendError, setSendError] = useState('');

  async function sendToParent(e) {
    e.preventDefault();
    setSendError('');
    setSending(true);
    try {
      const res = await fetch('/api/parent-upgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: parentAddr.trim() }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.ok) {
        setSendError(body.error || "That didn't send. Try again.");
        return;
      }
      setSentTo(body.sentTo || parentAddr.trim());
      onParentSent?.(body.sentTo || '');
    } catch {
      setSendError("Couldn't reach RecruitGrid. Check the connection and try again.");
    } finally {
      setSending(false);
    }
  }
  const isFinder = reason === 'finder';
  // Where a parent is asked to pay: the ten-coach wall, and (since Dec 8
  // 2026) the Coach Finder lock and the tenth free coach address, the other
  // two moments a family wants the paid part most.
  const askParent = atWall || isFinder;
  const finderReach = finder
    ? `${finder.atLeast ? 'over ' : ''}${finder.count.toLocaleString('en-US')} ${(finder.sport || '').toLowerCase()} programs`.replace(/ +/g, ' ')
      + (finder.nearby && finder.states?.length ? `, ${finder.nearby.toLocaleString('en-US')} of them in ${finder.states.join(' and ')}` : '')
    : 'the programs in your sport';
  const title =
    reason === 'coaches' ? `You've filled all ${freeLimit} free coach slots`
    : isFinder ? 'Coach Finder is on the Athlete plan'
    : reason === 'import' ? 'Importing a list is on the Athlete plan'
    : "You've used both free film uploads";
  const lead =
    reason === 'coaches' ? 'That means you’re actually working this. Most families never get past three.'
      // A school removed after writing to its coach keeps its spot
      // (supabase/83), so the list can show fewer than the limit. Say why.
      + (spentCount === 1 ? ' That count includes one school you removed after writing to the coach, which keeps its spot on the Free plan.'
        : spentCount > 1 ? ` That count includes ${spentCount} schools you removed after writing to the coaches, which keep their spots on the Free plan.` : '')
    : isFinder ? `It has coach addresses for ${finderReach}. Pick a state and division, then add each coach to your list with one click instead of looking schools up one at a time.`
    : reason === 'import' ? 'Paste it from a spreadsheet or upload a CSV, and every school lands on your roster in one go.'
    : 'YouTube and Hudl links stay unlimited on Free, so you can paste one of those instead. The Athlete plan lifts the upload cap if you’d rather host the file here.';

  const checkout = (plan) => { onCheckout(plan); onClose(); };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--sub)', margin: '0 0 16px' }}>{lead}</p>

        {askParent && (
          <div style={{ ...BOX, borderColor: 'var(--gold, #c9a227)', background: 'rgba(232,179,60,0.07)' }}>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Does a parent pay for things like this?</div>
            {sentTo ? (
              <div role="status" style={{ fontSize: 13.5, lineHeight: 1.6 }}>
                Sent to <b>{sentTo}</b>. Nothing changes until they upgrade{atWall ? `, and your ${freeLimit} schools stay as they are` : ''}.
              </div>
            ) : (
              <>
                <div style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--sub)', marginBottom: 10 }}>
                  We&apos;ll send them what you&apos;ve built so far and what the Athlete plan adds. They can upgrade
                  your account from the email. Nothing changes until they do.
                </div>
                <form onSubmit={sendToParent} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <input
                    type="email"
                    required
                    aria-label="Parent's email"
                    placeholder="parent@email.com"
                    value={parentAddr}
                    onChange={(e) => { setParentAddr(e.target.value); setSendError(''); }}
                    style={{
                      flex: '1 1 14rem', minWidth: 0, padding: '0.5625rem 0.625rem', border: '1px solid var(--line)',
                      borderRadius: '0.25rem', fontFamily: 'var(--font-body), sans-serif', fontSize: '0.875rem',
                      background: '#fff', color: 'var(--ink)',
                    }}
                  />
                  <button type="submit" className="btn gold" disabled={sending || !parentAddr.trim()}>
                    {sending ? 'Sending…' : 'Send to my parent'}
                  </button>
                </form>
                {sendError && <p role="alert" className="error" style={{ margin: '8px 0 0', fontSize: 13 }}>{sendError}</p>}
              </>
            )}
          </div>
        )}

        <div style={BOX}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>The Athlete plan {(roster && !atWall) || isFinder ? 'also ' : ''}adds</div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, lineHeight: 1.8, color: 'var(--sub)' }}>
            <li>Unlimited coaches and film uploads</li>
            {atWall && <li><b>Spreadsheet import:</b> bring a list you keep somewhere else</li>}
            {!isFinder && <li><b>Coach Finder:</b> every coach in your sport, by state and division, with addresses</li>}
            <li><b>The full verified camp list:</b> every camp all season, not just the next {campWindowDays} days</li>
            {!roster && <li>Spreadsheet import for your roster</li>}
            {!atWall && <li>Shareable single-clip film links</li>}
          </ul>
          <div style={{ fontSize: 12.5, color: 'var(--sub)', marginTop: 10 }}>
            Your email templates, camp reminders and follow-up nudges stay free on every plan.
            {isFinder ? ' So does the coach’s address for the first 10 schools you add yourself.' : ''}
          </div>
        </div>

        <p style={{ fontSize: 13.5, lineHeight: 1.6, margin: '0 0 6px' }}>
          {askParent ? (
            <>
              {/* {' '} on purpose: see the SWC note on spaces after a tag. */}
              <b>Paying yourself?</b>{' '}<b>$12 a month</b>, cancel any time. Or <b>$79 for the year</b>, which saves $65.
            </>
          ) : (
            <>
              <b>$12 a month</b>, cancel any time. Or <b>$79 for the year</b>, which saves $65 and costs less than a
              single camp registration.
            </>
          )}{' '}
          <button
            type="button"
            onClick={() => { onClose(); onComparePlans(); }}
            style={{ background: 'none', border: 0, padding: 0, font: 'inherit', color: 'inherit', textDecoration: 'underline', cursor: 'pointer' }}
          >
            Compare plans
          </button>
        </p>

        <div className="modal-actions" style={{ flexWrap: 'wrap' }}>
          <button type="button" className="btn ghost" onClick={onClose}>Not now</button>
          <button type="button" className="btn ghost" onClick={() => checkout('annual')}>$79 a year</button>
          <button type="button" className={askParent ? 'btn ghost' : 'btn gold'} onClick={() => checkout('monthly')}>
            {askParent ? '$12 a month' : 'Start for $12 a month'}
          </button>
        </div>
      </div>
    </div>
  );
}
