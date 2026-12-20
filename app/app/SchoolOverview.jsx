'use client';

import { useEffect, useState } from 'react';

// The director's view of a school on the School / club plan (Dec 20 2026,
// lib/school-plan.js). Every sport team in the school, counts only: an
// athlete shares their progress with their own coach, so the director never
// sees one athlete's numbers. Renders nothing for anyone who directs no
// school. `demo` shows sample data without fetching.

const fmtDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export default function SchoolOverview({ onLoaded, demo = null }) {
  const [schools, setSchools] = useState(() => (demo ? demo : null));

  useEffect(() => {
    if (demo) return;
    let gone = false;
    fetch('/api/school', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { schools: [] }))
      .then((j) => { if (!gone) { setSchools(j.schools || []); onLoaded?.((j.schools || []).length); } })
      .catch(() => { if (!gone) { setSchools([]); onLoaded?.(0); } });
    return () => { gone = true; };
  }, [demo, onLoaded]);

  if (!schools?.length) return null;

  return (
    <>
      {schools.map((s) => {
        const end = s.teams.map((t) => t.end).filter(Boolean).sort()[0];
        const spots = s.teams.reduce((n, t) => n + (t.limit || 0), 0);
        return (
          <div className="ct" key={s.id} style={{ marginBottom: 24 }}>
            <div className="ct-head">
              <div>
                <div className="ct-label">Your school</div>
                <h2 className="ct-name">{s.name}</h2>
                <div className="ct-season">
                  {s.teams.length} {s.teams.length === 1 ? 'team' : 'teams'} · {s.totals.athletes} of {spots} athletes
                  {end ? <> · school year runs until <b>{fmtDate(end)}</b></> : null}
                </div>
              </div>
            </div>

            <div className="ct-tiles">
              <div><b>{s.totals.sharing}</b><span>athletes sharing progress</span></div>
              <div><b>{s.totals.schools}</b><span>colleges on their lists</span></div>
              <div><b>{s.totals.emailed}</b><span>coaches emailed</span></div>
              <div><b>{s.totals.replies}</b><span>replies from coaches</span></div>
              <div><b>{s.totals.camps}</b><span>camps tracked</span></div>
            </div>

            <div className="ct-card">
              <h3 className="ct-h">Teams</h3>
              <div className="ct-sub">
                Totals for each team, from athletes who share their progress with their coach. You see team totals only,
                never one athlete’s numbers, schools or emails.
              </div>
              <div className="ct-table">
                <div className="ct-tr ct-th sch-tr">
                  <span>Team</span><span className="n">Athletes</span><span className="n">Sharing</span><span className="n">Schools</span><span className="n">Emailed</span><span className="n">Replies</span><span className="n">Camps</span>
                </div>
                {s.teams.map((t, i) => (
                  <div className={`ct-tr sch-tr${t.created ? '' : ' ct-dim'}`} key={i}>
                    <span className="ct-who">
                      <b>{t.created ? t.name : 'Team not set up yet'}</b>
                      <small>{[t.sport, `Coach ${t.coach}`].filter(Boolean).join(' · ')}</small>
                    </span>
                    {t.created ? (
                      <>
                        <span className="n" data-k="Athletes">{t.totals.athletes} of {t.limit}</span>
                        <span className="n" data-k="Sharing">{t.totals.sharing}</span>
                        <span className="n" data-k="Schools">{t.totals.schools}</span>
                        <span className="n" data-k="Emailed">{t.totals.emailed}</span>
                        <span className="n" data-k="Replies">{t.totals.replies}</span>
                        <span className="n" data-k="Camps">{t.totals.camps}</span>
                      </>
                    ) : (
                      <span className="ct-notshared sch-wait">{t.limit} spots ready. The coach names the team on their Team tab.</span>
                    )}
                  </div>
                ))}
              </div>
              <div className="ct-legend">
                To add athletes or another team, email <a className="ct-link" href="mailto:info@recruitgrid.app?subject=Our%20school%20plan">info@recruitgrid.app</a>.
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}
