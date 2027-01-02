'use client';

import Link from 'next/link';
import { opensOn } from '@/lib/grad-years';

/** Instead of the app, until August 1 before freshman year (lib/young-pause.js). */
export default function YoungPause({ gradYear, hasPage, onSignOut }) {
  return (
    <main>
      {/* Hidden: it is what turns on the app's look (globals.css, "body:has(header.app-bar)"). */}
      <header className="app-bar" hidden />
      <div className="modal-overlay">
        <div className="modal setup-modal" role="dialog" aria-modal="true" aria-labelledby="pause-title">
          <h3 id="pause-title">RecruitGrid starts freshman year</h3>
          <p className="setup-lead">
            This account is saved and opens again on <b>{opensOn(gradYear)}</b>. Just sign in with the same email.
          </p>
          <p className="setup-sendnote">
            {hasPage
              ? 'Until then the profile page is hidden and we won’t send reminders. Nothing was deleted.'
              : 'Until then we won’t send reminders. Nothing was deleted.'}
          </p>
          <p className="hint">
            Is the graduation year wrong, or would you like this account deleted? Email{' '}
            <a href="mailto:info@recruitgrid.app">info@recruitgrid.app</a>.
          </p>
          <div className="modal-actions">
            <button type="button" className="btn ghost" onClick={onSignOut}>Sign out</button>
            <Link className="btn gold" href="/resources">Read our guides →</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
