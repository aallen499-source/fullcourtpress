// The parent upgrade link and the limits on "Send to my parent".
// See lib/parent-upgrade.js. Runs with a throwaway secret, never the real one.
process.env.SESSION_SECRET = 'test-secret-not-the-real-one';

const {
  upgradeToken, verifyUpgradeToken, checkoutUrl, maskEmail, isAccountId,
  pitchRecord, canSendPitch, MAX_PARENT_ADDRESSES, RESEND_AFTER_MS,
} = await import('../lib/parent-upgrade.js');

let failures = 0;
const ok = (label, cond, detail = '') => {
  console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${label}${cond || !detail ? '' : `   (${detail})`}`);
  if (!cond) failures++;
};

const ID = '6a677d1e-0b2c-4d5e-8f90-123456789abc';
const OTHER = '1555f6aa-0b2c-4d5e-8f90-123456789abc';

console.log('parent upgrade: the signed link');
const t = upgradeToken(ID);
ok('a link gives back its account', verifyUpgradeToken(t) === ID);
ok('upper-case ids come back lower-case', verifyUpgradeToken(upgradeToken(ID.toUpperCase())) === ID);
ok('an edited account part fails', verifyUpgradeToken(`${Buffer.from(OTHER).toString('base64url')}.${t.split('.')[1]}`) === null);
ok('a cut-short link fails', verifyUpgradeToken(t.slice(0, -4)) === null && verifyUpgradeToken(t.split('.')[0]) === null);
ok('nothing fails', verifyUpgradeToken('') === null && verifyUpgradeToken(undefined) === null);
ok('a link made with another secret fails', (() => {
  process.env.SESSION_SECRET = 'some-other-secret';
  const other = upgradeToken(ID);
  process.env.SESSION_SECRET = 'test-secret-not-the-real-one';
  return verifyUpgradeToken(other) === null;
})());
ok('no secret refuses to make a link', (() => {
  const keep = process.env.SESSION_SECRET;
  delete process.env.SESSION_SECRET;
  try { upgradeToken(ID); return false; } catch { return true; } finally { process.env.SESSION_SECRET = keep; }
})());
ok('only account ids get a link', (() => { try { upgradeToken('not-an-id'); return false; } catch { return true; } })());

console.log('parent upgrade: checkout links');
const link = 'https://buy.stripe.com/28EbJ16ledfXbyq8wq0Fi08';
const u = new URL(checkoutUrl(link, ID, 'kid@school.org'));
ok('the account id rides along', u.searchParams.get('client_reference_id') === ID);
ok('the email is prefilled', u.searchParams.get('prefilled_email') === 'kid@school.org');
ok('the link itself is unchanged', `${u.origin}${u.pathname}` === link);
ok('no email, no prefill', !new URL(checkoutUrl(link, ID)).searchParams.has('prefilled_email'));
ok('a bad id is left off', !new URL(checkoutUrl(link, 'x')).searchParams.has('client_reference_id'));
ok('account ids are uuids', isAccountId(ID) && !isAccountId('cs_test_123') && !isAccountId(''));

console.log('parent upgrade: what the student sees');
ok('an address is masked', maskEmail('parent@gmail.com') === 'pa•••@gmail.com', maskEmail('parent@gmail.com'));
ok('a two-letter address keeps one', maskEmail('jo@x.com') === 'j•••@x.com', maskEmail('jo@x.com'));
ok('a one-letter address keeps it', maskEmail('j@x.com') === 'j•••@x.com', maskEmail('j@x.com'));
ok('nothing gives nothing', maskEmail('') === '' && maskEmail(undefined) === '' && maskEmail('nope') === '');

console.log('parent upgrade: once per address');
const none = pitchRecord(undefined);
ok('a new account has sent nothing', none.to.length === 0 && none.at === null);
ok('a new account may send', canSendPitch(none, 'mom@x.com').ok);
const now = Date.parse('2026-12-07T18:00:00Z');
const one = pitchRecord({ rg_parent_pitch: { to: ['mom@x.com'], at: new Date(now - RESEND_AFTER_MS - 1000).toISOString() } });
ok('the same address never gets it twice', canSendPitch(one, 'MOM@x.com', now).reason === 'already');
ok('a second address may, after a pause', canSendPitch(one, 'dad@x.com', now).ok);
ok('but not straight away', canSendPitch({ ...one, at: new Date(now - 1000).toISOString() }, 'dad@x.com', now).reason === 'too_soon');
const full = pitchRecord({ rg_parent_pitch: { to: ['mom@x.com', 'dad@x.com'], at: '2026-11-01T00:00:00Z' } });
ok(`never more than ${MAX_PARENT_ADDRESSES} addresses`, canSendPitch(full, 'aunt@x.com', now).reason === 'too_many');
ok('junk in app_metadata reads as nothing sent', pitchRecord({ rg_parent_pitch: { to: 'mom@x.com' } }).to.length === 0);

if (failures) {
  console.log(`\n${failures} parent upgrade check(s) failed`);
  process.exit(1);
}
console.log('parent upgrade: all good');
