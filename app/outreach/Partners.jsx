'use client';

// Partners on /outreach (added 2026-12-19). See lib/partner-finder.js.
// First notes and follow-ups go from Angela's own mail: "Open in Mail" fills
// the note in and marks it sent here, with an Undo. Resend bans cold email, so
// the only email this section sends itself is "Send their code", to a partner
// who has already said yes (lib/emails/partner-code.js).

import { useState } from 'react';
import { partnerCodeNote } from '@/lib/emails/partner-code';
import styles from './outreach.module.css';

const DAY = 24 * 60 * 60 * 1000;
// Her own dates (a note sent at 5 PM is that day's note, not tomorrow's).
const fmt = (d) =>
  d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/Los_Angeles' }) : '';

const KIND_ONE = { club: 'Club team', trainer: 'Trainer', photographer: 'Photographer' };

async function post(payload) {
  const res = await fetch('/api/outreach/partners', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    // Opening the mail app can put this page to sleep on a phone; this lets
    // the "marked sent" request finish anyway.
    keepalive: true,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) {
    const err = new Error(json.error || `Something went wrong (${res.status}).`);
    err.sentAt = json.sentAt;
    throw err;
  }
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

// Where a card was, once its note has been opened in Mail and marked sent.
function JustSent({ lead, onUndone }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  async function undo() {
    setBusy(true);
    setMsg('');
    try {
      await post({ action: 'unsent', id: lead.id });
      onUndone(lead.id);
    } catch (e) {
      setMsg(e.message);
      setBusy(false);
    }
  }
  return (
    <div className={`${styles.card} ${styles.justSent}`}>
      <div>
        <span className={styles.done}>Marked sent</span> <span className={styles.justSentWho}>{lead.name}</span>
        <div className={styles.pSub}>Follow-up on {fmt(lead.followUpOn)}. Changed your mind, or it didn&apos;t send? Undo puts the note back.</div>
        {msg && <div className={styles.note}>{msg}</div>}
      </div>
      <button type="button" className={styles.ghostSmall} disabled={busy} onClick={undo}>Undo</button>
    </div>
  );
}

function LeadCard({ lead, startOpen, onChange, onSent }) {
  const [open, setOpen] = useState(startOpen);
  const [subject, setSubject] = useState(lead.note_subject || '');
  const [body, setBody] = useState(lead.note_body || '');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function act(action) {
    setBusy(true);
    setMsg('');
    try {
      await post({ action, id: lead.id });
      onChange(lead.id, { status: action });
    } catch (e) {
      setMsg(e.message);
      setBusy(false);
    }
  }
  // Runs from "Open in Mail" as well as "I sent it". The link still opens the
  // mail app by itself, so a failure here never stops the note.
  async function markSent(opened) {
    setBusy(true);
    setMsg('');
    try {
      const out = await post({ action: 'sent', id: lead.id, subject, body });
      onSent(lead.id, { status: 'sent', sent_at: out.sent_at, note_subject: subject, note_body: body });
    } catch (e) {
      setMsg(opened ? `Your note opened, but this page couldn’t mark it sent (${e.message}) Press “I sent it” once it’s gone.` : e.message);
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
            {lead.email
              ? 'Open in Mail fills this in for you to send from your own address. It’s marked sent here at the same time, and you can undo that.'
              : 'Copy this into their contact form, then press “I sent it” so the follow-up date starts.'}
          </div>
          <div className={styles.actions}>
            {lead.email && <a className={styles.send} href={mailtoFor(lead.email, subject, body)} onClick={() => markSent(true)}>Open in Mail</a>}
            {lead.contact_url && (
              <a className={lead.email ? styles.ghost : styles.send} href={lead.contact_url} target="_blank" rel="noopener noreferrer">Contact page</a>
            )}
            <button type="button" className={styles.ghost} onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
            <button type="button" className={styles.ghost} disabled={busy} onClick={() => markSent(false)}>I sent it</button>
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
  // Kept so Undo can bring the follow-up back without a reload.
  const [followUp] = useState(lead.followUp);
  const [openedAt] = useState(() => Date.now());
  const fresh = (d) => !!d && openedAt - new Date(d).getTime() < DAY;

  async function act(action) {
    setBusy(true);
    setMsg('');
    try {
      await post({ action, id: lead.id });
      onChange(lead.id, {
        followed_up: { followed_up_at: new Date().toISOString(), followUp: null },
        unfollowed: { followed_up_at: null, followUp },
        unsent: { status: 'new', sent_at: null },
      }[action] || { status: action });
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
            {lead.email && (
              <a className={styles.send} href={mailtoFor(lead.email, lead.followUp.subject, lead.followUp.body)} onClick={() => act('followed_up')}>Open in Mail</a>
            )}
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
        {lead.followed_up_at && fresh(lead.followed_up_at) && followUp && (
          <button type="button" className={styles.pUndo} disabled={busy} onClick={() => act('unfollowed')}>Undo the follow-up</button>
        )}
        {!lead.followed_up_at && fresh(lead.sent_at) && (
          <button type="button" className={styles.pUndo} disabled={busy} onClick={() => act('unsent')}>Undo, I didn&apos;t send it</button>
        )}
      </div>
      {msg && <div className={styles.note}>{msg}</div>}
    </div>
  );
}

// The one email this section sends: their code, in the warm look, to someone
// who said yes. She sees the finished email first, then presses Send.
function SendCode({ lead, onSent }) {
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState(lead.code_sent_to || lead.email || '');
  const [text, setText] = useState(() => partnerCodeNote(lead.kind));
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  // Editing either box throws the preview away, so what she sends is always
  // the email she just looked at.
  const edit = (set) => (e) => {
    set(e.target.value);
    setPreview(null);
    setMsg('');
  };

  async function run(send) {
    setBusy(true);
    setMsg('');
    try {
      const out = await post({ action: 'code_email', id: lead.id, to, note: text, send, again: !!lead.code_sent_at });
      if (!send) setPreview(out);
      else {
        onSent({ code_sent_at: out.sent_at, code_sent_to: out.to });
        setOpen(false);
        setPreview(null);
        if (out.warning) setMsg(out.warning);
      }
    } catch (e) {
      setMsg(e.message === 'already-sent' ? `Their code already went out on ${fmt(e.sentAt)}. Reload the page to send it again.` : e.message);
    }
    setBusy(false);
  }

  if (!open) {
    return (
      <div className={styles.actions}>
        {lead.code_sent_at ? (
          <>
            <span className={styles.done}>Code emailed {fmt(lead.code_sent_at)}</span>
            <button type="button" className={styles.ghostSmall} onClick={() => setOpen(true)}>Send again</button>
          </>
        ) : (
          <button type="button" className={styles.send} onClick={() => setOpen(true)}>Send their code</button>
        )}
        {msg && <span className={styles.note}>{msg}</span>}
      </div>
    );
  }
  return (
    <div className={styles.codeEmail}>
      <label className={styles.label} htmlFor={`ct-${lead.id}`}>Send to</label>
      <input id={`ct-${lead.id}`} className={styles.input} type="email" value={to} onChange={edit(setTo)} placeholder="The address they replied from" />
      <label className={styles.label} htmlFor={`cn-${lead.id}`}>Your opening lines</label>
      <textarea id={`cn-${lead.id}`} className={styles.textarea} rows={5} value={text} onChange={edit(setText)} />
      <div className={styles.hint}>
        The rest is filled in: their code, the price, the steps for a family and a message they can copy. It comes from
        info@recruitgrid.app and replies come to you.
      </div>
      {preview && (
        <>
          <div className={styles.label}>Subject: <span className={styles.codeSubject}>{preview.subject}</span></div>
          {/* sandbox="" : a picture of the email, so its links do nothing here. */}
          <iframe className={styles.codePreview} title={`The email to ${lead.name}`} sandbox="" srcDoc={preview.html} />
        </>
      )}
      <div className={styles.actions}>
        {preview ? (
          <button type="button" className={styles.send} disabled={busy} onClick={() => run(true)}>{busy ? 'Sending…' : `Yes, send to ${preview.to}`}</button>
        ) : (
          <button type="button" className={styles.send} disabled={busy} onClick={() => run(false)}>{busy ? 'One moment…' : 'See the email'}</button>
        )}
        <button type="button" className={styles.ghost} disabled={busy} onClick={() => { setOpen(false); setPreview(null); setMsg(''); }}>Cancel</button>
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
  const [justSent, setJustSent] = useState([]); // ids marked sent since the page loaded
  const [firstOpen] = useState(() => (partners?.leads || []).find((l) => l.status === 'new')?.id);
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

  function onSent(id, patch) {
    setJustSent((ids) => [...ids, id]);
    onChange(id, { ...patch, followUpOn: new Date(new Date(patch.sent_at).getTime() + partners.followUpDays * DAY).toISOString() });
  }
  function onUndone(id) {
    setJustSent((ids) => ids.filter((x) => x !== id));
    onChange(id, { status: 'new', sent_at: null });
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
  // A note marked sent a moment ago keeps its place in the list, as a slim
  // strip with Undo, instead of jumping down to "Waiting on a reply".
  const toWrite = leads.filter((l) => l.status === 'new' || (l.status === 'sent' && justSent.includes(l.id)));
  const waiting = leads.filter((l) => l.status === 'sent' && !justSent.includes(l.id));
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

      {toWrite.map((l) => l.status === 'sent' ? (
        <JustSent key={l.id} lead={l} onUndone={onUndone} />
      ) : (
        <LeadCard key={l.id} lead={l} startOpen={l.id === firstOpen} onChange={onChange} onSent={onSent} />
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
              {!l.promo_code ? (
                <MakeCode lead={l} onMade={(code) => onChange(l.id, { promo_code: code })} />
              ) : partners.codeEmailReady ? (
                <SendCode lead={l} onSent={(patch) => onChange(l.id, patch)} />
              ) : (
                <div className={styles.pSub}>To email it from here, run supabase/96-partner-code-email.sql in the Supabase SQL editor.</div>
              )}
            </div>
          ))}
        </div>
      )}

      <p className={styles.pFine}>
        Business contact details from a partner&apos;s own public website only. At most {partners.limit} new partners a week
        and one follow-up {partners.followUpDays}{' '}
        days later. Each note ends with your mailing address and a line to say no thanks. First notes
        go from your own mail because our email service doesn&apos;t allow them.
      </p>
    </section>
  );
}
