import { esc, shell, header, section, label, rows, button } from '@/lib/emails/parent-weekly';

// The Sunday team email to a club coach (lib/coach-weekly.js). Counts and
// first names only; never a school, a college coach or anything an athlete
// wrote. Reader-facing copy: no dashes, no serial comma.

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif";

function tiles(week) {
  const cell = (n, text) => `<td width="33%" style="padding:4px;"><div style="background:#F6F0E0;border-radius:8px;padding:12px 6px;text-align:center;">
    <div style="font:700 26px/1 ${FONT};color:#17181A;">${n}</div>
    <div style="font:400 12px/1.3 ${FONT};color:#6B6E75;margin-top:5px;">${text}</div></div></td>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${cell(week.emailed, week.emailed === 1 ? 'coach emailed' : 'coaches emailed')}${cell(week.replies, week.replies === 1 ? 'new reply' : 'new replies')}${cell(week.camps, week.camps === 1 ? 'camp added' : 'camps added')}</tr></table>`;
}

const p = (html) => `<p style="margin:0 0 12px;font:400 15px/1.55 ${FONT};color:#2A2C30;">${html}</p>`;

export function coachWeeklyEmail(w, { teamUrl, stopUrl }) {
  const name = esc(w.teamName);
  let body = header('Your team this week', name);

  if (!w.sharing) {
    body += section(
      p(`None of your ${w.athletes} athletes share their progress yet, so there’s nothing to count this week.`) +
        p('Athletes turn it on from the Team page in their account. They choose; you’ll see counts only, never which schools or what they wrote.')
    );
  } else {
    body += section(
      p(`Here’s how ${name} did this week, from the ${w.sharing} ${w.sharing === 1 ? 'athlete who shares' : 'athletes who share'} their progress.`) + tiles(w.week)
    );
    if (w.good.length) body += section(label('Good weeks') + rows(w.good.slice(0, 8).map((t) => ({ title: esc(t) }))));
    if (w.nudge.length) body += section(label('Might need a nudge') + rows(w.nudge.slice(0, 8).map((t) => ({ title: esc(t) }))));
    if (!w.good.length && !w.nudge.length) body += section(p('A quiet week across the team. A short team update can help get things moving.'));
    if (w.notSharing) {
      body += section(
        `<p style="margin:0;font:400 13px/1.5 ${FONT};color:#6B6E75;">${w.notSharing} ${w.notSharing === 1 ? 'athlete doesn’t' : 'athletes don’t'} share their progress, so ${w.notSharing === 1 ? 'they aren’t' : 'they aren’t'} counted.</p>`
      );
    }
  }
  body += button(teamUrl, 'Open your team');

  const subject = `Your team this week: ${w.teamName}`;
  const html = shell({
    title: subject,
    preheader: w.sharing ? `${w.week.emailed} coaches emailed and ${w.week.replies} new replies this week.` : 'Your weekly team update.',
    body,
    footer: `You get this because you run ${name} on RecruitGrid. <a href="${esc(stopUrl)}" style="color:#6B6E75;">Turn off the weekly team email</a>.`,
  });
  return { subject, html };
}
