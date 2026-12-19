'use client';

// One school in the College Finder (Dec 19 2026). Pulled out of the
// dashboard so the three ways a row can look are in one place:
//
//   full    Coach Finder (paid, gift, owner, accounts from before Nov 11):
//           the coach's name, title and address.
//   free    Free plan with addresses left: "Verified coach email · add to
//           roster to view". The page never holds the address; Add to
//           roster looks it up on the server and puts it on the roster.
//   locked  Free plan at ten coaches or ten addresses: a quiet Season Pass
//           pill that opens a small box, like the camp list.
//
// A school already on the roster shows the coach from the roster, on every
// plan. A school with no address on file says so and points at its staff
// page. When the sport has men's and women's teams, the row says which one
// its coach line is for, so nobody adds the wrong staff.

const TEAM_LABEL = { men: 'Men’s', women: 'Women’s' };

export default function FinderRow({
  r,
  mode,
  hasTeams,
  team,
  staffPage,
  teamRoster,
  checked,
  rosterCoach,
  added,
  passOpen,
  viewCount,
  onTogglePass,
  onAdd,
  onQuickAdd,
  onGetPass,
  onAllPlans,
}) {
  const line = r.coach || null;
  const best = mode === 'full' ? line?.best || null : null;
  const teamLabel = hasTeams ? TEAM_LABEL[line?.team || team] || '' : '';
  const onRosterHere = !!rosterCoach;
  const coachOnRoster =
    added === 'ok' ||
    (best && rosterCoach && String(rosterCoach.email || '').trim().toLowerCase() === String(best.email || '').toLowerCase()) ||
    (mode !== 'full' && onRosterHere);
  const shown = best || (mode !== 'full' && rosterCoach ? { name: rosterCoach.name, title: rosterCoach.title || '', email: rosterCoach.email || '', kind: 'coach' } : null);
  const level = r.level;
  const addresses = `${(viewCount || 0).toLocaleString('en-US')} coach address${viewCount === 1 ? '' : 'es'}`;

  return (
    <div className="cf-row">
      <div className="cf-school">
        <div className="cf-name">{r.school}</div>
        <div className="cf-meta">
          {[r.state, r.division === 'NCAA' ? 'NCAA' : r.division, r.conference].filter(Boolean).join(' · ')}
          {teamLabel && (
            <>
              {' · '}
              <span className="cf-team">{teamLabel}</span>
            </>
          )}
          {line && staffPage && (
            <>
              {' · '}
              <a className="cf-src" href={staffPage} target="_blank" rel="noopener noreferrer">staff page ↗</a>
            </>
          )}
          {line?.checkedAt ? ` · checked ${checked(line.checkedAt)}` : ''}
          {teamRoster && (
            <>
              {' · '}
              <a className="cf-src" href={teamRoster} target="_blank" rel="noopener noreferrer" title="Who's on the team now, and how many graduate">team roster ↗</a>
            </>
          )}
          {onRosterHere && <span className="cf-onlist"> · on your roster</span>}
        </div>
      </div>

      <div className="cf-coach">
        {shown ? (
          <>
            <div className="cf-who">
              {shown.kind === 'staff' && <span className="cf-staffnote">Program contact: </span>}
              <b>{shown.name}</b>
              {shown.title ? <span className="cf-title"> · {shown.title}</span> : null}
            </div>
            {shown.email ? <div className="cf-email">{shown.email}</div> : <div className="cf-muted">No email on file yet</div>}
          </>
        ) : line && mode === 'free' ? (
          <div className="cf-muted">{line.kind === 'staff' ? 'Verified program email' : 'Verified coach email'} · add to roster to view</div>
        ) : line && mode === 'locked' ? (
          <div className="cf-passline">
            <button type="button" className="pass-pill" aria-expanded={passOpen} onClick={onTogglePass}>
              🔒 Coach address · Season Pass
            </button>
          </div>
        ) : !line && staffPage ? (
          <div className="cf-muted">
            No email on file ·{' '}
            <a href={staffPage} target="_blank" rel="noopener noreferrer">open staff page ↗</a>
          </div>
        ) : null}
      </div>

      <div className="cf-act">
        {coachOnRoster ? (
          <span className="cf-added">On roster ✓</span>
        ) : (
          <button
            type="button"
            className={best || (line && mode === 'free') ? 'btn gold small' : 'btn ghost small'}
            disabled={added === 'adding'}
            onClick={() => (best || (line && mode === 'free') ? onAdd(r) : onQuickAdd(r.school, level))}
          >
            {added === 'adding' ? 'Adding…' : 'Add to roster'}
          </button>
        )}
        {added && added !== 'ok' && added !== 'adding' && <div className="cf-err">{added}</div>}
      </div>

      {line && mode === 'locked' && passOpen && (
        <div className="pass-box cf-pass-box">
          <b>See every coach’s address</b>
          <div>
            Season Pass shows all {addresses} in this view and turns on Coach Finder, plus the price and sign-up link
            for every upcoming verified camp. $39 for 4 months, and it doesn’t auto-renew.
          </div>
          <div className="pass-box-actions">
            <button type="button" className="btn gold small" onClick={onGetPass}>Get Season Pass</button>
            <button type="button" className="link-btn" onClick={onAllPlans}>All plans</button>
            <button type="button" className="link-btn" onClick={onTogglePass}>Not now</button>
          </div>
        </div>
      )}
    </div>
  );
}
