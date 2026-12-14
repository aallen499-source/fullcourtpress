'use client';

// "Replies on X" beside the email templates (2026-12-13). Copy and paste only:
// RecruitGrid never posts or sends anything on X. Text, stages and filling
// live in lib/x-replies.js. Emails open the normal compose window; the
// reminder is the roster's own next step (saveNextStep), set only on a tap.
import { useState } from 'react';
import { X_STAGES, fillXReply, remindDate, REMIND_NOTE } from '@/lib/x-replies';

const card = { background: 'var(--card, #FFFDF8)', border: '1px solid var(--line)', borderRadius: 12, padding: '14px 16px', marginBottom: 12 };
const whenStyle = { fontSize: 12, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: '#8A6412', whiteSpace: 'nowrap' };
const bubble = { background: '#1D9BF0', color: '#fff', borderRadius: '18px 18px 4px 18px', padding: '11px 15px', maxWidth: 560, marginLeft: 'auto', fontSize: 14.5, lineHeight: 1.55, whiteSpace: 'pre-wrap' };
const tipStyle = { margin: '8px 0 0', fontSize: 13.5, color: 'var(--sub)' };
const guideLink = { color: '#8A6412', fontWeight: 600, textDecoration: 'underline' };

const dayLabel = (ymd) => new Date(`${ymd}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

/**
 * @param o.athlete   { name, gradPos, school } for the first message
 * @param o.onEmail   (coach, kind) opens the compose window ('followup' | 'thanks')
 * @param o.onRemind  (coachId, ymd, note) => Promise<boolean>
 */
export default function XReplies({ coaches = [], phone = '', published = false, athlete = {}, linkFor, onEmail, onRemind, onGoTo }) {
  const [stageId, setStageId] = useState('reached');
  const [coachId, setCoachId] = useState('');
  const [copied, setCopied] = useState('');
  const [reminded, setReminded] = useState('');
  const coach = coaches.find((c) => c.id === coachId) || null;
  const stage = X_STAGES.find((s) => s.id === stageId) || X_STAGES[0];
  const link = published && linkFor ? linkFor(coach) : '';
  const fill = (text) => fillXReply(text, { coachName: coach?.name || '', phone, link, ...athlete });
  const due = remindDate();
  const coachLabel = coach ? `Coach ${String(coach.name || '').trim().split(/\s+/).pop() || ''}`.trim() : '';

  // Clipboard can be refused (older browsers, some in-app browsers). Then the
  // reply is selected on the page so it can be copied by hand; a prompt()
  // fallback is blocked in some browsers too.
  const [manual, setManual] = useState('');
  async function copy(id, text) {
    setReminded('');
    try {
      await navigator.clipboard.writeText(text);
      setManual('');
    } catch {
      const el = document.getElementById(`xr-${id}`);
      if (el) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
      setManual(id);
    }
    setCopied(id);
  }

  async function remind() {
    if (!coach || !onRemind) return;
    if (await onRemind(coach.id, due, REMIND_NOTE)) setReminded(coach.id);
  }

  const missing = [!phone && 'your cell number (My Info)', !published && 'a published profile (My Info → Publish)'].filter(Boolean);

  const emailButton = (kind, label) => {
    if (!coach) return <button className="btn ghost" onClick={() => onGoTo?.('roster')}>Add the school to my roster</button>;
    if (!(coach.email || '').trim()) return <span className="hint" style={{ alignSelf: 'center' }}>Add {coach.name || 'this coach'}’s email on your roster first.</span>;
    return <button className="btn ghost" onClick={() => onEmail?.(coach, kind)}>{label}</button>;
  };

  return (
    <div>
      <div role="tablist" aria-label="Where the conversation is" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {X_STAGES.map((s) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={s.id === stageId}
            onClick={() => setStageId(s.id)}
            style={{ border: `1px solid ${s.id === stageId ? 'var(--ink)' : 'var(--line)'}`, borderRadius: 999, padding: '6px 13px', fontSize: 13.5, cursor: 'pointer', background: s.id === stageId ? 'var(--ink)' : '#fff', color: s.id === stageId ? '#fff' : 'var(--ink)', fontWeight: s.id === stageId ? 700 : 500 }}
          >
            {s.label}
          </button>
        ))}
      </div>

      <h3 style={{ fontSize: 20, margin: '4px 0 4px' }}>{stage.heading}</h3>
      <p className="hint" style={{ margin: '0 0 14px' }}>
        {stage.intro ? `${stage.intro} ` : ''}
        {stage.replies ? 'Pick the coach, tap Copy, then paste it into X. ' : ''}
        <a href="/resources/college-coach-messaged-you-on-x" target="_blank" rel="noopener noreferrer" style={guideLink}>How to reply to coaches on X →</a>
      </p>

      {stage.replies && (
        <>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 14 }}>
            <label htmlFor="x-coach" style={{ fontWeight: 600, fontSize: 14 }}>Which coach?</label>
            <select id="x-coach" value={coachId} onChange={(e) => { setCoachId(e.target.value); setCopied(''); setReminded(''); }} style={{ maxWidth: 360 }}>
              <option value="">Not on my roster yet</option>
              {coaches.map((c) => (
                <option key={c.id} value={c.id}>{[c.name, c.school].filter(Boolean).join(' · ') || 'Coach'}</option>
              ))}
            </select>
          </div>
          {missing.length > 0 && (
            <div className="hint" style={{ margin: '-4px 0 14px' }}>
              Add {missing.join(' and ')} and it fills in here. Until then the reply shows a [blank] to fill in.
            </div>
          )}

          {stage.replies.map((r) => {
            const text = fill(r.text);
            const isCopied = copied === r.id;
            return (
              <div key={r.id} style={card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <span style={{ fontWeight: 700 }}>{r.title}</span>
                  <span style={whenStyle}>{r.when}</span>
                </div>
                <div id={`xr-${r.id}`} style={bubble}>{text}</div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                  {r.email === 'thanks' && emailButton('thanks', 'Write the thank-you email →')}
                  <button className="btn gold" onClick={() => copy(r.id, text)}>{isCopied && manual !== r.id ? 'Copied ✓' : 'Copy'}</button>
                </div>
                {manual === r.id && <p style={tipStyle}>Your browser didn’t let us copy it. The reply is selected above: copy it with Ctrl+C (⌘C on a Mac), or press and hold on a phone.</p>}
                {r.tip && <p style={tipStyle}>{r.tip}</p>}
                {isCopied && r.remind && coach && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 10, background: '#F1F7EE', border: '1px solid #CFE3C4', borderRadius: 8, padding: '9px 12px', fontSize: 13.5, flexWrap: 'wrap' }}>
                    {reminded === coach.id ? (
                      <span>✓ Reminder set for <b>{dayLabel(due)}</b>. It’s on {coachLabel}’s row on your roster.</span>
                    ) : (
                      <>
                        <span>
                          {manual === r.id ? '' : '✓ Copied. '}<b>Remind me {dayLabel(due)}</b> if {coachLabel} hasn’t answered?
                          {coach.next_step_on ? ` This replaces the next step on ${dayLabel(coach.next_step_on)}.` : ''}
                        </span>
                        <button className="btn ghost small" onClick={remind}>Set reminder</button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {stage.seen && (
            <div style={card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <span style={{ fontWeight: 700 }}>Left on Seen? Send an email instead</span>
                <span style={whenStyle}>After 3 or 4 days</span>
              </div>
              <p style={{ margin: '0 0 10px', fontSize: 14 }}>
                Don’t send another message on X. Send that coach one short email with your number and film,
                from your own email app.
              </p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
                {emailButton('followup', 'Write the follow-up email →')}
              </div>
            </div>
          )}
        </>
      )}

      {stage.timeline && (
        <div style={card}>
          {stage.timeline.map(([when, what], i) => (
            <div key={when} style={{ display: 'flex', gap: 14, padding: '10px 0', borderTop: i ? '1px solid var(--line)' : 0 }}>
              <span style={{ minWidth: 130, fontWeight: 700, color: '#8A6412', fontSize: 13.5 }}>{when}</span>
              <span style={{ fontSize: 14 }}>{what}</span>
            </div>
          ))}
          <p style={tipStyle}>Tap <b>Set reminder</b> after you copy a reply, and the follow-up shows up on your to-do list on the right day.</p>
        </div>
      )}

      <div className="hint" style={{ borderLeft: '3px solid var(--gold)', background: '#FBF5E6', padding: '10px 14px', borderRadius: 6 }}>
        RecruitGrid never posts or sends anything on X. After you reply, mark that coach contacted on your
        roster.
      </div>
    </div>
  );
}
