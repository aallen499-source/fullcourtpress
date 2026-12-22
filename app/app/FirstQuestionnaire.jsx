'use client';

import QuestionnaireKit from './QuestionnaireKit';
import { shortSchoolName } from '@/lib/landing-school';

// The card at the top of Today that walks a family through their first
// questionnaire: open the form, copy the answers in, mark it sent, write to
// the coach. What to show is decided in lib/first-questionnaire.js.

/**
 * @param {object} props
 * @param {object} props.view     from firstQuestionnaire()
 * @param {Array}  props.fields   the athlete's answers (questionnaireFields)
 * @param {{label: string}|null} props.list  the division page they came from
 * @param {boolean} props.busy
 */
export default function FirstQuestionnaire({ view, fields, list = null, busy = false, onOpen, onSent, onPick, onWrite, onAddEmail, onClose }) {
  const name = shortSchoolName(view.school);
  const x = <button type="button" className="fq-x" aria-label="Close this card" onClick={onClose}>×</button>;

  if (view.phase === 'sent') {
    const canWrite = Boolean((view.coach?.email || '').trim());
    return (
      <section className="fq fq-sent" aria-label="Your next step">
        {x}
        <div className="fq-k">✓ {name} questionnaire sent</div>
        <h3>Now introduce yourself to the coach</h3>
        <p>
          {canWrite
            ? 'Coaches get a lot of forms. A short email with your profile link helps them put a player to yours. We’ll start it for you.'
            : 'Coaches get a lot of forms. A short email with your profile link helps them put a player to yours. Add the coach’s email first and we’ll start it for you.'}
        </p>
        <div className="fq-row">
          <button type="button" className="btn gold" onClick={canWrite ? onWrite : onAddEmail}>
            {canWrite ? 'Write the email →' : 'Add the coach’s email →'}
          </button>
          <button type="button" className="fq-link" onClick={onPick}>Do another questionnaire</button>
        </div>
      </section>
    );
  }

  if (view.phase === 'pick') {
    return (
      <section className="fq" aria-label="Start here">
        {x}
        <div className="fq-k">Start here</div>
        <h3>Send your first questionnaire</h3>
        <p>{list ? `You were looking at ${list.label}. ` : ''}Pick one school and we&apos;ll have your answers ready to copy.</p>
        <div className="fq-row">
          <button type="button" className="btn gold" onClick={onPick}>Pick a school →</button>
        </div>
      </section>
    );
  }

  if (view.phase === 'back') {
    return (
      <section className="fq" aria-label={`${name} questionnaire`}>
        {x}
        <div className="fq-k">{name} questionnaire</div>
        <h3>Tap an answer, paste it in the form</h3>
        <QuestionnaireKit fields={fields} bare />
        <div className="fq-ask">
          <b>Did you send it?</b>
          <button type="button" className="btn gold small" disabled={busy} onClick={() => onSent(view.openedUrl)}>
            {busy ? 'Saving…' : 'Yes, mark it sent'}
          </button>
          <a className="fq-link" href={view.openedUrl} target="_blank" rel="noopener noreferrer">Not yet, open the form again</a>
        </div>
      </section>
    );
  }

  return (
    <section className="fq" aria-label="Start here">
      {x}
      <div className="fq-k">Start here</div>
      <h3>{view.cameFor ? 'Finish' : 'Fill out'} the {name} questionnaire</h3>
      <p>
        {`${view.cameFor ? 'It’s the school you were looking at when you found us.' : 'It’s on your list and still needs one.'} Your ${fields.length} answers are ready to copy, so there’s very little to type.`}
      </p>
      <div className="fq-row">
        {view.forms.map((f) => (
          <a key={f.url} className="btn gold" href={f.url} target="_blank" rel="noopener noreferrer" onClick={() => onOpen(f.url)}>
            {f.team ? `Open the ${f.team.toLowerCase()} form` : 'Open the form'} ↗
          </a>
        ))}
        <button type="button" className="fq-link" disabled={busy} onClick={() => onSent(view.forms.length === 1 ? view.forms[0].url : '')}>I already sent it</button>
        <button type="button" className="fq-link" onClick={onPick}>Pick a different school</button>
      </div>
    </section>
  );
}
