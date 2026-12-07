// Small helpers shared by the app (browser) and the server. No imports, so
// they bundle anywhere and run in scripts/test-parent-upgrade.mjs.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isAccountId = (id) => UUID.test(String(id || ''));

/**
 * A Stripe payment link that lands on this account whoever pays and whatever
 * email they type at checkout. client_reference_id is what the webhook
 * trusts first (app/api/stripe-webhook); prefilled_email only saves typing.
 */
export function checkoutUrl(link, userId, email = '') {
  const u = new URL(link);
  if (isAccountId(userId)) u.searchParams.set('client_reference_id', String(userId).toLowerCase());
  if (email) u.searchParams.set('prefilled_email', email);
  return u.toString();
}

/** "pa•••@gmail.com": enough to recognise, not enough to read off a screen. */
export function maskEmail(email) {
  const [local, domain] = String(email || '').split('@');
  if (!local || !domain) return '';
  return `${local.slice(0, Math.min(2, Math.max(1, local.length - 1)))}•••@${domain}`;
}
