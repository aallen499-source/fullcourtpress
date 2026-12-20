'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// The club coach's Team tab (Dec 19 2026, mockup: Desktop/recruitgrid-
// graphics/mockups/coach-platform). Everything comes from /api/team:
// the progress board is counts only, from athletes who chose to share.
// The yellow notes ("No emails yet", "Quiet 2 weeks") are for the coach;
// athletes never see them.

const SITE = 'https://recruitgrid.app';

function fmtDate(d, opts = { month: 'long', day: 'numeric', year: 'numeric' }) {
  return d ? new Date(d).toLocaleDateString('en-US', opts) : '';
}

// `demo` (the /teams/demo page): made-up data, nothing fetched or saved;
// the buttons change the page only. `links` points Team page / QR sheet
// somewhere else (the demo's own sections).
export default function CoachTeam({ sport, loadedAt, onRenew, demo = null, links = null }) {
  const [data, setData] = useState(() => (demo ? structuredClone(demo) : null));
  const demoIds = useRef(0);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState('');
  const [copied, setCopied] = useState('');

  const load = useCallback(() => {
    if (demo) return;
    fetch('/api/team', { cache: 'no-store' })
      .then((r) => r.json().then((j) => ({ ok: r.ok, j })))
      .then(({ ok, j }) => (ok ? setData(j) : setError(j.error || 'Could not load your team.')))
      .catch(() => setError('Could not load your team. Check your connection.'));
  }, [demo]);
  useEffect(() => { load(); }, [load]);

  async function act(action, extra = {}) {
    if (demo) {
      if (action === 'post_update') return { ok: true, update: { id: `demo-${(demoIds.current += 1)}`, body: String(extra.body || '').trim(), created_at: new Date().toISOString(), seen: 0 } };
      if (action === 'remove') { setData((d) => ({ ...d, members: d.members.filter((m) => m.id !== extra.userId) })); return { ok: true }; }
      if (action === 'new_code') return { ok: true, code: 'R4WN8P' };
      if (action === 'rename') return { ok: true, name: String(extra.name || '').trim() };
      if (action === 'weekly') return { ok: true, weeklyEmail: !!extra.on };
      return { ok: true };
    }
    setBusy(action);
    setError('');
    try {
      const r = await fetch('/api/team', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...extra }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setError(j.error || 'That didn’t work. Try again.'); return null; }
      return j;
    } catch {
      setError('That didn’t work. Check your connection.');
      return null;
    } finally {
      setBusy('');
    }
  }

  function copy(text, what) {
    navigator.clipboard?.writeText(text).then(() => { setCopied(what); setTimeout(() => setCopied(''), 2000); }).catch(() => {});
  }

  if (!data) {
    return <div className="hint">{error || 'Loading your team…'}</div>;
  }

  const { team, season, members, totals, updates } = data;
  const inviteLink = `${SITE}/t/${team.code}`;
  const pageLink = links?.page || (team.slug ? `/team/${team.slug}` : '');
  const qrLink = links?.qr || (team.slug ? `/team/${team.slug}/qr` : '');
  const newTab = (href) => (href.startsWith('#') ? {} : { target: '_blank', rel: 'noopener noreferrer' });
  const end = season.end ? new Date(season.end) : null;
  const daysLeft = end ? Math.ceil((end - loadedAt) / 86400000) : null;
  const active = season.status === 'active' && /team.*club/i.test(season.plan) && (daysLeft === null || daysLeft > 0);
  // School / club plan (Dec 20 2026): a year, more than 12 athletes, renewed
  // by email with Angela rather than the $360 checkout.
  const LIMIT = season.limit || 12;
  const school = !!season.school;
  const term = school ? 'school year' : 'season';

  return (
    <div className="ct">
      <div className="ct-head">
        <div>
          <div className="ct-label">Your team</div>
          <h2 className="ct-name">{team.name}</h2>
          <div className="ct-season">
            {[sport, `${members.length} of ${LIMIT} athletes`].filter(Boolean).join(' · ')}
            {end && active ? <> · {term} runs until <b>{fmtDate(end)}</b></> : null}
          </div>
        </div>
        <div className="ct-head-btns">
          {pageLink && <a className="btn ghost small" href={pageLink} {...newTab(pageLink)}>Team page ↗</a>}
          {qrLink && <a className="btn ghost small" href={qrLink} {...newTab(qrLink)}>Print QR sheet</a>}
          <button type="button" className="btn gold small" onClick={() => document.getElementById('ct-invite')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>
            Invite athletes
          </button>
        </div>
      </div>

      {(!active || (daysLeft !== null && daysLeft <= 30)) && (
        <div className="ct-renew">
          <span>
            {school
              ? (active
                ? <>Your school year ends <b>{fmtDate(end)}</b>. To renew for next year, email us and we’ll carry every athlete on your team forward.</>
                : <>Your school plan has ended{end ? <> ({fmtDate(end)})</> : null}, so your athletes are on the Free plan and new athletes can’t join. Email us to renew and everyone gets the full plan again.</>)
              : (active
                ? <>Your season ends <b>{fmtDate(end)}</b>. Renew now and the new season starts the day this one ends, for every athlete on your team.</>
                : <>Your Team plan has ended{end ? <> ({fmtDate(end)})</> : null}, so your athletes are on the Free plan and new athletes can’t join. Renew and everyone gets the full plan again.</>)}
          </span>
          {school
            ? <a className="btn gold small" href="mailto:info@recruitgrid.app?subject=Renew%20our%20school%20plan">Email us to renew</a>
            : <button type="button" className="btn gold small" onClick={onRenew}>Renew for another season · $360</button>}
        </div>
      )}

      <div className="ct-tiles">
        <div><b>{totals.published}</b><span>profiles published</span></div>
        <div><b>{totals.sharing}</b><span>sharing progress with you</span></div>
        <div><b>{totals.emailed}</b><span>college coaches emailed</span></div>
        <div><b>{totals.replies}</b><span>replies from coaches</span></div>
        <div><b>{totals.camps}</b><span>camps on calendars</span></div>
      </div>

      {error && <p className="error" style={{ margin: '0 0 12px' }}>{error}</p>}

      <div className="ct-grid">
        <div className="ct-card">
          <h3 className="ct-h">Team progress</h3>
          <div className="ct-sub">Totals from athletes who share them with you. You never see who they emailed or what they wrote.</div>
          {members.length === 0 ? (
            <div className="empty"><b>No athletes yet</b>Send your invite link to get started.</div>
          ) : (
            <div className="ct-table">
              <div className="ct-tr ct-th">
                <span>Athlete</span><span>Profile</span><span className="n">Schools</span><span className="n">Emailed</span><span className="n">Replies</span><span className="n">Camps</span><span>This week</span><span />
              </div>
              {members.map((m) => (
                <div className={`ct-tr${m.shared ? '' : ' ct-dim'}`} key={m.id}>
                  <span className="ct-who">
                    <b>{m.name || '(no name yet)'}</b>
                    <small>{[m.gradYear, m.position].filter(Boolean).join(' · ')}</small>
                  </span>
                  <span>{m.profile ? <a className="ct-link" href={m.profile} {...newTab(m.profile)}>View ↗</a> : <span className="muted">Not yet</span>}</span>
                  {m.shared ? (
                    <>
                      <span className="n" data-k="Schools">{m.numbers.schools}</span>
                      <span className="n" data-k="Emailed">{m.numbers.emailed}</span>
                      <span className="n" data-k="Replies">{m.numbers.replies}</span>
                      <span className="n" data-k="Camps">{m.numbers.camps}</span>
                      <span><span className={`ct-chip ${m.note.tone}`}>{m.note.text}</span></span>
                    </>
                  ) : (
                    <>
                      <span className="ct-notshared">Not shared</span>
                      <span><span className="ct-chip off">Private</span></span>
                    </>
                  )}
                  <span className="ct-rm">
                    <button
                      type="button"
                      className="link-btn"
                      disabled={!!busy}
                      onClick={async () => {
                        if (!confirm(`Remove ${m.name || 'this athlete'} from ${team.name}? Their team access ends today and their spot opens up. Their own account and everything in it stay theirs.`)) return;
                        if (await act('remove', { userId: m.id })) load();
                      }}
                    >
                      Remove
                    </button>
                  </span>
                </div>
              ))}
            </div>
          )}
          <div className="ct-legend">
            “No emails yet” and “Quiet” notes are a nudge for you, not something the athlete sees. Athletes turn sharing on or
            off from their Team page at any time.
          </div>
        </div>

        <div className="ct-side">
          <div className="ct-card">
            <h3 className="ct-h3">Post a team update</h3>
            <textarea
              className="ct-post"
              value={draft}
              maxLength={600}
              placeholder="Showcase Saturday at 9. Make sure your profile has this season’s film before then."
              onChange={(e) => setDraft(e.target.value)}
            />
            <div className="ct-post-row">
              <span className="muted small">Shows on every athlete’s Today list</span>
              <button
                type="button"
                className="btn gold small"
                disabled={!draft.trim() || busy === 'post_update'}
                onClick={async () => {
                  const j = await act('post_update', { body: draft });
                  if (j?.update) { setDraft(''); setData((d) => ({ ...d, updates: [j.update, ...d.updates] })); }
                }}
              >
                {busy === 'post_update' ? 'Posting…' : 'Post'}
              </button>
            </div>
            {updates.map((u) => (
              <div className="ct-update" key={u.id}>
                {u.body}
                <small>
                  Posted {fmtDate(u.created_at, { month: 'short', day: 'numeric' })} · seen by {u.seen} of {members.length} ·{' '}
                  <button
                    type="button"
                    className="link-btn"
                    onClick={async () => {
                      if (!confirm('Delete this update? Athletes will stop seeing it.')) return;
                      if (await act('delete_update', { id: u.id })) setData((d) => ({ ...d, updates: d.updates.filter((x) => x.id !== u.id) }));
                    }}
                  >
                    Delete
                  </button>
                </small>
              </div>
            ))}
          </div>

          <div className="ct-card" id="ct-invite">
            <h3 className="ct-h3">Invite athletes</h3>
            <div className="muted small">Text this link to your team. It opens sign-up and joins them to your team in one step.</div>
            <div className="ct-linkrow">
              <span className="ct-code">{inviteLink.replace('https://', '')}</span>
              <button type="button" className="btn ghost small" onClick={() => copy(inviteLink, 'link')}>{copied === 'link' ? 'Copied' : 'Copy'}</button>
            </div>
            <div className="muted small">
              Code <b style={{ color: 'var(--ink)' }}>{team.code}</b> ·{' '}
              <button
                type="button"
                className="link-btn"
                onClick={async () => {
                  if (!confirm('Make a new invite code? The old code and link stop working. Athletes already on the team stay on it.')) return;
                  const j = await act('new_code');
                  if (j?.code) setData((d) => ({ ...d, team: { ...d.team, code: j.code } }));
                }}
              >
                New code
              </button>{' '}·{' '}
              <button
                type="button"
                className="link-btn"
                onClick={async () => {
                  const name = prompt('Team name', team.name);
                  if (!name || name.trim() === team.name) return;
                  const j = await act('rename', { name });
                  if (j?.name) setData((d) => ({ ...d, team: { ...d.team, name: j.name } }));
                }}
              >
                Rename team
              </button>
            </div>
            <div className="muted small" style={{ marginTop: 6 }}>{LIMIT - members.length > 0
              ? `${LIMIT - members.length} ${LIMIT - members.length === 1 ? 'spot' : 'spots'} open.`
              : school
                ? <>All {LIMIT} spots are taken. <a href="mailto:info@recruitgrid.app?subject=Add%20athletes%20to%20our%20school%20plan">Email us</a> to add more.</>
                : `All ${LIMIT} spots are taken. Remove an athlete to open one.`}</div>
          </div>

          <div className="ct-card">
            <h3 className="ct-h3">Weekly email</h3>
            <div className="muted small" style={{ lineHeight: 1.5 }}>
              A short Sunday team update: who emailed coaches, new replies and who might need a nudge.{' '}
              {team.weeklyEmail ? <b style={{ color: '#2f7a4b' }}>On</b> : <b>Off</b>} ·{' '}
              <button
                type="button"
                className="link-btn"
                onClick={async () => {
                  const j = await act('weekly', { on: !team.weeklyEmail });
                  if (j) setData((d) => ({ ...d, team: { ...d.team, weeklyEmail: j.weeklyEmail } }));
                }}
              >
                {team.weeklyEmail ? 'Turn off' : 'Turn on'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
