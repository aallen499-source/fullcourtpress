'use client';

// The card under "Write to your first coach" on Today: who to write to at one
// school, and one button that puts the address on the roster and opens the
// email. Which schools and which person is decided in lib/first-coach.js.

const day = (iso) => {
  const d = new Date(iso || '');
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
};

/**
 * @param {object} props
 * @param {object} props.item   one school from GET /api/first-coach
 * @param {number} props.at     its place in the list, from 0
 * @param {number} props.count  schools in the list
 * @param {number} [props.of]   the Free plan's addresses, ever
 * @param {number} [props.left] how many are left
 */
export default function FirstCoach({ item, at, count, of = 10, left = 0, busy, error, onTeam, onWrite, onNext, onClose, onUpgrade }) {
  const links = (
    <>
      {count > 1 && <button type="button" className="fq-link" disabled={busy} onClick={onNext}>Try another school</button>}
      <button type="button" className="fq-link" onClick={onClose}>Not now</button>
    </>
  );
  const checked = day(item.checkedAt);
  const site = <a href={item.url} target="_blank" rel="noopener noreferrer">{item.host || 'the school’s staff page'} ↗</a>;

  return (
    <section className="fc" aria-label={`Who to write to at ${item.school}`}>
      <div className="fc-top">
        <b>{item.school}</b>
        {count > 1 && <span>School {at + 1} of {count}</span>}
      </div>
      {item.limit ? (
        <>
          <p className="fc-role">You&apos;ve used your {of} free coach addresses. Every coach&apos;s address is on the Athlete plan. You can also look on {site}.</p>
          <div className="fc-row">
            <button type="button" className="btn gold" onClick={onUpgrade}>See plans</button>
            {links}
          </div>
        </>
      ) : item.needTeam ? (
        <>
          <div className="fc-name">Men&apos;s or women&apos;s team?</div>
          <p className="fc-role">Pick yours and we&apos;ll show the right coach. We only ask once.</p>
          <div className="fc-row">
            <button type="button" className="btn gold" disabled={busy} onClick={() => onTeam('men')}>Men&apos;s</button>
            <button type="button" className="btn gold" disabled={busy} onClick={() => onTeam('women')}>Women&apos;s</button>
            {links}
          </div>
        </>
      ) : (
        <>
          <div className="fc-name">{item.name}</div>
          {item.role && <p className="fc-role">{item.role}</p>}
          <p className="fc-src">
            {item.kind === 'staff' && 'The school doesn’t publish a coach’s email. This is the program’s contact, who can pass yours on. '}
            From {site}{checked ? `, checked ${checked}` : ''}.
            {item.spends ? ` Uses 1 of your ${left < of ? `${left} remaining` : of} free coach addresses.` : ''}
          </p>
          <div className="fc-row">
            <button type="button" className="btn gold" disabled={busy} onClick={onWrite}>
              {busy ? 'Opening…' : item.spends ? 'Get the email and start writing →' : 'Write the email →'}
            </button>
            {links}
          </div>
        </>
      )}
      {error && <div role="alert" className="error">{error}</div>}
    </section>
  );
}
