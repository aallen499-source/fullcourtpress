// Stand-ins for scripts/test-coach-send-routes.mjs: a small in-memory database
// that filters the way the two routes do. Nothing real is read or sent.
export const world = { user: { id: 'u1', email: 'kid@example.com' }, tables: {}, failOn: null };

const query = (table) => {
  const tests = [];
  let patch = null; let row = null; let head = false; let one = false;
  const run = () => {
    if (world.failOn === table) return { data: null, count: null, error: { message: 'database down' } };
    const all = (world.tables[table] ||= []);
    if (row) { all.push({ id: `${table}-${all.length + 1}`, ...row }); return { data: null, error: null }; }
    const hits = all.filter((r) => tests.every((t) => t(r)));
    if (patch) { hits.forEach((r) => Object.assign(r, patch)); return { data: null, error: null }; }
    if (head) return { data: null, count: hits.length, error: null };
    return { data: one ? hits[0] || null : hits, error: null };
  };
  const q = {
    select: (_, o) => { head = !!o?.head; return q; },
    update: (p) => { patch = p; return q; },
    insert: (r) => { row = r; return q; },
    eq: (k, v) => { tests.push((r) => r[k] === v); return q; },
    gte: (k, v) => { tests.push((r) => r[k] >= v); return q; },
    or: (s) => {
      if (s !== 'bounced_at.not.is.null,bounce_note.not.is.null') throw new Error(`unexpected filter ${s}`);
      tests.push((r) => r.bounced_at != null || r.bounce_note != null);
      return q;
    },
    maybeSingle: () => { one = true; return q; },
    then: (done, fail) => Promise.resolve().then(run).then(done, fail),
  };
  return q;
};

export const createClient = async () => ({ auth: { getUser: async () => ({ data: { user: world.user } }) } });
export const createAdminClient = () => ({
  from: query,
  auth: { admin: { getUserById: async () => ({ data: { user: world.user } }) } },
});
