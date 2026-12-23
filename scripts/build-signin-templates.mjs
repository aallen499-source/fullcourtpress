// The two sign-in code emails. Supabase sends these itself, so their HTML is
// pasted into the dashboard (Authentication, Emails): "Confirm sign up" and
// "Magic link or OTP". This writes both to supabase/templates/ from the shared
// theme, so there is a copy here of what is meant to be live.
// Run: node scripts/build-signin-templates.mjs
//
// {{ .Token }}, {{ .TokenHash }} and {{ .SiteURL }} are filled in by Supabase
// and must stay exactly as written. No logo image on purpose: this is the one
// email that has to reach the inbox, so it stays light.
import { writeFileSync } from 'node:fs';
import { BODY, CREAM, LINE, MUTED, buttonTag, header, para, shell } from '../lib/emails/theme.js';

const make = ({ title, lead, or, cta, type }) => {
  const href = `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=${type}&next=/app`;
  const body = [
    header(title).replace(/<img [^>]*>\s*/, ''),
    `<tr><td style="padding:14px 36px 4px;">
       ${para(lead)}
       <div style="display:inline-block;padding:14px 24px;margin:0 0 18px;border:1px solid ${LINE};border-radius:10px;background:${CREAM};font:700 34px/1.2 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:6px;color:${BODY};">{{ .Token }}</div>
       ${para(`Type it on the RecruitGrid page you have open. ${or}`)}
     </td></tr>`,
    `<tr><td style="padding:4px 36px 14px;">${buttonTag(href, cta).replace(/&amp;/g, '&')}</td></tr>`,
  ].join('\n');
  return shell({
    title,
    preheader: 'The code works for one hour.',
    body,
    footer: `<span style="color:${MUTED};">The code and the link work for one hour. If you didn't ask for this, you can ignore this email.</span>`,
    postal: false,
  }).replace(/^\s+/gm, '').replace(/\n{2,}/g, '\n');
};

const out = new URL('../supabase/templates/', import.meta.url);
writeFileSync(new URL('confirm-sign-up.html', out), make({ title: 'Welcome to RecruitGrid', lead: 'Here is your code:', or: 'Or tap below to finish creating your account.', cta: 'Create my account', type: 'signup' }));
writeFileSync(new URL('magic-link.html', out), make({ title: 'Sign in to RecruitGrid', lead: 'Here is your sign-in code:', or: 'Or tap below to sign in.', cta: 'Sign me in', type: 'magiclink' }));
console.log('Wrote supabase/templates/confirm-sign-up.html and magic-link.html');
