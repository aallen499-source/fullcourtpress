// Who is reading an account email.
//
// Account emails go to the address the account signs in with. Since
// 2026-12-07 a parent can set the account up for their athlete (the first
// setup screen; profiles.role 'parent'). Then the reader is the parent while
// the name on the profile is the athlete's, so "Hi Jordan, your profile..."
// greets the parent by their child's name. With parent set, these say "Hi,"
// (we don't know the parent's name) and "Jordan's profile".
//
// Only the lines that name or address the athlete change. "You" for whoever
// is using the app (writing, adding schools, setting dates) stays, because in
// a parent-run account that is the parent.

import { esc } from './parent-weekly.js';

/**
 * @param {object} o
 * @param {string} [o.firstName]  the first name on the profile (the athlete's)
 * @param {boolean} [o.parent]    the account was set up by a parent
 */
export function readerVoice({ firstName = '', parent = false } = {}) {
  const name = String(firstName || '').trim();
  const athlete = name ? esc(name) : 'your athlete';
  const Athlete = name ? esc(name) : 'Your athlete';
  return {
    parent,
    /** First line of the email. */
    hi: parent ? 'Hi,' : name ? `Hi ${esc(name)},` : 'Hi there,',
    /** The reader's name to open a sentence with ("Jordan, you set..."), or ''. */
    callName: parent ? '' : name,
    /** The athlete, as a parent reads it ("Jordan" or "your athlete"). */
    athlete,
    Athlete,
    /** "your profile" or "Jordan's profile". */
    profile: parent ? `${athlete}’s profile` : 'your profile',
    Profile: parent ? `${Athlete}’s profile` : 'Your profile',
  };
}
