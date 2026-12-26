// Resend webhook checks (lib/resend-webhook.js, 2026-12-11). Uses a made-up
// secret, never the real one.
const { verifyResendSignature, signResendPayload, isHardBounce, isComplaint, coachAddressBounced } = await import('../lib/resend-webhook.js');

let failures = 0;
const ok = (label, cond, detail = '') => {
  console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${label}${cond || !detail ? '' : `   (${detail})`}`);
  if (!cond) failures++;
};

console.log('resend webhook: signatures');
const secret = 'whsec_' + Buffer.from('a-test-secret-that-is-not-real').toString('base64');
const now = 1_800_000_000_000;
const timestamp = String(now / 1000);
const id = 'msg_test123';
const body = JSON.stringify({ type: 'email.bounced', data: { email_id: 'e1' } });
const sig = signResendPayload({ id, timestamp, body, secret });
ok('a correct signature passes', verifyResendSignature({ id, timestamp, signature: `v1,${sig}`, body, secret, now }));
ok('one of several signatures is enough', verifyResendSignature({ id, timestamp, signature: `v1,AAAA v1,${sig}`, body, secret, now }));
ok('a changed body fails', !verifyResendSignature({ id, timestamp, signature: `v1,${sig}`, body: body + ' ', secret, now }));
ok('a different secret fails', !verifyResendSignature({ id, timestamp, signature: `v1,${sig}`, body, secret: 'whsec_' + Buffer.from('other').toString('base64'), now }));
ok('an old timestamp fails (replay)', !verifyResendSignature({ id, timestamp, signature: `v1,${sig}`, body, secret, now: now + 10 * 60 * 1000 }));
ok('missing headers fail', !verifyResendSignature({ id: '', timestamp, signature: `v1,${sig}`, body, secret, now }));
ok('a v2 label is not accepted as v1', !verifyResendSignature({ id, timestamp, signature: `v2,${sig}`, body, secret, now }));

console.log('resend webhook: which bounces count');
ok('a permanent bounce counts', isHardBounce({ type: 'email.bounced', data: { bounce: { type: 'Permanent', subType: 'General' } } }));
ok('a suppressed address counts', isHardBounce({ type: 'email.bounced', data: { bounce: { type: 'Permanent', subType: 'Suppressed' } } }));
ok('a temporary bounce does not', !isHardBounce({ type: 'email.bounced', data: { bounce: { type: 'Temporary' } } }));
ok('a delivery does not', !isHardBounce({ type: 'email.delivered', data: {} }));
ok('a spam complaint is its own thing, not a bounce', isComplaint({ type: 'email.complained' }) && !isHardBounce({ type: 'email.complained', data: {} }) && !isComplaint({ type: 'email.bounced' }));

console.log('resend webhook: whose address bounced');
const coachEmail = 'isaiah.dillon@azwestern.edu';
ok('the reason names the coach', coachAddressBounced({ bounce: { message: `550 5.1.1 <${coachEmail}>: Recipient address rejected` }, coachEmail, otherAddresses: ['kid@gmail.com'] }));
ok('the reason names the parent, not the coach', !coachAddressBounced({ bounce: { message: '550 5.1.1 <Mom@Example.com> no such user' }, coachEmail, otherAddresses: ['kid@gmail.com', 'mom@example.com'] }));
ok('no address in the reason means the coach', coachAddressBounced({ bounce: { message: 'The recipient email address does not exist.' }, coachEmail, otherAddresses: ['kid@gmail.com'] }));
ok('diagnostic codes are read too', !coachAddressBounced({ bounce: { message: 'bounced', diagnosticCode: ['smtp; 550 kid@gmail.com disabled'] }, coachEmail, otherAddresses: ['kid@gmail.com'] }));

if (failures) {
  console.log(`\n${failures} failed`);
  process.exit(1);
}
console.log('\nall resend webhook checks passed');
