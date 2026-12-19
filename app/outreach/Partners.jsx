'use client';

// Partners on /outreach (added 2026-12-19). See lib/partner-finder.js.
// Angela sends every note from her own mail ("Open in Mail"), then marks it
// sent here. Nothing on this page sends an email.

import { useState } from 'react';
import styles from './outreach.module.css';

const fmt = (d) =>
  d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }) : '';

const KIND_ONE = { club: 'Club team', trainer: 'Trainer', photographer: 'Photographer' };

async function post(payload) {
  const res = await fetch('/api/outreach/partners', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) throw new Error(json.error || `Something went wrong (${res.status}).`);
  return json;
}

function mailtoFor(email, subject, body) {
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function MakeCode({ lead, onMade }) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState(lead.suggested_code || '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  if (!open) {
    return <button type="button" className={styles.ghost} onClick={() => setOpen(true)}>Make their code</button>;
  }
  async function make() {
    setBusy(true);
    setMsg('');
    try {
      const out = await post({ action: 'make_code', id: lead.id, code });
      onMade(out.code);
    } catch (e) {
      setMsg(e.message);
      setBusy(false);
    }
  }
  return (
    <div className={styles.codeMaker}>
      <input
        className={styles.input}
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
        maxLength={20}
        aria-label="Their code"
      />
      <div className={styles.hint}>Same terms as Tyler&apos;s and Logan&apos;s: $14 off the Season Pass, 100 uses, no end date.</div>
      <div className={styles.actions}>
        <button type="button" className={styles.send} disabled={busy || code.length < 4} onClick={make}>
          {busy ? 'Making it…' : `Make ${code || 'the code'} in Stripe`}
        </button>
        <button type="button" className={styles.ghost} onClick={() => setOpen(false)}>Cancel</button>
      </div>
      {msg && <div className={styles.note}>{msg}</div>}
    </div>
  );
}

function LeadCard({ lead, startOpen, onChange }) {
  const [open, setOpen] = useState(startOpen);
  const [subject, setSubject] = useState(lead.note_subject || '');
  const [body, setBody] = useState(lead.note_body || '');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function act(action, extra = {}) {
    setBusy(true);
    setMsg('');
    try {
      await post({ action, id: lead.id, ...extra });
      onChange(lead.id, action === 'sent' ? { status: 'sent', sent_at: new Date().toISOString(), note_subject: subject, note_body: body } : { status: action });
    } catch (e) {
      setMsg(e.message);
      setBusy(false);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(`${subject}\n\n${body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setMsg('Couldn’t copy. Select the text and copy it instead.');
    }
  }

  const where = [KIND_ONE[lead.kind], [lead.city, lead.state].filter(Boolean).join(', '), lead.sports].filter(Boolean).join(' · ');

  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <div>
          <div className={styles.who}>{lead.name}</div>
          <div className={styles.meta}>{where}</div>
        </div>
        <span className={styles.pill}>{KIND_ONE[lead.kind]}</span>
      </div>

      <div className={styles.found}>
        {lead.why && <div><b className={styles.foundWho}>Why them:</b> {lead.why}</div>}
        <div>
          <b className={styles.foundWho}>Website:</b>{' '}
          <a href={lead.website} target="_blank" rel="noopener noreferrer">{lead.domain}</a>
          {lead.found_on ? ` · email from ${lead.found_on}` : ''}
        </div>
        {lead.email && lead.email_confirmed && <div><b className={styles.foundWho}>Email:</b> {lead.email} (on their own site)</div>}
        {lead.email && !lead.email_confirmed && (
          <div className={styles.foundWarn}>
            Email: {lead.email}. This exact address wasn&apos;t on their site when it was checked, so open their contact page and make sure before sending.
          </div>
        )}
        {!lead.email && <div className={styles.foundWarn}>No email on their site. Their contact page is the way in.</div>}
      </div>

      {open ? (
        <>
          <label className={styles.label} htmlFor={`ps-${lead.id}`}>Subject</label>
          <input id={`ps-${lead.id}`} className={styles.input} value={subject} onChange={(e) => setSubject(e.target.value)} />
          <label className={styles.label} htmlFor={`pb-${lead.id}`}>Your note</label>
          <textarea id={`pb-${lead.id}`} className={styles.textarea} rows={20} value={body} onChange={(e) => setBody(e.target.value)} />
          <div className={styles.hint}>
            Sends from your own mail, so replies come straight to you. After it&apos;s sent, press &quot;I sent it&quot; so the follow-up date starts.
          </div>
          <div className={styles.actions}>
            {lead.email && <a className={styles.send} href={mailtoFor(lead.email, subject, body)}>Open in Mail</a>}
            {lead.contact_url && (
              <a className={lead.email ? styles.ghost : styles.send} href={lead.contact_url} target="_blank" rel="noopener noreferrer">Contact page</a>
            )}
            <button type="button" className={styles.ghost} onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
            <button type="button" className={styles.ghost} disabled={busy} onClick={() => act('sent', { subject, body })}>I sent it</button>
            <button type="button" className={styles.ghost} disabled={busy} onClick={() => act('not_fit')}>Not a fit</button>
          </div>
        </>
      ) : (
        <div className={styles.actions}>
          <button type="button" className={styles.send} onClick={() => setOpen(true)}>Show note</button>
          <button type="button" className={styles.ghost} disabled={busy} onClick={() => act('not_fit')}>Not a fit</button>
        </div>
      )}
      {msg && <div className={styles.note}>{msg}</div>}
    </div>
  );
}

function WaitingRow({ lead, onChange }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [showFollow, setShowFollow] = useState(false);

  async function act(action) {
    setBusy(true);
    setMsg('');
    try {
      await post({ action, id: lead.id });
      onChange(lead.id, action === 'followed_up' ? { followed_up_at: new Date().toISOString(), followUp: null } : { status: action });
      setBusy(false);
    } catch (e) {
      setMsg(e.message);
      setBusy(false);
    }
  }

  return (
    <div className={styles.pRow}>
      <div className={styles.pRowTop}>
        <div>
          {lead.name} <span className={styles.pSub}>· sent {fmt(lead.sent_at)}{lead.followed_up_at ? `, followed up ${fmt(lead.followed_up_at)}` : ''}</span>
        </div>
        <div className={styles.pRowRight}>
          {lead.followUp ? (
            <button type="button" className={styles.pGold} onClick={() => setShowFollow(!showFollow)}>Follow-up due</button>
          ) : !lead.followed_up_at ? (
            <span className={styles.pSub}>Follow-up on {fmt(lead.followUpOn)}</span>
          ) : null}
        </div>
      </div>
      {showFollow && lead.followUp && (
        <div className={styles.pFollow}>
          <div className={styles.box}>{lead.followUp.body}</div>
          <div className={styles.actions}>
            {lead.email && <a className={styles.send} href={mailtoFor(lead.email, lead.followUp.subject, lead.followUp.body)}>Open in Mail</a>}
            <button type="button" className={styles.ghost} disabled={busy} onClick={() => act('followed_up')}>I sent the follow-up</button>
          </div>
        </div>
      )}
      <div className={styles.actions}>
        <button type="button" className={styles.ghostSmall} disabled={busy} onClick={() => act('yes')}>They said yes</button>
        <button type="button" className={styles.ghostSmall} disabled={busy} onClick={() => act('no')}>No thanks</button>
        {lead.followed_up_at && (
          <button type="button" className={styles.ghostSmall} disabled={busy} onClick={() => act('no_reply')}>Never replied</button>
        )}
      </div>
      {msg && <div className={styles.note}>{msg}</div>}
    </div>
  );
}

function Settings({ partners }) {
  const [states, setStates] = useState(partners.states);
  const [kinds, setKinds] = useState(partners.kinds);
  const [msg, setMsg] = useState('');

  async function save(nextStates, nextKinds) {
    const prev = [states, kinds];
    setStates(nextStates);
    setKinds(nextKinds);
    setMsg('');
    try {
      await post({ action: 'settings', states: nextStates, kinds: nextKinds });
      setMsg('Saved.');
      setTimeout(() => setMsg(''), 1500);
    } catch (e) {
      setStates(prev[0]);
      setKinds(prev[1]);
      setMsg(e.message);
    }
  }

  const others = Object.keys(partners.stateNames).filter((s) => !states.includes(s));

  return (
    <div className={styles.pStrip}>
      <div className={styles.label}>Where to look</div>
      <div className={styles.chips}>
        {states.map((s) => (
          <button
            key={s}
            type="button"
            className={`${styles.chip} ${styles.chipOn}`}
            title={states.length > 1 ? 'Remove this state' : ''}
            onClick={() => states.length > 1 && save(states.filter((x) => x !== s), kinds)}
          >
            {partners.stateNames[s]}{states.length > 1 ? ' ×' : ''}
          </button>
        ))}
        <select
          className={styles.chipSelect}
          value=""
          onChange={(e) => e.target.value && save([...states, e.target.value], kinds)}
          aria-label="Add a state"
        >
          <option value="">+ state</option>
          {others.map((s) => <option key={s} value={s}>{partners.stateNames[s]}</option>)}
        </select>
      </div>
      <div className={styles.chips}>
        {Object.entries(partners.kindNames).map(([k, label]) => {
          const on = kinds.includes(k);
          return (
            <button
              key={k}
              type="button"
              className={on ? `${styles.chip} ${styles.chipOn}` : styles.chip}
              onClick={() => save(states, on ? kinds.filter((x) => x !== k) : [...kinds, k])}
            >
              {label}
            </button>
          );
        })}
      </div>
      <div className={styles.hint}>
        Up to {partners.limit} new partners every Tuesday. With more than one state picked, it takes turns, one state a week.
      </div>
      {msg && <div className={styles.note}>{msg}</div>}
    </div>
  );
}

export default function Partners({ partners }) {
  const [leads, setLeads] = useState(partners?.leads || []);
  const [finding, setFinding] = useState(false);
  const [findMsg, setFindMsg] = useState('');

  if (!partners) return null;

  if (!partners.ready) {
    return (
      <section className={styles.section}>
        <h2 className={styles.h2}>Partners</h2>
        <p className={styles.blurb}>Almost ready: run supabase/92-partner-leads.sql in the Supabase SQL editor to turn this on.</p>
      </section>
    );
  }

  function onChange(id, patch) {
    setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }

  async function findNow() {
    setFinding(true);
    setFindMsg('Searching. This takes 2 to 4 minutes, so leave this page open.');
    try {
      const out = await post({ action: 'find' });
      setFindMsg(`Found ${out.added} in ${partners.stateNames[out.state] || out.state}. Reloading…`);
      window.location.reload();
    } catch (e) {
      setFindMsg(e.message);
      setFinding(false);
    }
  }

  const fresh = leads.filter((l) => l.status === 'new');
  const waiting = leads.filter((l) => l.status === 'sent');
  const yes = leads.filter((l) => l.status === 'yes');
  const run = partners.lastRun;

  return (
    <section className={styles.section}>
      <h2 className={styles.h2}>
        Partners <span className={styles.count}>{fresh.length} to write</span>
      </h2>
      <p className={styles.blurb}>
        Adults who already work with high school athletes: club teams, trainers and sports photographers, found on their own
        websites. Each one who says yes gets their own code, so Stripe shows who sends families your way. Never parents or
        athletes, and nothing sends unless you send it.
      </p>

      <div className={styles.pStrip}>
        <div className={styles.label}>Partner codes</div>
        {partners.codes.map((c) => (
          <div key={c.code} className={styles.pCodeRow}>
            <div><b>{c.code}</b> <span className={styles.pSub}>· {c.who}</span></div>
            <div className={styles.pSub}>{c.used == null ? 'uses unknown' : `${c.used} of ${c.max || 100} used`}</div>
          </div>
        ))}
      </div>

      <Settings partners={partners} />

      <div className={styles.pFind}>
        <button type="button" className={styles.ghost} disabled={finding} onClick={findNow}>
          {finding ? 'Searching…' : 'Find partners now'}
        </button>
        <span className={styles.pSub}>
          {findMsg ||
            (run
              ? run.ok
                ? `Last search ${fmt(partners.lastRunAt)}: ${run.added} new in ${partners.stateNames[run.state] || run.state}${run.added ? `, ${run.confirmed} with an email confirmed on their site` : ''}.`
                : `Last search ${fmt(partners.lastRunAt)} didn't finish: ${run.error}`
              : 'The first search runs Tuesday around noon, or press the button.')}
        </span>
      </div>

      {fresh.map((l, i) => (
        <LeadCard key={l.id} lead={l} startOpen={i === 0} onChange={onChange} />
      ))}

      {waiting.length > 0 && (
        <div className={styles.pStrip}>
          <div className={styles.label}>Waiting on a reply</div>
          {waiting.map((l) => <WaitingRow key={l.id} lead={l} onChange={onChange} />)}
        </div>
      )}

      {yes.length > 0 && (
        <div className={styles.pStrip}>
          <div className={styles.label}>Said yes</div>
          {yes.map((l) => (
            <div key={l.id} className={styles.pRow}>
              <div className={styles.pRowTop}>
                <div>{l.name} <span className={styles.pSub}>· {KIND_ONE[l.kind]}, {l.city}</span></div>
                <div>{l.promo_code ? <b>{l.promo_code}</b> : null}</div>
              </div>
              {!l.promo_code && <MakeCode lead={l} onMade={(code) => onChange(l.id, { promo_code: code })} />}
            </div>
          ))}
        </div>
      )}

      <p className={styles.pFine}>
        Business contact details from a partner&apos;s own public website only. At most {partners.limit} new partners a week
        and one follow-up {14} days later. Each note ends with your mailing address and a line to say no thanks.
      </p>
    </section>
  );
}
