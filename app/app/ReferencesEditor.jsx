'use client';

// References on the public profile (Dec 19 2026, supabase/91): the athlete's
// high school and club coaches, so a college coach can reach them. That
// matters most for underclassmen, whom college coaches often can't contact
// directly yet and reach through their coaches instead.
//
// These are other adults' contact details on a page families paste into
// social bios, so the list is private until the box is ticked, and the
// editor says to ask the coach first. The old free-text coach notes are shown
// as a reminder, never copied onto the page.

const ROLES = [
  ['hs', 'High school coach'],
  ['club', 'Club / AAU coach'],
  ['other', 'Other coach'],
];
const MAX = 4;
const blank = (role) => ({ role, name: '', program: '', email: '', phone: '' });

export default function ReferencesEditor({ refs = [], show = false, oldNotes = [], onChange, onShowChange }) {
  const rows = refs.length ? refs : [];
  const set = (i, patch) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const remove = (i) => onChange(rows.filter((_, j) => j !== i));
  const add = () => onChange([...rows, blank(rows.some((r) => r.role === 'hs') ? 'club' : 'hs')]);
  const notes = oldNotes.filter((n) => String(n.text || '').trim());

  return (
    <div className="field refs-editor">
      <label>Coaches who can speak for you</label>
      <div className="hint hint-sm" style={{ marginTop: 0 }}>
        College coaches often reach younger athletes through their high school or club coach.
        Ask your coach before listing their contact details.
      </div>

      {notes.length > 0 && rows.length === 0 && (
        <div className="refs-old">
          From your notes, kept private:{' '}
          {notes.map((n, i) => (
            <span key={n.label}>
              {i > 0 && ' · '}
              <b>{n.label}:</b> {n.text}
            </span>
          ))}
        </div>
      )}

      {rows.map((r, i) => (
        <div className="refs-row" key={i}>
          <div className="field-row">
            <div className="field">
              <label>Role</label>
              <select value={r.role || 'other'} onChange={(e) => set(i, { role: e.target.value })}>
                {ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Name</label>
              <input value={r.name || ''} onChange={(e) => set(i, { name: e.target.value })} placeholder="Coach Jordan Lee" />
            </div>
          </div>
          <div className="field">
            <label>Team or program · optional</label>
            <input value={r.program || ''} onChange={(e) => set(i, { program: e.target.value })} placeholder="Head coach, Example High School" />
          </div>
          <div className="field-row">
            <div className="field">
              <label>Email · optional</label>
              <input type="email" value={r.email || ''} onChange={(e) => set(i, { email: e.target.value })} />
            </div>
            <div className="field">
              <label>Phone · optional</label>
              <input type="tel" value={r.phone || ''} onChange={(e) => set(i, { phone: e.target.value })} />
            </div>
          </div>
          <button type="button" className="btn ghost small" onClick={() => remove(i)}>Remove</button>
        </div>
      ))}

      {rows.length < MAX && (
        <button type="button" className="btn ghost small" onClick={add} style={{ marginTop: 8 }}>
          + Add a coach
        </button>
      )}

      {rows.some((r) => String(r.name || '').trim()) && (
        <label className="refs-show">
          <input type="checkbox" checked={!!show} onChange={(e) => onShowChange(e.target.checked)} />
          <span>Show these coaches on my public profile</span>
        </label>
      )}
    </div>
  );
}
