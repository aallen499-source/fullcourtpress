'use client';

// "Replies on X" beside the email templates (2026-12-13). Copy and paste only:
// RecruitGrid never posts or sends anything on X. Text and filling live in
// lib/x-replies.js. The follow-up email opens the normal compose window.
import { useState } from 'react';
import { X_REPLIES, fillXReply } from '@/lib/x-replies';

const card = { background: 'var(--card, #FFFDF8)', border: '1px solid var(--line)', borderRadius: 12, padding: '14px 16px', marginBottom: 12 };
const when = { fontSize: 12, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: '#8A6412' };
const bubble = { background: '#1D9BF0', color: '#fff', borderRadius: '18px 18px 4px 18px', padding: '11px 15px', maxWidth: 560, marginLeft: 'auto', fontSize: 14.5, lineHeight: 1.55, whiteSpace: 'pre-wrap' };

export default function XReplies({ coaches = [], phone = '', published = false, linkFor, onFollowUp, onGoTo }) {
  const [coachId, setCoachId] = useState('');
  const [copied, setCopied] = useState('');
  const coach = coaches.find((c) => c.id === coachId) || null;
  const link = published && linkFor ? linkFor(coach) : '';
  const fill = (text) => fillXReply(text, { coachName: coach?.name || '', phone, link });

  async function copy(id, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied((c) => (c === id ? '' : c)), 2500);
    } catch {
      window.prompt('Copy this reply:', text);
    }
  }

  const missing = [!phone && 'your cell number (My Info)', !published && 'a published profile (My Info → Publish)'].filter(Boolean);

  return (
    <div>
      <h3 style={{ fontSize: 20, margin: '4px 0 4px' }}>A coach messaged you on X?</h3>
      <p className="hint" style={{ margin: '0 0 14px' }}>
        Reply the same day. Pick the coach, tap Copy, then paste it into your X message. Your number and
        profile link fill in on their own.{' '}
        <a href="/resources/college-coach-messaged-you-on-x" target="_blank" rel="noopener noreferrer">How to reply to coaches on X</a>
      </p>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 14 }}>
        <label htmlFor="x-coach" style={{ fontWeight: 600, fontSize: 14 }}>Which coach?</label>
        <select id="x-coach" value={coachId} onChange={(e) => setCoachId(e.target.value)} style={{ maxWidth: 360 }}>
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

      {X_REPLIES.map((r) => {
        const text = fill(r.text);
        return (
          <div key={r.id} style={card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <span style={{ fontWeight: 700 }}>{r.title}</span>
              <span style={when}>{r.when}</span>
            </div>
            <div style={bubble}>{text}</div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
              <button className="btn gold" onClick={() => copy(r.id, text)}>{copied === r.id ? 'Copied ✓' : 'Copy'}</button>
            </div>
          </div>
        );
      })}

      <div style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <span style={{ fontWeight: 700 }}>Left on Seen? Send an email instead</span>
          <span style={when}>After 3 or 4 days</span>
        </div>
        <p style={{ margin: '0 0 10px', fontSize: 14 }}>
          Don’t send another message on X. Send that coach one short email with your number and film,
          from your own email app.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
          {!coach ? (
            <button className="btn ghost" onClick={() => onGoTo?.('roster')}>Add the school to my roster</button>
          ) : !(coach.email || '').trim() ? (
            <span className="hint" style={{ alignSelf: 'center' }}>Add {coach.name || 'this coach'}’s email on your roster first.</span>
          ) : (
            <button className="btn gold" onClick={() => onFollowUp?.(coach)}>Write the follow-up email →</button>
          )}
        </div>
      </div>

      <div className="hint" style={{ borderLeft: '3px solid var(--gold)', background: '#FBF5E6', padding: '10px 14px', borderRadius: 6 }}>
        RecruitGrid never posts or sends anything on X. After you reply, mark that coach contacted on your
        roster so your follow-up reminder starts.
      </div>
    </div>
  );
}
