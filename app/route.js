import { readFile } from "fs/promises";
import path from "path";
import { createClient } from "@supabase/supabase-js";

// The landing page is a static file, so its camp and questionnaire counts used
// to be hand-edited every time data was added — and drifted every time someone
// forgot. The file now carries {{CAMP_COUNT}} / {{QUESTIONNAIRE_COUNT}}
// placeholders that get filled from the database at serve time, so the numbers
// can't go stale again.
//
// Revalidated hourly rather than per-request: these are marketing figures, not
// live inventory, and the homepage shouldn't wait on a query. The camp table
// (campRows below) rides the same hourly refresh.
export const revalidate = 3600;

// Used only if the database query fails. Rounded down from the live counts on
// Dec 9 2026 (406 camps, 3,998 questionnaires, 10 sports) so a hiccup never
// shows a number that is months out of date.
const FALLBACK = { camps: "400", questionnaires: "3,900", campSports: "10" };

// The Season Pass gift (Dec 2026) under the Start free button, for the
// holidays only (Nov 15 to Dec 31, Pacific). The page is cached for an hour,
// so it can show an hour either side; that's fine for a gift link.
function giftLine(now = Date.now()) {
  const md = new Date(now).toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" }).slice(5);
  if (md < "11-15") return "";
  return '<a class="wel-gift" href="/gift">Give a Season Pass for the holidays →</a>';
}

// Every count on the page goes through here so they all read "3,998", not "3998".
const fmt = (n) => Number(n).toLocaleString("en-US");

const esc = (s) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// "Upcoming college camps" table (Dec 2026 redesign). Real rows from the
// camps table: college-run camps only (showcases are run by event companies,
// so "checked against the school's own page" wouldn't be true of them), the
// soonest first, one per sport before any sport repeats so the table doesn't
// read as five dates of the same clinic. Each school links to its sport and
// state page. "Last checked" is verified_at, the date the row was last
// confirmed on the school's site.
const CAMP_ROWS_MAX = 5;

const shortDate = (d, opts) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", ...opts });

function money(cost) {
  const n = Number(cost);
  if (!cost || !Number.isFinite(n) || n <= 0) return "On the school’s page";
  return Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`;
}

function level(division) {
  return String(division || "").replace(/\s*host$/i, "").replace(/^NCAA\s+/i, "").trim();
}

async function campRows(supabase) {
  const { isShowcase } = await import("@/lib/showcases");
  const { sportKey, sportLabel, teamLabel, genderOf, slugify, STATE_NAMES } = await import("@/lib/camp-directory");
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
  const { data, error } = await supabase
    .from("camps")
    .select("school, camp_name, division, cost, city, state, date, type, sport, verified_at, attending_programs")
    .gte("date", today)
    .order("date")
    .limit(80);
  if (error) throw error;
  const all = (data || []).filter((c) => !isShowcase(c) && STATE_NAMES[c.state] && c.verified_at);
  // Lead with camps checked in the last 45 days that list a price, so the rows
  // under "checked against each school's own page" show a recent check and a
  // real cost. On Dec 19 two of the top three read "✓ Aug 13" and "On the
  // school's page". Older or unpriced camps only fill in if there aren't five.
  const fresh = Date.now() - 45 * 86400000;
  const strong = (c) => new Date(c.verified_at).getTime() >= fresh && Number(c.cost) > 0;
  const pool = [...all.filter(strong), ...all.filter((c) => !strong(c))];
  const picked = [];
  const sports = new Set();
  for (const c of pool) {
    if (picked.length >= CAMP_ROWS_MAX) break;
    if (sports.has(sportKey(c.sport))) continue;
    sports.add(sportKey(c.sport));
    picked.push(c);
  }
  for (const c of pool) {
    if (picked.length >= CAMP_ROWS_MAX) break;
    if (!picked.some((p) => p.school === c.school && p.sport === c.sport)) picked.push(c);
  }
  picked.sort((a, b) => a.date.localeCompare(b.date));
  return picked
    .map((c) => {
      const sport = sportKey(c.sport);
      const team = teamLabel(genderOf(c.sport));
      const href = `/camps/${sport}/${slugify(STATE_NAMES[c.state])}`;
      const lvl = level(c.division);
      return `        <tr><td class="s"><a href="${esc(href)}">${esc(c.school)}</a><span class="dv">${esc(lvl)}<span class="m-only">${lvl ? " · " : ""}${esc(sportLabel(sport))}</span></span></td>` +
        `<td>${esc(sportLabel(sport))}${team && team !== "Co-ed" ? `<span class="dv">${esc(team)}</span>` : ""}</td>` +
        `<td class="nw">${esc(shortDate(c.date, { weekday: "short", month: "short", day: "numeric" }))}</td>` +
        `<td>${esc([c.city, c.state].filter(Boolean).join(", "))}</td>` +
        `<td>${esc(money(c.cost))}</td>` +
        `<td class="ck">✓ ${esc(shortDate(String(c.verified_at).slice(0, 10), { month: "short", day: "numeric" }))}</td></tr>`;
    })
    .join("\n");
}

// If the camp query fails, the table still makes sense: one row pointing at
// the directory instead of an empty table.
const CAMP_ROWS_FALLBACK =
  '        <tr><td class="s" colspan="6"><a href="/camps">See upcoming camps by sport and state</a></td></tr>';

function publicClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { persistSession: false },
  });
}

async function liveCampRows() {
  try {
    return (await campRows(publicClient())) || CAMP_ROWS_FALLBACK;
  } catch {
    return CAMP_ROWS_FALLBACK;
  }
}

async function counts() {
  try {
    const supabase = publicClient();
    const { getAllQuestionnaires } = await import("@/lib/questionnaire-directory");
    const [{ count: camps }, allQuestionnaires, { data: sportRows }] = await Promise.all([
      supabase.from("camps").select("id", { count: "exact", head: true }),
      // The deduped list the /questionnaires hub counts. Adding the file length
      // to the approved count read 4,012 on Dec 19 while the hub said 3,975,
      // because a form listed under two spellings was counted twice.
      getAllQuestionnaires(supabase),
      // "7 sports" was hardcoded here and had drifted to 9 as camps were added
      // for lacrosse and dance. A number on the homepage that nobody owns is a
      // number that goes stale, so this counts the real thing. The sport column
      // stores "basketball-men" style slugs; the sport is the part before the
      // dash, so men's and women's camps aren't counted as two sports.
      supabase.from("camps").select("sport"),
    ]);
    const campSports = new Set(
      (sportRows || []).map((r) => String(r.sport || "").split("-")[0]).filter(Boolean)
    ).size;
    return {
      camps: camps ? fmt(camps) : FALLBACK.camps,
      questionnaires: allQuestionnaires?.length ? fmt(allQuestionnaires.length) : FALLBACK.questionnaires,
      campSports: campSports ? fmt(campSports) : FALLBACK.campSports,
    };
  } catch {
    // A homepage with slightly stale numbers beats a homepage that 500s.
    return FALLBACK;
  }
}

export async function GET() {
  const filePath = path.join(process.cwd(), "public", "recruitgrid-app.html");
  const [html, n, rows] = await Promise.all([readFile(filePath, "utf-8"), counts(), liveCampRows()]);
  const filled = html
    .replaceAll("{{CAMP_COUNT}}", n.camps)
    .replaceAll("{{QUESTIONNAIRE_COUNT}}", n.questionnaires)
    .replaceAll("{{CAMP_SPORTS}}", n.campSports)
    .replaceAll("{{GIFT_LINE}}", giftLine())
    .replaceAll("{{CAMP_ROWS}}", rows);
  return new Response(filled, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
