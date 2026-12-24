'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import styles from './outreach.module.css';
import Partners from './Partners';

// UTC, deliberately. Postgres hands these back as UTC timestamps and the SQL
// editor prints ::date in UTC too, so formatting in local time would make this
// page show "Oct 29" for the row Supabase calls Oct 30. Cross-checking a date
// between the two should never need a timezone conversion in her head.
const fmt = (d) =>
  d
    ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
    : '';

function Card({ person, limit, onReply }) {
  const [skipped, setSkipped] = useState(false);
  const [subject, setSubject] = useState(person.subject);
  const [body, setBody] = useState(person.body);
  // Two-step send. The first click arms it and shows the address, the second
  // actually sends. Nothing outgoing should ever be one stray click away.
  const [armed, setArmed] = useState(false);
  const [state, setState] = useState(person.sentAt ? 'sent' : 'idle');
  const [note, setNote] = useState(person.sentAt ? `Sent ${fmt(person.sentAt)}` : '');
  const [resend, setResend] = useState(false);

  const mailto =
    `mailto:${encodeURIComponent(person.email)}` +
    `?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  async function send(again) {
    setState('sending');
    setNote('');
    try {
      const res = await fetch('/api/outreach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: person.id, kind: person.kind, subject, body, again, noteId: person.noteId }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 409) {
        setState('idle');
        setResend(true);
        setNote(`Already sent on ${fmt(json.sentAt)}. Send it again anyway?`);
        return;
      }
      if (!res.ok) {
        setState('idle');
        setNote(json.error || `Failed (${res.status}).`);
        return;
      }
      setState('sent');
      setResend(false);
      setNote(json.warning ? `${json.warning}` : `Sent to ${json.to}`);
    } catch (e) {
      setState('idle');
      setNote(e.message || 'Could not reach the server.');
    } finally {
      setArmed(false);
    }
  }

  // A drafted note set aside. It is kept in list_notes as 'skipped'. A list
  // check athlete can come up again in 45 days; a gift gets one check-in.
  async function skip() {
    setNote('');
    const res = await fetch('/api/outreach/list-notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'skip', id: person.noteId }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return setNote(json.error || `Failed (${res.status}).`);
    setSkipped(true);
  }

  const drafted = person.kind === 'list' || person.kind === 'gift_end';

  if (skipped) {
    return (
      <div className={styles.card}>
        <span className={styles.meta}>
          Skipped {person.name || person.email}.
          {person.kind === 'gift_end' ? ' No check-in for this gift.' : ' They can come up again in 45 days.'}
        </span>
      </div>
    );
  }

  return (
    <div className={`${styles.card}${person.blocked ? ' ' + styles.urgent : ''}`}>
      <div className={styles.head}>
        <div>
          <div className={styles.who}>{person.name || person.email}</div>
          <div className={styles.meta}>
            {person.email}
            {person.name ? ` · signed up ${fmt(person.signedUp)}` : ''}
          </div>
        </div>
        <div className={styles.stats}>
          <span className={person.blocked ? styles.pillHot : styles.pill}>
            {person.coaches} {person.coaches === 1 ? 'coach' : 'coaches'}
            {person.blocked ? ` · at the ${limit} cap` : ''}
          </span>
          {person.published && <span className={styles.pill}>published</span>}
          {person.plan && <span className={styles.pill}>{person.plan}</span>}
          {person.renews && <span className={styles.pill}>renews {fmt(person.renews)}</span>}
        </div>
      </div>

      {drafted && (
        <div className={styles.found}>
          {person.who && <div className={styles.foundWho}>{person.who}</div>}
          {person.schools && <div className={styles.foundList}>List: {person.schools}</div>}
          <ul className={styles.foundItems}>
            {person.found.map((f) => <li key={f}>{f}</li>)}
          </ul>
          {person.warnings.length > 0 && (
            <div className={styles.foundWarn}>Check before sending: {person.warnings.join(' ')}</div>
          )}
        </div>
      )}

      <label className={styles.label}>Subject</label>
      <input className={styles.input} value={subject} onChange={(e) => setSubject(e.target.value)} />

      <label className={styles.label}>Message</label>
      <textarea
        className={styles.textarea}
        rows={18}
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <div className={styles.hint}>
        Sent as plain text, exactly as written here, from info@recruitgrid.app. Replies come
        straight back to you.
      </div>

      <div className={styles.actions}>
        {state === 'sent' && !resend ? (
          <span className={styles.done}>{note || 'Sent'}</span>
        ) : person.hold ? (
          <>
            <span className={styles.note}>{person.hold}</span>
            {drafted && <button className={styles.ghost} onClick={skip}>Skip</button>}
          </>
        ) : armed ? (
          <>
            <button className={styles.send} onClick={() => send(resend)} disabled={state === 'sending'}>
              {state === 'sending' ? 'Sending...' : `Yes, send to ${person.email}`}
            </button>
            <button className={styles.ghost} onClick={() => setArmed(false)}>Cancel</button>
          </>
        ) : (
          <>
            <button className={styles.send} onClick={() => setArmed(true)}>
              {resend ? 'Send again' : 'Send'}
            </button>
            <a className={styles.ghost} href={mailto}>Open in my mail app</a>
            <button
              className={styles.ghost}
              onClick={() => navigator.clipboard?.writeText(`${subject}\n\n${body}`)}
            >
              Copy
            </button>
            {drafted && !person.sentAt && (
              <button className={styles.ghost} onClick={skip}>Skip</button>
            )}
          </>
        )}
        {note && state !== 'sent' && <span className={styles.note}>{note}</span>}
        {onReply && (
          <button className={`${styles.ghost} ${styles.replied}`} onClick={() => onReply(person)}>
            They replied
          </button>
        )}
      </div>
    </div>
  );
}

function Section({ title, blurb, people, limit, empty, onReply }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.h2}>
        {title} <span className={styles.count}>{people.length}</span>
      </h2>
      <p className={styles.blurb}>{blurb}</p>
      {people.length === 0 ? (
        <p className={styles.empty}>{empty}</p>
      ) : (
        people.map((p) => <Card key={p.noteId || p.id} person={p} limit={limit} onReply={onReply} />)
      )}
    </section>
  );
}

// The morning list check (lib/list-notes.js). Drafted by Claude from the
// account's own data; she reads, edits and sends, or skips.
function ListSection({ people, ready, limit, onReply }) {
  const [state, setState] = useState('idle');
  const [note, setNote] = useState('');

  async function draftMore() {
    setState('working');
    setNote('This takes about half a minute.');
    try {
      const res = await fetch('/api/outreach/list-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'draft' }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setState('idle');
        return setNote(json.error || `Failed (${res.status}).`);
      }
      const failed = json.failed?.length ? ` ${json.failed.length} didn't work: ${json.failed.map((f) => f.error).join('; ')}` : '';
      const waiting = json.gift?.waiting ? ` ${json.gift.waiting} more gift ${json.gift.waiting === 1 ? 'note comes' : 'notes come'} tomorrow morning, or press again.` : '';
      setNote(json.drafted ? `Drafted ${json.drafted}. Reloading...${failed}${waiting}` : `Nobody new is ready for a note today.${failed}${waiting}`);
      if (json.drafted) window.location.reload();
      else setState('idle');
    } catch (e) {
      setState('idle');
      setNote(e.message || 'Could not reach the server.');
    }
  }

  const waiting = people.filter((p) => !p.sentAt).length;
  return (
    <section className={styles.section}>
      <h2 className={styles.h2}>
        List check <span className={styles.count}>{waiting}</span>
      </h2>
      <p className={styles.blurb}>
        Each morning this looks at athletes whose lists have stopped moving and drafts a note
        about what would help most: a wrong contact, missing questionnaires, all D1 or too few
        schools. The box on each card shows what the note is based on. Edit anything, then send
        or skip.
      </p>
      {!ready ? (
        <p className={styles.empty}>Waiting on the list_notes table (supabase/78-list-notes.sql).</p>
      ) : (
        <>
          {people.length === 0 && <p className={styles.empty}>No drafts waiting.</p>}
          {people.map((p) => <Card key={p.noteId} person={p} limit={limit} onReply={onReply} />)}
          <div className={styles.actions}>
            <button className={styles.ghost} onClick={draftMore} disabled={state === 'working'}>
              {state === 'working' ? 'Drafting...' : 'Draft notes now'}
            </button>
            {note && <span className={styles.note}>{note}</span>}
          </div>
        </>
      )}
    </section>
  );
}

// The Monday business read (lib/weekly-read.js): last week's numbers written
// up with two or three moves. Written each Monday around noon Pacific, or now.
function WeeklyRead({ weekly, ready }) {
  const [state, setState] = useState('idle');
  const [note, setNote] = useState('');

  async function writeNow() {
    setState('working');
    setNote('This takes about half a minute.');
    try {
      const res = await fetch('/api/outreach/weekly-read', { method: 'POST' });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setState('idle');
        return setNote(json.error || `Failed (${res.status}).`);
      }
      setNote('Written. Reloading...');
      window.location.reload();
    } catch (e) {
      setState('idle');
      setNote(e.message || 'Could not reach the server.');
    }
  }

  const button = (
    <div className={styles.actions}>
      <button className={styles.ghost} onClick={writeNow} disabled={state === 'working'}>
        {state === 'working' ? 'Writing...' : weekly ? 'Write it again' : 'Write it now'}
      </button>
      {note && <span className={styles.note}>{note}</span>}
    </div>
  );

  if (!ready) {
    return (
      <section className={`${styles.section} ${styles.readBox}`}>
        <h2 className={styles.h2}>Monday read</h2>
        <p className={styles.empty}>Waiting on the weekly_reads table (supabase/79-weekly-reads.sql).</p>
      </section>
    );
  }
  if (!weekly) {
    return (
      <section className={`${styles.section} ${styles.readBox}`}>
        <h2 className={styles.h2}>Monday read</h2>
        <p className={styles.blurb}>
          Last week in plain English, with two or three moves for this week. It is written every
          Monday around noon Pacific and emailed to you.
        </p>
        {button}
      </section>
    );
  }

  const { read } = weekly;
  return (
    <section className={`${styles.section} ${styles.readBox}`}>
      <div className={styles.readHead}>
        <h2 className={styles.h2}>Monday read</h2>
        <span className={styles.meta}>{weekly.label}</span>
      </div>
      <p className={styles.readHeadline}>{read.headline}</p>

      <div className={styles.readLabel}>What happened</div>
      <ul className={styles.readList}>
        {read.happened.map((t) => <li key={t}>{t}</li>)}
      </ul>

      <div className={styles.readLabel}>What it means</div>
      <p className={styles.readText}>{read.means}</p>

      <div className={styles.readLabel}>This week</div>
      <ol className={styles.readList}>
        {read.moves.map((m) => (
          <li key={m.move}>
            {m.move}
            <div className={styles.readWhy}>{m.why}</div>
          </li>
        ))}
      </ol>

      {weekly.names.map((t) => <p key={t} className={styles.readWhy}>{t}</p>)}
      {weekly.warnings.length > 0 && (
        <p className={styles.foundWarn}>Check: {weekly.warnings.join(' ')}</p>
      )}

      <details className={styles.readNumbers}>
        <summary>The numbers</summary>
        <dl>
          {weekly.numbers.map(([k, v]) => (
            <div key={k} className={styles.readRow}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </details>
      {button}
    </section>
  );
}

// Somebody wrote back. She picks who, pastes their email and gets a draft
// answer built from that account (/api/outreach/reply). Nothing is sent from
// here: she copies it into her reply in Mail so it stays in their thread.
function ReplyHelper({ accounts, open, setOpen, who, setWho, boxRef }) {
  const [reply, setReply] = useState('');
  const [wants, setWants] = useState('');
  const [draft, setDraft] = useState('');
  const [checks, setChecks] = useState([]);
  const [state, setState] = useState('idle');
  const [note, setNote] = useState('');

  const label = (a) => (a.name ? `${a.name} · ${a.email}` : a.email);
  const typed = who.trim().toLowerCase();
  const match =
    accounts.find((a) => label(a).toLowerCase() === typed) ||
    (typed && accounts.filter((a) => a.email.toLowerCase() === typed || a.name.toLowerCase() === typed).length === 1
      ? accounts.find((a) => a.email.toLowerCase() === typed || a.name.toLowerCase() === typed)
      : null);

  async function makeDraft() {
    setState('working');
    setNote('This takes about 20 seconds.');
    setDraft('');
    setChecks([]);
    try {
      const res = await fetch('/api/outreach/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: match?.id, reply, angelaWants: wants }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNote(json.error || `Failed (${res.status}).`);
        return;
      }
      setDraft(json.body);
      setChecks([json.notesForAngela, ...(json.warnings || [])].filter(Boolean));
      setNote('');
    } catch (e) {
      setNote(e.message || 'Could not reach the server.');
    } finally {
      setState('idle');
    }
  }

  function clear() {
    setReply('');
    setWants('');
    setDraft('');
    setChecks([]);
    setNote('');
    setWho('');
  }

  return (
    <section className={`${styles.section} ${styles.replyBox}`} ref={boxRef}>
      <div className={styles.replyHead}>
        <div>
          <h2 className={styles.h2}>Reply helper</h2>
          <p className={styles.blurb}>
            Someone wrote back? Paste their email and get a draft answer built from their account.
          </p>
        </div>
        {!open && (
          <button className={styles.ghost} onClick={() => setOpen(true)}>Draft an answer</button>
        )}
      </div>
      {open && (
        <>
          <label className={styles.label}>Who wrote to you</label>
          <input
            className={styles.input}
            list="rg-reply-accounts"
            value={who}
            onChange={(e) => setWho(e.target.value)}
            placeholder="Start typing a name or email"
          />
          <datalist id="rg-reply-accounts">
            {accounts.map((a) => <option key={a.id} value={label(a)} />)}
          </datalist>

          <label className={styles.label}>Their email</label>
          <textarea
            className={styles.textarea}
            rows={7}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Paste what they wrote"
          />
          <div className={styles.hint}>
            Email addresses, phone numbers, links and the quoted thread below their message are
            taken out before anything is sent to Claude.
          </div>

          <label className={styles.label}>What you want to say (optional)</label>
          <input
            className={styles.input}
            value={wants}
            onChange={(e) => setWants(e.target.value)}
            placeholder="For example: junior colleges count, and suggest two in Texas"
          />

          <div className={styles.actions}>
            <button
              className={styles.send}
              onClick={makeDraft}
              disabled={state === 'working' || !match || !reply.trim()}
            >
              {state === 'working' ? 'Drafting...' : 'Draft my answer'}
            </button>
            <button className={styles.ghost} onClick={clear}>Clear</button>
            <button className={styles.ghost} onClick={() => setOpen(false)}>Close</button>
            {who.trim() && !match && <span className={styles.note}>Pick a name from the list.</span>}
            {note && <span className={styles.note}>{note}</span>}
          </div>

          {draft && (
            <div className={styles.replyDraft}>
              {checks.length > 0 && (
                <div className={styles.found}>
                  <div className={styles.foundWarn}>Check before sending: {checks.join(' ')}</div>
                </div>
              )}
              <label className={styles.label}>Your answer</label>
              <textarea
                className={styles.textarea}
                rows={14}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <div className={styles.hint}>
                Nothing is sent from here. Copy it into your reply in Mail so it stays in the same
                thread.
              </div>
              <div className={styles.actions}>
                <button className={styles.send} onClick={() => navigator.clipboard?.writeText(draft)}>Copy</button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default function OutreachClient({ partners = null, weekly = null, weeklyReady = false, list = [], giftEnd = [], accounts = [], listReady = false, wall, stalled, gift = [], unsent = [], forms = [], newYear = [], limit }) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyWho, setReplyWho] = useState('');
  const replyRef = useRef(null);

  // "They replied" on any card opens the helper with that person picked.
  function onReply(person) {
    setReplyWho(person.name ? `${person.name} · ${person.email}` : person.email);
    setReplyOpen(true);
    replyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <main className={styles.wrap}>
      <div className={styles.inner}>
        <Link className={styles.back} href="/app">← Back to RecruitGrid</Link>
        <h1 className={styles.title}>Outreach</h1>
        <p className={styles.lede}>
          People the database finds on its own: athletes whose lists have stalled, families who
          have done the work and hit a wall and people who paid and never started. Every draft is
          editable. Nothing goes out until you press send twice.
        </p>

        <Partners partners={partners} />

        <WeeklyRead weekly={weekly} ready={weeklyReady} />

        <ReplyHelper
          accounts={accounts}
          open={replyOpen}
          setOpen={setReplyOpen}
          who={replyWho}
          setWho={setReplyWho}
          boxRef={replyRef}
        />

        {giftEnd.length > 0 && (
          <Section
            title="Gift ending"
            blurb="Before a gift ends, each family gets a check-in drafted from what they did with the two weeks, 4 a morning. They are best sent 5 or 6 days before the end. The automatic email with the prices and the button still goes out 3 days before the end, so these notes leave both out."
            people={giftEnd}
            limit={limit}
            empty=""
            onReply={onReply}
          />
        )}

        <ListSection people={list} ready={listReady} limit={limit} onReply={onReply} />

        {gift.length > 0 && (
          <Section
            title="Gift of the full plan"
            blurb="Accounts with a two-week gift. Each note is the one written for that family when the gift was given. Send it so they know the gift is there."
            people={gift}
            limit={limit}
            empty=""
            onReply={onReply}
          />
        )}

        {forms.length > 0 && (
          <Section
            title="Questionnaires done, no emails yet"
            blurb="Marked five or more questionnaires as done and hasn't written to a coach. The note says well done and gives them one short email to copy."
            people={forms}
            limit={limit}
            empty=""
            onReply={onReply}
          />
        )}

        {newYear.length > 0 && (
          <Section
            title="New Year note"
            blurb="Joined in December, published a profile and went quiet for a week or more. Read and send these from Monday, January 4. Families who already had two notes from you are left out, and a family with two accounts is listed once."
            people={newYear}
            limit={limit}
            empty=""
            onReply={onReply}
          />
        )}

        <Section
          title="Profile never sent"
          blurb="Published a profile, usually in setup on day one, and never wrote to a coach. Many likely think coaches will find the profile on their own. One personal note each, one at a time. The replies are as useful as the sends: they say why people stall."
          people={unsent}
          limit={limit}
          empty="Nobody to write to right now. Everyone with a profile has sent it, or had an email from RecruitGrid in the last few days."
          onReply={onReply}
        />

        <Section
          title="At the wall"
          blurb={`Free accounts with ${8}+ coaches. Anyone at ${limit} is blocked from adding another right now, which makes them the warmest conversation in the product.`}
          people={wall}
          limit={limit}
          empty="Nobody is near the cap at the moment."
          onReply={onReply}
        />

        <Section
          title="Paid, never started"
          blurb="Active subscriptions with no coaches on the roster. They are paying and getting nothing, so these are worth more than any new signup."
          people={stalled}
          limit={limit}
          empty="Everyone who has paid has started. Good."
          onReply={onReply}
        />
      </div>
    </main>
  );
}
