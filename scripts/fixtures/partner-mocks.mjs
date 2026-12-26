// Stand-ins for scripts/test-partner-code.mjs: a one-table database, a signed
// in owner and a code that exists. Nothing real is read or sent.
export const world = { user: { id: 'own' }, owner: true, lead: null, terms: { off: 14, uses: 100 }, updates: [] };

export const createClient = async () => ({ auth: { getUser: async () => ({ data: { user: world.user } }) } });

export const createAdminClient = () => ({
  from: (table) => {
    let patch = null;
    const q = {
      select: () => q,
      update: (p) => { patch = p; return q; },
      eq: () => q,
      maybeSingle: async () => ({ data: table === 'profiles' ? { id: 'own', is_owner: world.owner } : world.lead && { ...world.lead } }),
      then: (done) => {
        if (patch) { world.updates.push(patch); Object.assign(world.lead, patch); }
        return Promise.resolve({ error: null }).then(done);
      },
    };
    return q;
  },
});

export const stripeOrNull = () => null;
export const cleanCode = (c) => c;
export const makePartnerCode = async () => { throw new Error('not in this test'); };
export const codeTerms = async (_, code) => { if (!world.terms) throw new Error(`${code} is turned off or used up in Stripe.`); return world.terms; };
