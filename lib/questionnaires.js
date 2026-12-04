// Recruiting questionnaire links — national starter set.
//
// Standalone rather than attached to College Finder rows: this file names
// schools officially ("University of South Alabama") while college-data.js
// uses short names, and the two don't reconcile cleanly enough to attach a
// link without risking the wrong school's form. So these live in their own
// searchable finder keyed by nothing but themselves.
//
// Source: hand-verified lists, publish=TRUE + Verified, updated 2026-09-05.
// Shape: [school, state, level, gender, sport, url]. state is a 2-letter code,
// gender is Men | Women | Both. Add rows for new sports the same way.
//
// One URL can legitimately appear on several rows. Some schools run a single
// athletics-wide form with a sport dropdown rather than one form per programme
// — McNeese State is seven rows on one link for that reason, and the gender on
// each comes from what that dropdown actually offers (it lists Men's and
// Women's Basketball, but only Women's Soccer, Tennis and Volleyball). Repeated
// URLs here are not duplicates to be cleaned up.
//
// McNeese's baseball row was the first Baseball entry added here, and the
// first row pointing at a PDF rather than a web form — their prospective
// athlete form sends baseball to a separate document. Two things about it are
// worth knowing rather than rediscovering:
//
//   - It is a download, not a form. The page it opens is titled "(PDF)", so
//     nobody is ambushed, but it is a different experience from every other
//     row here and it cannot be filled in a browser.
//   - The document dates from 2016 (see the path). It is live, and McNeese's
//     own current form points at it, so it is where baseball recruits are
//     genuinely sent. But the coach names and return address inside were not
//     verifiable from outside and may be stale. Re-check before relying on it.
//
// Not every athletics form called a "questionnaire" belongs here. UTEP's
// utepminers.com/sb_output.aspx?form=1034 is titled "UTEP Student-Athlete
// Questionnaire" and lists every sport in a dropdown, but it says "for
// incoming UTEP student-athletes ONLY" and asks for your UTEP major and how
// you want your name printed on the roster. It is the sports-information bio
// form for athletes who already signed, and its dropdown includes "Chat",
// "MAC" and "Strength & Conditioning". Sending a recruit there wastes them.
// Read past the title: a recruiting form asks what you did in high school, a
// bio form asks what you will do on campus.
//
// ACS Athletics (questionnaire.acsathletics.com) hosts Iowa's and Ole Miss's
// football forms, both linked from those schools' own football pages and
// labelled for recruits. Worth knowing about this host: it times out on ports
// 80 and 443 from the machine these rows were added on, and the in-app browser
// could not reach it either, yet Angela opened both from her own connection on
// 2026-10-26 and they loaded fine. So the host is healthy and that blockage
// was local. If an ACS link is ever reported broken, check from a second
// connection before believing it.
//
// JumpForward sportid values are per-institution, not global. iid=396
// (UTEP) uses 54 for football while iid=510 (Oregon) uses 18, so you cannot
// carry a sportid from one school to another to guess a URL. Load the page:
// a configured form prints its own name ("WELCOME TO THE UTEP WOMEN'S
// BASKETBALL QUESTIONNAIRE!!!"). An unconfigured slot still renders a blank
// generic form rather than an error, so a form with no name on it is not
// evidence the programme accepts recruits there — leave those out.
//
// UTEP men's basketball has no public questionnaire and that is not an
// oversight to correct. Every sportid from 1 to 170 on iid=396 was checked;
// nine UTEP programmes have a configured form and men's basketball is not
// among them. It is not on FieldLevel either (fieldlevel.com/utep 500s — the
// org does not exist), and utepminers.com has exactly two forms, the roster
// bio form above and a softball visiting-team logistics form. High-major
// men's basketball recruits through AAU and the portal, so a missing form
// there is normal. Absence beats a link that goes nowhere.
//
// There are no FieldLevel rows in this file any more. All 116 were removed on
// 2026-09-11, and the reason is worth keeping because the surface evidence
// argued the other way.
//
// The first check, on 2026-09-07, found that /recruiting 302s to fieldlevel's
// homepage. That turned out to be true of only three of the 116. The other 113
// return HTTP 200 with a title reading exactly "<School> <Sport> Recruiting
// Questionnaire" — correct school, correct sport, no redirect. Every automated
// test passes.
//
// Render one and there is no questionnaire on it. The page says "<School>
// would like you to complete a FieldLevel recruiting profile", every button
// goes to fieldlevel.com/join, and a section headed "Where's the
// questionnaire?" answers: "Standard recruiting questionnaires and prospect
// forms get out of date very quickly." So the destination is a competitor's
// account-signup wall, carrying an argument against this entire catalogue,
// reached from inside our own product. Three of the 116 are additionally
// broken, landing on "Sorry, something went wrong".
//
// The lesson generalises past FieldLevel: a 200, a correct <title>, and no
// redirect are not evidence that a link leads to a form. Only rendering is.
// These rows survived two earlier passes because they answered every cheap
// question correctly.
//
// Of the 116, 35 were replaced with the school's own form. Ten of those were
// forms the 2026-09-11 state sweeps had already found and silently discarded,
// because a FieldLevel row already occupied that school+gender+sport key — so
// a bad row was actively blocking a good one. When removing rows in bulk,
// re-check earlier sweep output for candidates the removed rows had shadowed.
//
// The remaining 81 had no school-run replacement and were deleted, which costs
// this file 22 schools entirely — Baker, Central Connecticut, Oakland, Ohio
// Northern, Rhode Island College, Wittenberg and sixteen more. Some of those
// programmes genuinely recruit through FieldLevel and have no form of their
// own. They can come back if they ever publish one. Absence beats a link that
// spends a recruit's click on a competitor's signup page.
//
// On Sidearm sites, /form/3 is titled "Prospective Athlete Form" at nearly
// every school, and the title is not evidence of what it covers. The sport
// dropdown is the only thing that is. Creighton's lists Golf, Rowing, Soccer
// and Tennis and nothing else; Butler, Marquette, Seton Hall, Providence and
// Georgetown ship the same form with the dropdown EMPTY — never configured.
// An empty dropdown is not an athletics-wide form, so those are not rows here;
// only the sport-specific questionnaires each school actually runs are.
//
// A related finding worth not rediscovering: high-major men's basketball does
// not take questionnaires. Across the whole Big East, plus UTEP, there is not
// one public men's basketball recruiting form — those programmes recruit
// through AAU circuits and the transfer portal instead. Searching harder will
// not turn one up; third-party recruiting sites claim to host them and do not.
//
// California, swept 2026-09-10, refines that: mid-major D1 DOES run men's
// basketball questionnaires — Cal Poly, Long Beach State, Pepperdine, Saint
// Mary's — as do D2 and D3. It is the power conferences specifically that do
// not. Do not generalise "high-major does not" into "D1 does not".
//
// That sweep also put a number on the alumni trap: of 148 ARMS forms linked
// from California sport pages, 40 were ALUMNI questionnaires sitting on the
// same page as the recruiting one, differing by a single word in a title that
// is not visible in the HTML. Cal Poly and CSUN list both for nearly every
// programme. Resolving each hash through
// questionnaires.armssoftware.com/arms/api/public/questionnaires/<hash>
// (Accept: application/json) returns questionnaireTitle and is the only
// reliable way to tell them apart — the page they are linked from will not.
//
// The California COMMUNITY colleges are a near-total blank, and that is a
// finding rather than an unfinished job. Sixty 3C2A athletics sites were swept
// on 2026-09-10 — sport pages, homepage navigation, and fifteen guessed recruit
// paths each. Exactly one college, Monterey Peninsula, publishes recruiting
// forms, and it publishes ten of them as Google Forms. Nobody else published
// anything findable.
//
// That is the opposite of the NWAC, where the same sweep found forms at eight
// of the Washington and Oregon colleges. California juco programmes appear to
// recruit through high-school coaches and film rather than through a form.
//
// One caveat on the sweep, so nobody trusts it further than it deserves:
// roughly half of those sixty sites render their navigation in JavaScript
// behind CloudFront, which returns 403 to this toolchain. Their sport pages
// were readable; their nav was not. So a fourth pass was run against all sixty
// SITEMAPS, which list pages regardless of how the navigation renders and are
// therefore immune to that blind spot. It surfaced two leads and both were
// dead: Ohlone publishes a page titled "Men's Soccer: Recruiting Questionnaire"
// whose entire content is now a disclaimer, and West Valley's /recruiting/*
// pages return nothing at all. Everything else matching "recruit" was HR
// hiring, international-student admissions, or accreditation PDFs.
//
// Four methods, sixty colleges, one result. Monterey Peninsula is genuinely the
// only California community college publishing usable recruiting forms. Treat
// this as settled rather than re-sweeping it.
//
// A third failure mode, found in Nevada on 2026-09-11 and distinct from both
// the empty dropdown and the alumni form: a questionnaire page that renders
// its title, a Print button, and NOTHING ELSE. Nevada's form 6 is titled
// "RECRUITING QUESTIONNAIRE", returns HTTP 200, and has no fields — the form
// was decommissioned and the page left standing. It was a row in this file,
// so athletes were being sent to a dead page for a Mountain West programme.
//
// Server HTML cannot detect this. Sidearm renders these forms in JavaScript,
// so the raw response looks identical for a working form and an empty one —
// both show only the site search and a coupon field. The page has to be
// rendered. College of Southern Nevada's ARI form fails the same way with a
// plainer message: "This form is no longer available for submissions."
//
// So: a 200 is not a form. Before trusting any questionnaire URL, render it
// and confirm there are fields on the page.
//
// Arizona and Utah, 2026-09-11, add a fourth way for a link to be worthless:
// the whole questionnaire HOST can disappear. Grand Canyon links nine forms at
// questionnaire.frontrush.com and that subdomain is NXDOMAIN — every sport, one
// dead hostname. BYU is a milder version: byu-football-recruiting-form and two
// "recruiting contact information" pages render no form at all, and their
// athlete-manager form answers "Oops, Something Went Wrong". Only BYU's women's
// tennis form is real.
//
// Worth knowing for the next sweep: a school can route every sport through one
// third-party host, so one dead DNS record takes out a whole athletic
// department at once. Check the host resolves before working through its links.
//
// ARI Recruiting (forms.arirecruiting.com) is a WORKING platform with a couple
// of dead tenants — this note said the opposite for two days and was wrong.
// College of Southern Nevada's and Whitman's forms answer "This form is no
// longer available for submissions", but Macalester runs seven live ones and
// Lynchburg nine, at nineteen to thirty fields each. Render an ARI link before
// judging it, the same as any other.
//
// Wyoming was swept on 2026-09-11 and yielded nothing new. The university links
// no questionnaires from its sport pages, and of the juco athletics sites only
// four resolve at all — one of those, sheridangenerals.com, currently serves a
// fundraiser page. Four rows for the whole state is the real number, not a gap.
//
// Arizona was re-swept on 2026-09-21, prompted by a coach who follows Jamario:
// 14 rows became 32. What the sweep turned up, beyond the rows themselves:
//
//   - Grand Canyon is BACK. Its department died with questionnaire.frontrush.com
//     (see below), and it now runs one athletics-wide form at gculopes.com/form/94
//     with a populated sport dropdown — the McNeese pattern, ten rows on one URL.
//     A dead host is worth re-checking after a few months; schools do move.
//   - Northern Arizona lists every sport's form on one page,
//     nauathletics.com/sports/2017/6/6/recruiting-contacts-and-questionnaires.aspx,
//     but the anchors all read "Questionnaire" and the ARMS pages render their
//     titles in JavaScript, so curl sees "Welcome to Teamworks" for all of them.
//     Each hash had to be opened in a browser to learn which sport it is.
//   - Ottawa Arizona sends basketball recruits to a coach's mailbox rather than
//     a form, and its women's volleyball FrontRush link now answers "This
//     questionnaire is no longer available". Its CaptainU soccer/tennis forms
//     and its track questionnaire are live. Four platforms, one school.
//   - Arizona and Arizona State have no public men's basketball form: Arizona's
//     recruit-form page 404s and ASU links none. Normal for high-major hoops.
//   - Arizona's junior colleges could not be checked at all. awcmatadors.com,
//     pimaaztecs.com and the Maricopa district sites answer 403 from CloudFront
//     to curl AND to a real browser, so their forms — if any — stay unknown
//     rather than unlisted-because-absent.
//
// questionnaire.frontrush.com is NXDOMAIN and has now taken out forms in three
// states: Grand Canyon's entire department, Texas Tech men's basketball and
// track, North Texas women's soccer, Texas Southern volleyball. Note the
// hostname carefully — www.frontrush.com is a DIFFERENT, working host, and
// Texas Lutheran softball and Whitman volleyball are live on it. One subdomain
// dead, one alive, same company.
//
// Rice's women's basketball page links a Google Form titled "Rice Women's
// Basketball Alumni Information". Google Forms carry no platform convention to
// warn you, so the only defence is reading the form's own title before trusting
// the page that links it — the discipline the ARMS API enforces for free.
//
// Texas jucos, swept 2026-09-11: thirty-six colleges, one result. Navarro is
// the only one publishing a usable form, and it is the stock Sidearm
// Prospective Athlete Form with the sport dropdown ACTUALLY CONFIGURED —
// Baseball, Football, Men's Basketball, Softball, Women's Soccer, Women's
// Volleyball, plus cheer and eSports. That makes it the first school where
// form 3 earns rows, and it is the reason the dropdown is always worth
// rendering rather than assuming empty. San Jacinto ships the same form with
// nothing in the dropdown and gets none.
//
// Two things about that sweep worth reusing. Guessing juco athletics domains
// does not work — six of thirty-six guesses resolved, and the ones that did
// were not predictable from the mascot. The reliable route is the college's
// own .edu homepage, which links its athletics site whatever it is called.
// And Kilgore's only recruiting-looking link is a Google Form titled "June
// 30th/July 1st Youth Skills Camp" — a camp registration, not a
// questionnaire, in the same family as the Boise State ticket form.
//
// That family now has four members and all four are Google Forms: Rice women's
// basketball ("Alumni Information"), Boise State football (a premium seating
// ticket request), Kilgore (a youth skills camp), and Cameron baseball, whose
// forms.gle short link resolves to "Cameron Baseball Alumni Info" and is closed
// to responses besides. A forms.gle link hides its destination until it is
// followed, and curl cannot follow it — the redirect is done in JavaScript, so
// only a real browser reveals the title. Never accept a Google Form on the
// strength of the page that links it.
//
// Five now, and one counter-example. Mizzou's volleyball page links a Google
// Form called "Mizzou Volleyball - 2026 Season - Youth Game Day Helpers Sign
// up"; their real questionnaire is on ARMS, on the same page. But Bethany
// College's men's basketball form IS a genuine Google Form, correctly titled,
// and it is the only questionnaire that programme publishes. So the rule is not
// "skip Google Forms" — it is "open the form and read its own title", which
// costs one browser load and has now been right five times out of six.
//
// Nebraska, 2026-09-11, is the worst split identity found so far: the same
// university under "University of Nebraska" AND "University of Nebraska-
// Lincoln", and Omaha under "University of Nebraska Omaha" AND "University of
// Nebraska - Omaha". Two Lincoln rows pointed at the SAME ARMS forms already
// listed under the other spelling, so one programme's questionnaire appeared
// twice under two school names while each name got half a directory page.
//
// Check for this after every sweep. The dedupe key is (school, gender, sport),
// so a second spelling of a school defeats it silently — UC Davis, UT Tyler and
// now Nebraska twice. A same-URL-different-school count catches it in one pass.
//
// Two corrections from the Minnesota and Wisconsin sweep, 2026-09-11.
//
// ARI Recruiting is NOT universally dead. The earlier note said to assume it
// was, on three dead examples; Macalester's forms are live and complete, one
// per programme, thirty fields each. Three retired forms were three retired
// forms, not a dead platform. Render it.
//
// A Sidearm page with only three or four inputs can still be a real
// questionnaire: St. Olaf, Concordia Wisconsin, Bethel and UW-Eau Claire all
// EMBED a FrontRush form in an iframe, so the host page shows nothing but its
// own site search while the questionnaire loads inside. Rows here point at the
// school's own page rather than the raw iframe URL, which keeps the school's
// branding and survives them switching provider. Counting inputs on the outer
// page would have discarded all four schools.
//
// A recheck on 2026-09-11 revisited every school this session rejected for
// "no fields on the page" and recovered thirteen rows. St. Edward's tennis,
// Briar Cliff football and men's basketball all embed FrontRush. Coastal Bend
// publishes a genuine per-sport "Information Form" with forty-odd fields — the
// first pass had hit an HTTP 202 with an empty body and read that as no form.
// South Puget Sound's landing page carries no form but links one that does.
//
// Correctly rejected, for the record, so nobody re-checks them again: Alvin
// Community College's recruiting page says "Move along. Nothing to see here";
// West Valley links only an ALUMNI questionnaire; Umpqua, Linn-Benton and
// Grand View's "2026-2027 Recruits" have no form and no link to one; and
// Nevada's form 6 renders a heading and a Print button.
//
// The lesson is that one negative signal is not enough. Inputs on the page,
// iframes, outbound links and the HTTP status each miss a different real case.
//
// Split identities are more common than they look, and the same-URL test only
// catches half of them. On 2026-09-11 a NORMALISED-NAME pass — lowercase, strip
// every non-letter, compare — found nine more pairs the URL test could not see,
// because each spelling carried a different form: Hawai'i under THREE spellings
// (ASCII apostrophe, U+02BB okina, and none), Maryland Baltimore County under
// three (dash, comma, neither), plus Minnesota State Mankato, Montana State
// Billings, UMass Amherst, Illinois Chicago and Indiana University.
//
// Run both checks after any sweep: same full URL under two school names, and
// normalised-name collisions. Neither finds what the other does.
//
// Georgia and Florida, 2026-09-11, brought the Google Form tally to eight
// wrong forms found, and seven of the eight are alumni or events rather than
// recruiting: Rice women's basketball, Boise State football (ticket request),
// Kilgore (youth camp), Cameron baseball, Winona State (booster club), Mizzou
// volleyball (game-day helpers), Florida State volleyball and Florida Tech
// women's soccer. One Google Form in nine has been genuine (Bethany College).
//
// Florida Tech's arrived wrapped in an Outlook safelink around a forms.gle
// short link around the real docs.google URL — three redirects, none of which
// reveal the title. Only a rendered browser does.
//
// The Carolinas, 2026-09-11, took the Google Form count to ten wrong forms
// against two genuine ones. Clemson softball links "2026 Clemson Softball
// Media Credential Requests", closed to responses; North Carolina men's tennis
// links "Carolina Tennis Circle", a membership organisation. But North
// Carolina VOLLEYBALL's Google Form is real and correctly titled, and it sits
// two sport pages away from the tennis one. Same athletic department, one
// genuine and one not — which is why the rule is to open every one.
//
// Two more hosts confirmed dead here: Charlotte's JotForm answers "This form
// is currently unavailable", and Duke's collegewarroom.com football form fails
// exactly as BYU's did. collegewarroom has never returned a working form.
//
// Two Tennessee traps are worth naming because both sat on a SPORT page rather
// than a general one, which is where they are hardest to doubt: Lipscomb's
// baseball page links "Lipscomb Baseball Alumni Info", and their men's AND
// women's basketball pages both link "Lipscomb Basketball Credential Request",
// a press credential form sitting on two recruiting pages. Memphis volleyball's
// Google Form is genuine. Twelve wrong Google Forms now against three real.
//
// And verify the DOMAIN belongs to the school you think it does. vuathletics
// .com is Vincennes University in Indiana, not Virginia Union; bceagles.com is
// Boston College, not Bridgewater. Both would have filed another state's forms
// under a Virginia school, and both were caught only because the domain pass
// prints each site's own title. Always print the title.
//
// Ohio and Kentucky, 2026-09-11, take the Google Form tally to fifteen wrong
// against three genuine. Akron softball and Morehead State baseball both link
// forms titled "... Alumni", and Wright State links a "Wright State Athletics
// Partnership Interest Form" — a SPONSORSHIP enquiry — from three separate
// sport pages: baseball, men's basketball and women's basketball. One wrong
// link reached from three recruiting pages is the pattern to watch for; the
// same URL appearing under several sports usually means it belongs to none.
//
// Michigan, Pennsylvania and Hawai'i, 2026-09-11. Google Forms now stand at
// seventeen wrong against four genuine, and a JotForm joined them: Drexel's
// women's soccer page links "Drexel Women's Soccer Alumni Questionnaire". The
// hosting platform predicts nothing. Central Michigan links "CMU Soccer Free
// Clinic", Shippensburg links "SUSB Alumni Questionnaire", Oakland's link is a
// dead Drive file — while Ferris State's football Google Form is real.
//
// A reminder to the next person who writes a deadness check, because this cost
// time twice: do NOT match on the bare words "unavailable" or "not available".
// JumpForward's client-side validation script contains both, so every live
// JumpForward form reads as dead. Match the exact copy a dead form shows.
//
// Fourteen alumni forms dropped here too. Toledo, Akron, Miami and Bowling
// Green all publish paired recruiting and alumni questionnaires.
// Washington was swept school by school on 2026-09-07, going from 4 schools to
// 12. Three things that sweep taught, worth reusing on the next state:
//
//   - ARMS titles are readable without a browser. The page is an Angular shell,
//     but GET /arms/api/public/questionnaires/<hash> with an Accept and a
//     Content-Type of application/json returns questionnaireTitle and
//     questionnaireEnabled. Without those headers it answers 415. That turns
//     "load 24 pages and wait for JS" into one fast loop.
//   - Schools hide their forms in three different places: an on-site form
//     (/form/N or /sb_output.aspx?form=N), a per-sport link in the sport page's
//     nav, or a single hub page. Sweeping form numbers alone found only Gonzaga
//     here; scraping sport pages found Pacific Lutheran, Whitworth and
//     Washington State. Do both.
//   - Nav anchor text beats the questionnaire's own title. Whitworth's softball
//     form is titled "Athletics Questionaire Basic Info" and its nav label is
//     "Softball". The label is what the school means.
//
// Two Washington schools were checked and deliberately left out. Eastern
// Washington and Western Washington publish no recruiting form on any of those
// three surfaces. Evergreen State is not a search miss either — it has no
// athletics site left to search.
//
// Washington State's volleyball link is the third instance of the bio-form
// trap: it is a "WSU Signee Questionnaire", for athletes who already signed.
// Football and women's basketball are the only two WSU forms here.
//
// One mechanical hazard, learned by breaking it. The last element of this
// array carries no trailing comma, so a script that appends a row after it
// produces two adjacent array literals. That is not a syntax error — JS reads
// it as a computed member access, and the row before it silently disappears
// while the file still parses. Any script that inserts rows must check the
// exported length afterwards, not just that the import succeeded.
//
// Oregon swept 2026-09-07, 3 schools to 11. Same method, and it hardened one
// rule: read the form before trusting its name. Seven Oregon forms carry the
// word "questionnaire" and are for athletes who already signed — Oregon
// State's "Basketball Newcomer Questionnaire" asks your contemplated
// profession and your favourite athlete, its "Softball Questionnaire" says
// outright that the Sports Information Office will use it for publicity, and
// Pacific University's and Linfield's only forms are publicity forms too.
// Pacific and Linfield are therefore absent on purpose: neither publishes a
// recruiting form at all.
//
// Corban is the model everyone else should copy — it labels its two forms
// "Prospective Athlete Form (Unsigned Recruits ONLY)" and "Player Information
// (Signed Recruits ONLY)", which removes the guesswork entirely.
//
// Western Oregon's men's basketball form is missing here because their own
// nav link to it 404s. Their other eight work. Willamette blocks automated
// requests at the CDN (its own error page, not a bot wall we should evade),
// so it was never checked rather than checked and found empty. Warner Pacific
// has no athletics site left and Multnomah is now part of Jessup.
//
// Both sweeps covered four-year schools only. Neither state's NWAC junior
// colleges were touched, and those are where a lot of realistic landing spots
// live — worth its own pass.
//
// That pass ran the same day. NWAC has about 34 members and six are here, the
// six whose own forms name the gender: Clark, Grays Harbor, Highline,
// Columbia Basin, Everett and Lane. The rest are unfinished, not absent, and
// the reason is worth writing down.
//
// A junior-college "Prospective Athlete Form" is usually athletics-wide with a
// free-text sport box, so nothing on the page says whether the school fields
// men's soccer, women's soccer or both. Guessing would put a boy in front of a
// women's programme. NWAC's own team listings answer it, and the URL shape is
//
//     https://nwacsports.org/sports/<code>/<season>/teams
//
// with these codes — the ones worth writing down because four of them are not
// what you would guess: bsb baseball, sball softball (not sb), wvball
// volleyball (not vb), mbkb and wbkb basketball, msoc and wsoc soccer, track,
// xc, mgolf and wgolf. Each sport also runs on its own season string: the
// autumn sports were on 2026-27 and the spring ones on 2025-26 when this was
// written, so a listing that 404s usually wants the other year, not a
// different code.
//
// Verified against three schools whose own forms already told us the answer:
// Columbia Basin matched all seven of its sports, Grays Harbor matched its
// four exactly, and Highline correctly came back with no baseball. Yakima
// Valley, Lower Columbia and Southwestern Oregon went in on the strength of
// that. NWAC throttles — sustained parallel requests start returning 202
// rather than 200, and the fix is to wait twenty seconds and retry, not to
// conclude the page is missing.
//
// Its track code is ungendered, so track and field cannot be split into men's
// and women's rows this way. Any NWAC track row needs the school's own form to
// say.
//
// Sixteen NWAC schools are now here. Where the school's own form lists its
// sports, that list wins over NWAC's — Skagit Valley fields softball and
// volleyball but its form offers neither, so it carries three rows, not five.
// The form is what the school will actually accept.
//
// Nine members are still out, each for a stated reason rather than for not
// being looked at:
//
//   - Umpqua, Linn-Benton, South Puget Sound, Big Bend: recruit pages render
//     entirely in JavaScript. Their CDN also refuses our headless browser with
//     a 403 while accepting a desktop user-agent from a plain fetch, so the
//     one tool that could run their scripts is the one they block. Nothing was
//     readable, so nothing was recorded.
//   - Whatcom, Treasure Valley: 403 to everything tried.
//   - Spokane: athletics.spokane.edu is one site for two colleges, Spokane and
//     Spokane Falls. A single school name on that row would be a guess about
//     which programme a recruit reaches.
//   - Bellevue, Green River, Centralia, Peninsula, Shoreline, Clackamas,
//     Columbia Gorge, Klamath, Mt. Hood, Rogue, Chemeketa, Wenatchee Valley,
//     Blue Mountain: no recruiting form found on the surfaces checked.
//     Wenatchee publishes printable PDFs only and Chemeketa a bare Google
//     Form; both were left out as unverifiable rather than wrong.
//
// Big Bend, Lane and Willamette share a smaller obstacle: their CDN answers a
// plain browser with 403 and only a desktop user-agent gets through. Lane is
// here because that request confirmed a real form behind it (GPA, graduation
// year, a Hudl field). Big Bend's pages render entirely in JavaScript and
// returned nothing to read, so it is left out rather than guessed at.

// The Northeast sweep (2026-09-11) turned up three things worth keeping.
//
// First, the alumni trap is not a stray. Boston College publishes 23 alumni
// questionnaires and nothing else on ARMS; Quinnipiac, Syracuse, Army and
// Bates do the same. Across eight states, 62 of the 452 live ARMS forms found
// were alumni or letterwinner forms. They are titled identically to recruiting
// forms except for one word, they are enabled, and they resolve cleanly
// through the public API — nothing but the title distinguishes them. Read it.
//
// Second, several schools keep every questionnaire on one index page and link
// nothing from the sport pages themselves: Bentley, Brown, Harvard, Manhattan,
// Merrimack, Rhode Island, SNHU and UNH between them hide 172 forms that way.
// A crawl that only reads /sports/<slug> pages finds none of them. Three rows
// already in this file (SNHU, UNH and Rhode Island basketball, all "Both")
// pointed at one of those index pages rather than a form; they have been
// replaced by the per-sport forms the index was listing.
//
// Third, spry.so is not always a recruit-facing link. Niagara's women's
// volleyball page links app.spry.so/paperwork/niagara-university/womensvolleyball,
// which renders "Log in as a school administrator or as a coaching staff" —
// a recruit lands on a staff login. That link is deliberately not here. This
// is the FieldLevel problem in a different suit: a platform can be alive, the
// link can be the school's own, and the destination can still be useless to
// the person clicking it. Render the page before trusting the URL.
//
// Four Northeast schools run one athletics-wide form instead of one per sport
// (Norwich, Niagara, Saint Peter's, Syracuse). As with McNeese, the rows come
// from what the form's own sport control offers, not from what the athletics
// department sponsors. Niagara's dropdown lists seven programmes and no
// basketball; Syracuse's checkbox list has no basketball either. Those are not
// omissions to correct.

// The Mid-Atlantic and Deep South sweep (2026-09-11) produced the single most
// useful shortcut in this file and the trap that comes with it.
//
// The shortcut: on a Sidearm site, /sb_output.aspx?form=3 is very often the
// athletics-wide "Prospective Athlete Form", whether or not anything links to
// it. Probing form=1..7 across 64 domains that a sport-page crawl had given up
// on found 64 real questionnaires, including every one at Grambling, Southern,
// Mississippi Valley State, Lyon, McDaniel and Central Arkansas. Try the
// number before concluding a school has no form.
//
// The trap that comes with it: those pages carry TWO sport dropdowns and only
// one of them belongs to the form. The other is the scoreboard widget in the
// page furniture, and it lists every sport the department sponsors, which is
// exactly what a form dropdown looks like if you only read the options. Tell
// them apart by the select's own id: the form's is field-32 and sits inside
// the sidearm-form markup; the decoy is c-scoreboard__filter-select or
// upcomingEventSportSelect and is labelled "Filter games by sport". Reading
// options alone would have put wrong rows here for Jacksonville State,
// Nicholls, Shepherd, Charleston, Towson, Johns Hopkins, Frostburg, Catholic,
// Arkansas State, Stevenson, LA Tech, Samford and West Virginia — thirteen
// schools, and the lists look completely plausible.
//
// Where the form's own dropdown and the athletics site disagree, the site
// wins: Grambling's form offers Men's Tennis and Central Arkansas's offers
// Tennis, but neither department has that programme any more. A form that
// accepts a recruit for a team that does not exist is not a lead.
//
// Two more single-word traps, both of which pass every structural check:
//
//   - North Alabama links one ARMS form from every sport page. It is the FLAG
//     FOOTBALL questionnaire. Mount St. Mary's does the same with Women's Flag
//     Football. Flag football, beach volleyball and sand volleyball are now
//     excluded by name for this reason.
//   - Arkansas at Monticello's sb_output form=4 is titled "Sports Information
//     Athlete Questionnaire" and asks for "Name You Want On Website" and
//     "Parents' Names (as you would like them to appear)". It is the UTEP bio
//     form again, for athletes who already signed. Left out.
//
// Wrong-domain checks earned their keep here more than anywhere so far. Five
// guessed athletics domains were somebody else entirely: gobisons.com and
// wildcatathletics.com are parked domains for sale, stevensonathletics.com is
// Adlai Stevenson High School, oakwoodathletics.com is a K-12 district, and
// ualrtrojans.com resolves to an unrelated site called "Ultra Jon". Print each
// site's own title before trusting the domain.
//
// Grambling's ten acsathletics.com questionnaires and Troy's four could not be
// reached from this machine — the same host that has blocked Texas Tech, Iowa
// and Stanford checks. They are unverified, not absent. Grambling is here
// through its Sidearm form instead.

// The Dakotas, Montana and Alaska closed the sweep (2026-09-11), and two
// patterns from earlier states hardened into rules here.
//
// app.spry.so/paperwork/<school>/<team> is a STAFF LOGIN, not a recruit form.
// Sioux Falls links thirteen of them, one per programme, and every one renders
// "Log in as a school administrator or as a coaching staff". Niagara, Troy and
// Lyon link four more. No spry.so paperwork link belongs in this file; the
// school looks well covered and a recruit gets a login box.
//
// The opposite lesson, from the same batch: Google Forms are not automatically
// a trap. Rocky Mountain College runs its entire recruiting operation on them
// — eight per-sport prospect forms, all real, all current. The tally across
// the whole national sweep is now 17 wrong Google/JotForms against 12 genuine
// ones. Read the form's title; do not judge it by the platform.
//
// The scoreboard-filter decoy from the Deep South batch caught four more here
// (NDSU, MSU Billings, Sioux Falls, Valley City State). Only Dickinson State,
// Montana Tech and Montana Western have a real sport control on their
// Prospective Athlete Form. Check the select id every time.
//
// Wrong-domain checks again: gonorthern.com is a parked domain for sale,
// rockyathletics.com is Rocky Mountain High School, goargos.com is the
// University of West Florida, yellowjacketsports.com is a content farm selling
// PDF guides, and msumavericks.com is Minnesota State Mankato rather than
// Minot State. Five more in one small batch.

// Link-rot check, 2026-09-11: all 1,132 ARMS hashes re-resolved through the
// public API and all 124 JumpForward slots re-fetched. Five rows were dead and
// have been removed — Arizona State football (ARMS hash now 404s), and four
// JumpForward slots whose whole institution id has been decommissioned: Oregon
// football (iid=510), UConn men's tennis (iid=331), USF men's and women's
// tennis (iid=454, every sportid on it now answers "The URL entered appears to
// be invalid").
//
// Two things that check taught, both worth repeating rather than rediscovering:
//
//   - 5 dead out of 1,256 is a ~0.4% annual rot rate, so this is a once-a-season
//     job, not a constant worry. ARMS is the durable platform (1 dead in 1,132);
//     JumpForward is where the rot is (4 in 124, all of it whole accounts being
//     switched off rather than individual forms).
//   - UConn and USF still link those dead JumpForward URLs from their own sport
//     pages today. The rot is theirs, not ours — which means "the school still
//     publishes it" is not evidence a link works, and there is often no
//     replacement to move to. All five schools were checked for one; none had
//     a public questionnaire for that sport any more.

// Front Rush's PlayerSubmit.aspx is a genuinely SPORT-AGNOSTIC form, and 22
// schools here reach football through one. Established 2026-10-28 by rendering
// all 22 and enumerating every <select> on each: between 4 and 18 dropdowns
// apiece, 76 to 223 fields, and not one sport, team, programme or position
// control among them. So unlike the Sidearm /form/3 case above there is no
// dropdown to read a gender off, and unlike an ARMS hash there is no title to
// resolve. The form asks who you are and where you play; the coach it reaches
// is decided by which school's page you clicked from.
//
// That is the weakest evidence any row in this file rests on, so what it does
// rest on is spelled out: each URL was found on that school's own athletics
// host (Guilford's on guilfordquakers.com labelled "Football", Winona State's
// on winonastatewarriors.com labelled "Recruit Questionnaire"), each renders a
// live multi-section questionnaire, and each school sponsors men's football in
// the 2024 federal participation data. Three independent facts, none of them a
// form that says "football" on it. Vanderbilt's College War Room form is the
// same situation on a different host.
//
// Two traps this batch sprang, both worth keeping:
//
//   - College War Room ships its error modal in the DOM of a HEALTHY page.
//     Vanderbilt's form was first marked dead because the rendered text
//     contains "Oops, Something went wrong. Please try again." — the same
//     string this file already records as BYU's real failure. It is a hidden
//     template. The page is a full athlete-and-family questionnaire. Scanning
//     rendered text for failure phrases produces false DEADs as readily as
//     200s produce false OKs; look at the form, not for the error.
//   - Ithaca's football row pointed at ithacaedu.formstack.com/forms/
//     ithacafootballcampsummer2026 — a $65 prospect camp registration, with
//     dates, a safety plan and a waiver. It passed as a questionnaire because
//     the path says "football" and the host is the college's. It is the UTEP
//     bio-form mistake wearing different clothes and worse, because it asks a
//     recruit for money. Replaced with Ithaca's Front Rush questionnaire.
//     A URL containing "camp" is a camp, whatever else the path says.

// Two schools can share a NAME, and that is how the worst rows in this file
// got here. On 2026-10-28 the catalogue had one ARMS hash filed under both
// Benedictine University (Illinois, D3) and Benedictine College (Kansas,
// NAIA), and one Google Form filed under both Carroll University (Wisconsin,
// D3) and Carroll College (Montana, NAIA). Rendering each named its real
// owner — "Benedictine College Football Recruiting Questionnaire", "Carroll
// College Football Recruit Questionnaire" — so in both cases the Illinois and
// Wisconsin schools were sent to another state's form.
//
// The cause was the join that gives a school its athletics domain: a loose
// name match paired "Benedictine University" with ravenathletics.com and
// "Carroll University" with carrollathletics.com, which belong to the College
// in each pair. The correct domains, benueagles.com and gopios.com, were
// sitting in staff-directory.js the whole time under the parenthesised names
// the directory uses for exactly this reason.
//
// The detector that catches this is cheap and now worth running after any
// bulk add: ONE URL UNDER TWO SCHOOL NAMES. Three cases existed, and the
// third was a plain duplicate — the same Sewanee form filed under both
// "Sewanee: The University of the South" and "University of the South",
// which put one school on the Tennessee index page twice. Deduping on
// school+gender+sport does not see any of these. Dedupe on the URL.
//
// Comparing a form's TITLE against the school it is filed under sounds like
// the better test and is not: of 149 football forms, 31 share no word with
// the school name because their title is a position list or "Questionnaire -
// ARI", and the five that appear to name a different school are all "Long
// Snapper" matching "Long Island". The title test is noise; the URL test
// found all three.
//
// Re-crawling the six genuinely different schools whose domain had been
// borrowed recovered three real forms — Carroll University's own
// apply.carrollu.edu form (a general athletics form whose sport dropdown does
// list Football), Pacific University's ARMS football questionnaire, and
// Southwestern University's ARI football form. Two are still open: the
// University of St Thomas (Minnesota) links nothing from its football page and
// /recruits is a 404, and Simpson University's (California) "Recruit Me" is an
// admissions enquiry form with no sport field, which is not a questionnaire.
// Georgetown College (Kentucky) has no athletics domain in the staff directory
// and was never reached. None of those three is recorded as an absence,
// because one football page is not enough to claim one.
//
// RETRY EVERY RENDER, including in a real browser. Pacific's ARMS page and
// Southwestern's ARI form both read as empty twice and then rendered fully
// after a five-second wait. The seven dead ARMS links recorded on 2026-10-28
// were re-checked the same way and all seven stayed empty, so those verdicts
// stand — but they only stand because the retry was run.

// CANADA, added 2026-11-04 after a user wrote in asking for U SPORTS.
//
// Eight football questionnaires at Canadian universities, and the reason they
// were cheap to add is that U SPORTS runs on the SAME platforms as the US
// schools in this file — Sidearm's sb_output.aspx and Front Rush. Same URL
// shapes, same traps, so every rule above applies unchanged. Western,
// McMaster, Waterloo, Windsor, York and Manitoba are Sidearm forms whose sport
// dropdown lists Football; Saskatchewan's is titled "Huskie Football Recruit
// Questionnaire" outright; Calgary's is a sport-agnostic Front Rush form
// reached from a link labelled "Recruiting - Football".
//
// TORONTO AND UBC ARE NOT HERE AND THAT IS NOT AN OVERSIGHT. Both field
// football teams — /sports/football is live at each — and both publish a
// working Prospective Athlete Form. Toronto's dropdown lists 41 sports and UBC's
// 21, and neither includes Football. That is the Creighton pattern from the
// Sidearm note above: the form is real, the title is generic, and the dropdown
// is the only thing that tells you what it actually covers. Sending a football
// recruit to a form that cannot accept them is worse than sending them nowhere.
//
// Provinces, not states. PROVINCE_NAMES in questionnaire-directory.js is kept
// separate from STATE_NAMES, because STATE_NAMES feeds the quiz, the setup
// wizard's home-state picker and the coaches directory, none of which have
// Canadian data. No province code collides with any of the 51 US codes, so the
// state column took these rows without a migration.
//
// SECOND PASS, 2026-11-04, same day: the remaining nineteen were worked and
// produced ZERO new rows. That is a finding, not a failure to finish, and the
// detail matters so nobody repeats it:
//
//   * Guelph, Ottawa, Regina, Bishop's and Montreal publish no recruiting
//     link at all that a crawl of their football page, their recruit paths and
//     one level deeper can find.
//   * Queen's "Recruitment Form" leads to a page whose only actual form is
//     queensu.wufoo.com/forms/queenas-athletics-recreation-gives-back — a
//     DONATION form. Laurier's "Recruiting forms" page and Laval's
//     /sports/football/recrutement/ are both informational, 5 and 6 fields of
//     page chrome with nothing to submit.
//   * McGill is the interesting one and is now in no-public-form.js. It links
//     a questionnaire for thirteen sports including football, and every one
//     points at questionnaire.frontrush.com, which is NXDOMAIN on both
//     1.1.1.1 and 8.8.8.8. That is the Grand Canyon failure again, and twice
//     is a pattern: a school routes its whole department through one
//     third-party host and one dead DNS record takes out every sport.
//   * Carleton, Alberta, Sherbrooke, Acadia, Saint Mary's, St Francis Xavier
//     and Mount Allison are all on *.prestosports.com, a platform none of the
//     US schools here use. Every one of those subdomains answers with a
//     Cloudflare interstitial rather than the site, so the domains are
//     UNVERIFIED — the title came back "Just a moment...", which is
//     Cloudflare's page and not the school's. They were left alone rather than
//     worked around, the same decision taken against the ARMS API and against
//     usports.ca, oua.ca and canadawest.org, which all answer 403 to curl AND
//     to a real browser.
//
// So eight is the honest number for now, not a waypoint. Finishing the other
// nineteen needs a way to read PrestoSports and the conference sites that is
// not circumventing their bot checks — most likely asking the Canadian user
// who requested this feature, who will know the right addresses.

// GRANT'S LIST, 2026-11-04. The user who asked for Canada sent twenty-five
// schools he had already contacted coaches at. Eleven of them do not play
// football — Trent, Simon Fraser (dropped the programme in 2023), Fraser
// Valley, Thompson Rivers, Vancouver Island, Lakehead, Memorial, King's,
// Trinity Western, Nipissing and Douglas — so his sport is almost certainly
// something else and the football-first plan was aimed at the wrong target.
// Worth remembering when a feature request arrives without a sport attached:
// ask, rather than assume it matches whatever you were already working on.
//
// Working his list produced five rows and a lot of near-misses, and the
// near-misses are the useful part:
//
//   * Simon Fraser publishes PER-SPORT Sidearm forms at different form=
//     numbers rather than one general one — women's basketball on form=11,
//     women's volleyball on 5, men's wrestling on 7. Probing form=1..12 is
//     how you find those; the recruiting page links none of them.
//   * Thompson Rivers has nine live Sidearm forms and not one is for
//     recruiting: five are COVID-19 screening assessments left over from 2020,
//     one is a Hall of Fame nomination and one is a Sports Information bio
//     form, which is the UTEP trap documented above.
//   * Fraser Valley, Thompson Rivers and Trinity Western all ship
//     sb_output.aspx?form=3 titled "Prospective Athlete Form" with 51 or 52
//     fields and an EMPTY sport dropdown — never configured. That is the Big
//     East pattern from the Sidearm note above, now confirmed in Canada too.
//   * Trinity Western's form=4 has a perfectly good sport dropdown listing
//     seventeen teams, and it is the HALL OF FAME nomination form. A sport
//     control is evidence of nothing on its own; read the title as well.
//   * Queen's form=5 is a real Prospective Student-Athlete Questionnaire whose
//     dropdown lists only CLUB sports — baseball, fastpitch, curling, lacrosse
//     and so on. Queen's varsity teams are not on it, the same way Toronto's
//     and UBC's forms omit football.

// ALL SPORTS FOR CANADA, 2026-11-04. Swept every verified Canadian athletics
// domain across sb_output.aspx?form=1..12 and read the sport dropdown on each,
// which took the Canadian rows from 13 to 113.
//
// The sweep exists because of what Simon Fraser taught: Sidearm schools park
// forms at numbered slots that nothing on the site links to. SFU hides three
// per-sport questionnaires that way. Guelph hides five — men's and women's
// basketball, baseball, field hockey and golf — and Regina hides three, and
// Windsor a soccer-only one. None are reachable from a recruiting page. If a
// Sidearm school looks like it has no form, probe the numbers before believing
// it.
//
// A SPORT DROPDOWN IS NOT EVIDENCE OF A RECRUITING FORM. This is the rule the
// sweep nearly broke, because the slots are full of other things that also ask
// which sport you mean:
//
//   * Manitoba's form=3 is titled "Example - Prospective Athlete Form". An
//     example. It has twelve sports in it.
//   * York's form=6 is "Copy of Prospective Athlete Form - DO NOT DELETE".
//   * Calgary's form=2 is a Coach Evaluation survey — 154 fields, fourteen
//     sports, and aimed at athletes grading their own coaches.
//   * Trinity Western's form=4 is a Hall of Fame nomination with seventeen.
//   * Manitoba also offers "Bisons Against Bullying" and a group ticket order,
//     Waterloo a community outreach visit request and the World's Largest
//     Swimming Lesson, York a mascot request, Western a facility maintenance
//     work request. All with sport controls.
//
// Toronto's form=9, "Student-Athlete Profile", has the biggest dropdown of the
// lot at 34 sports and is the UTEP bio form for athletes already on a roster.
// Its form=3 is the real one. Read the title every time.
//
// Where a school has BOTH a general form and a sport-specific one, the
// specific one wins: Regina women's volleyball goes to form=5 rather than
// form=3, Windsor soccer to form=8.
//
//
// One more thing the dropdowns do: some list a sport unqualified AND list a
// gendered version of it, so McMaster offers "Tennis" and "Women's Tennis",
// York offers "Track & Field" alongside both gendered entries. Expanding those
// literally puts the same URL on a school's page twice, once as "Men's &
// women's" and again as "Women's", which reads as a bug. The unqualified row
// is kept because it is true of the form — it accepts either — and the
// gendered duplicates are dropped. Six rows went this way.
//
// HOCKEY, added 2026-11-04 on request, and it is Canada-only for now. Every
// row comes from the same sweep as the sports above: nine schools list Men's
// or Women's Hockey in their dropdown, and Regina runs a separate Women's
// Hockey form at form=7 which wins over its general one.
//
// Two things to know rather than rediscover. McMaster has no hockey row and
// that is correct — its dropdown lists Field Hockey, which is a different
// sport, and the match here excludes it explicitly. And no US school in this
// file has a hockey row yet, because the US passes never looked for one, so
// /questionnaires/hockey is currently a Canadian page. Boston University,
// Michigan, Minnesota and North Dakota recruit hockey as seriously as anyone
// recruits anything; their absence is an unfinished pass, not a finding.
//
// GUELPH'S FORMS RUN TO AT LEAST 31, which is why the first sweep missed the
// one that mattered. A user asked for Canada for his daughter, whose sport is
// volleyball, and the 1..12 sweep found Guelph's basketball and baseball forms
// and concluded that was all they had. Their women's volleyball form is at
// form=26. Men's volleyball is 25, wrestling 27, figure skating 28, cross
// country 31, and hockey, lacrosse, rugby, soccer, swimming, rowing and nordic
// skiing fill most of 13 to 24. Nothing on the site links to any of them.
//
// So Guelph runs roughly twenty separate per-sport questionnaires on numbered
// slots and publishes a path to none. Sweeping 1..12 is not enough at a school
// built this way; sweep until the slots stop answering. The cost of stopping
// early was telling a parent his daughter's sport was not covered at a school
// that has a form for it.
//
// Queen's form=21 is a men's hockey questionnaire, found the same way. Its
// form=19 is an "Athlete Biography Form - Football", which is the UTEP bio
// trap and is not here.
//
// PRESTOSPORTS, and a correction to what this file said yesterday. Several
// Canadian schools run on *.prestosports.com rather than Sidearm, and those
// domains were written off here as "behind Cloudflare, unverified". That was
// wrong in an instructive way: curl got a Cloudflare interstitial titled "Just
// a moment..." for every candidate subdomain, and the interstitial is served
// for MISSING hosts as well as real ones. So the challenge was masking 404s,
// and the guesses that "resolved" had mostly not resolved at all. A bot check
// in front of a 404 looks exactly like a bot check in front of a site.
//
// Loading them in a real browser settles it in seconds, because a real browser
// passes the challenge the way any visitor does. Of seven guessed subdomains
// only two are real: carletonravens.prestosports.com is Carleton and
// goxgo.prestosports.com is St Francis Xavier. Trent, Acadia and Saint Mary's
// were 404s wearing a Cloudflare page.
//
// StFX's form carries thirteen sports and no volleyball, which is a fact about
// StFX rather than a gap here. Carleton's recruiting pages carry no form at
// all, and PrestoSports gives each school its own paths, so StFX's
// /student_athlete/recruitment_form is not a pattern to guess with elsewhere —
// it 404s on Carleton.
// WHAT IS LEFT OUT, and it is not an oversight. Twenty-eight dropdown entries
// name sports this catalogue does not carry — hockey above all, then rugby,
// swimming, cross country, field hockey, golf, curling, rowing, lacrosse and
// badminton. Canadian programmes recruit heavily in all of them and hockey in
// particular is a strange thing to omit from Canada. Adding them is a product
// decision about how many sports the directory covers, not a data one, so they
// wait for that decision rather than being smuggled in with a data pass.

export const QUESTIONNAIRES = [
  ["Academy of Art University","CA","D2","Men","Baseball","https://college.jumpforward.com/questionnaire.aspx?iid=1748&sportid=16"],
  ["Alcorn State University","MS","D1","Men","Baseball","https://alcornsports.com/sb_output.aspx?form=3"],
  ["Arkansas Tech University","AR","D2","Men","Baseball","https://arkansastechsports.com/sb_output.aspx?form=3"],
  ["Ashland University","OH","D2","Men","Baseball","https://questionnaires.armssoftware.com/67246832af7e"],
  ["Auburn University","AL","D1","Men","Baseball","https://questionnaires.armssoftware.com/249db0381728"],
  ["Ball State University","IN","D1","Men","Baseball","https://questionnaires.armssoftware.com/ff7f8c2e511d"],
  ["Bates College","ME","D3","Men","Baseball","https://questionnaires.armssoftware.com/e73913435a96"],
  ["Baylor University","TX","D1","Men","Baseball","https://questionnaires.armssoftware.com/aa72ebcc5cb6"],
  ["Bemidji State University","MN","D2","Men","Baseball","https://questionnaires.armssoftware.com/17db8703544f"],
  ["Bentley University","MA","D2","Men","Baseball","https://questionnaires.armssoftware.com/423d77072241"],
  ["Bethel University","MN","D3","Men","Baseball","https://athletics.bethel.edu/sports/2023/9/14/recruits.aspx?path=baseball"],
  ["Boise State University","ID","D1","Men","Baseball","https://questionnaires.armssoftware.com/a751bd1a63a5"],
  ["Boston College","MA","D1","Men","Baseball","https://questionnaires.armssoftware.com/6c14d9714e64"],
  ["Bowling Green State University","OH","D1","Men","Baseball","https://questionnaires.armssoftware.com/bcb890208175"],
  ["Brown University","RI","D1","Men","Baseball","https://questionnaires.armssoftware.com/2d761e9c632d"],
  ["Bushnell University","OR","NAIA","Men","Baseball","https://bushnellbeacons.com/sb_output.aspx?form=38"],
  ["California Polytechnic State University","CA","D1","Men","Baseball","https://questionnaires.armssoftware.com/2bbfb412a984"],
  ["California State University, Bakersfield","CA","D1","Men","Baseball","https://questionnaires.armssoftware.com/2ce30fe34df5"],
  ["California State University, Northridge","CA","D1","Men","Baseball","https://questionnaires.armssoftware.com/4eaeb5c73315"],
  ["Carleton College","MN","D3","Men","Baseball","https://questionnaires.armssoftware.com/2aa36bf19a5e"],
  ["Central Washington University","WA","D2","Men","Baseball","https://wildcatsports.com/sb_output.aspx?form=3"],
  ["Clark College","WA","JUCO","Men","Baseball","https://clarkpenguins.com/sb_output.aspx?form=3"],
  ["Clemson University","SC","D1","Men","Baseball","https://questionnaires.armssoftware.com/02d2cc79da2c"],
  ["Coastal Bend College","TX","JUCO","Men","Baseball","https://www.cbcathletics.com/sports/bsb/recruit"],
  ["Columbia University","NY","D1","Men","Baseball","https://questionnaires.armssoftware.com/1c777b678ee2"],
  ["Concordia University Irvine","CA","D2","Men","Baseball","https://questionnaires.armssoftware.com/bfea8fd7e432"],
  ["Coppin State University","MD","D1","Men","Baseball","https://coppinstatesports.com/sb_output.aspx?form=3"],
  ["Corban University","OR","NAIA","Men","Baseball","https://corbanwarriors.com/sb_output.aspx?form=3&tab=prospectivestudent-athletequestionnaire"],
  ["Creighton University","NE","D1","Men","Baseball","https://questionnaires.armssoftware.com/5701c948dab5"],
  ["Dartmouth College","NH","D1","Men","Baseball","https://questionnaires.armssoftware.com/d2040f72c840"],
  ["Davidson College","NC","D1","Men","Baseball","https://questionnaires.armssoftware.com/c9265ba08601"],
  ["Delaware State University","DE","D1","Men","Baseball","https://dsuhornets.com/sb_output.aspx?form=6"],
  ["Delta State University","MS","D2","Men","Baseball","https://gostatesmen.com/sb_output.aspx?form=3"],
  ["Dickinson State University","ND","NAIA","Men","Baseball","https://dsubluehawks.com/sb_output.aspx?form=3"],
  ["Duke University","NC","D1","Men","Baseball","https://questionnaires.armssoftware.com/cbbc86f9e17d"],
  ["East Carolina University","NC","D1","Men","Baseball","https://questionnaires.armssoftware.com/1c0400d4bccb"],
  ["Eastern Michigan University","MI","D1","Men","Baseball","https://questionnaires.armssoftware.com/bb8389b142dd"],
  ["Eastern Oregon University","OR","NAIA","Men","Baseball","https://eousports.com/sb_output.aspx?form=3"],
  ["Edmonds College","WA","JUCO","Men","Baseball","https://www.edmonds.edu/campus-life/triton-athletics/prosp-athlete-form.html"],
  ["Emory University","GA","D3","Men","Baseball","https://questionnaires.armssoftware.com/1bf24edf5a62"],
  ["Everett Community College","WA","JUCO","Men","Baseball","https://athletics.everettcc.edu/Recruits/Recruiting_Form_-_Baseball"],
  ["Fairmont State University","WV","D2","Men","Baseball","https://fightingfalcons.com/sb_output.aspx?form=14"],
  ["Florida Atlantic University","FL","D1","Men","Baseball","https://questionnaires.armssoftware.com/4dcc55bdd441"],
  ["Franklin & Marshall College","PA","D3","Men","Baseball","https://questionnaires.armssoftware.com/5adb85ec2007"],
  ["Fresno State University","CA","D1","Men","Baseball","https://questionnaires.armssoftware.com/37d495904c99"],
  ["Gardner-Webb University","NC","D1","Men","Baseball","https://questionnaires.armssoftware.com/9e3e9fbd1b30"],
  ["GateWay Community College","AZ","JUCO","Men","Baseball","https://questionnaires.armssoftware.com/0c15b5258d08"],
  ["George Fox University","OR","D3","Men","Baseball","https://athletics.georgefox.edu/sb_output.aspx?form=3"],
  ["George Washington University","DC","D1","Men","Baseball","https://questionnaires.armssoftware.com/11170923071c"],
  ["Georgetown University","DC","D1","Men","Baseball","https://questionnaires.armssoftware.com/f3b59e9c95cc"],
  ["Gonzaga University","WA","D1","Men","Baseball","https://gozags.com/sb_output.aspx?form=3"],
  ["Grambling State University","LA","D1","Men","Baseball","https://gsutigers.com/sb_output.aspx?form=3"],
  ["Grand Canyon University","AZ","D1","Men","Baseball","https://gculopes.com/form/94"],
  ["Grays Harbor College","WA","JUCO","Men","Baseball","https://ghcathletics.com/sb_output.aspx?form=3"],
  ["Harvard University","MA","D1","Men","Baseball","https://questionnaires.armssoftware.com/d9def3270faf"],
  ["Iona University","NY","D1","Men","Baseball","https://questionnaires.armssoftware.com/57a41f7689c5"],
  ["Ithaca College","NY","D3","Men","Baseball","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjIwOTQ=-RDSqdfRFCEc=&ptype=recruit"],
  ["Jacksonville State University","AL","D1","Men","Baseball","https://questionnaires.armssoftware.com/46776c767431"],
  ["Kent State University","OH","D1","Men","Baseball","https://college.jumpforward.com/questionnaire.aspx?iid=339&sportid=16"],
  ["Kutztown University","PA","D2","Men","Baseball","https://questionnaires.armssoftware.com/bb7c15b54b87"],
  ["Lane Community College","OR","JUCO","Men","Baseball","https://www.lanetitans.com/sports/bsb/2018-19/questionnaire"],
  ["Lewis & Clark College","OR","D3","Men","Baseball","https://apply.lclark.edu/register/recruit"],
  ["Long Beach State University","CA","D1","Men","Baseball","https://questionnaires.armssoftware.com/275b1cfd1f07"],
  ["Lower Columbia College","WA","JUCO","Men","Baseball","https://lccreddevils.com/sb_output.aspx?form=3"],
  ["Lyon College","AR","NAIA","Men","Baseball","https://lyonscots.com/sb_output.aspx?form=3"],
  ["Macalester College","MN","D3","Men","Baseball","https://forms.arirecruiting.com/forms/macalestercollege_m.baseball/form"],
  ["Manhattan University","NY","D1","Men","Baseball","https://questionnaires.armssoftware.com/f28bf324c028"],
  ["McDaniel College","MD","D3","Men","Baseball","https://mcdanielathletics.com/sb_output.aspx?form=3"],
  ["McNeese State University","LA","D1","Men","Baseball","https://mcneesesports.com/documents/2016/8/18/Baseball_Questionnaire.pdf"],
  ["Mercyhurst University","PA","D1","Men","Baseball","https://questionnaires.armssoftware.com/408de3495b08"],
  ["Merrimack College","MA","D1","Men","Baseball","https://questionnaires.armssoftware.com/46ba9400dfa3"],
  ["Miami University","OH","D1","Men","Baseball","https://questionnaires.armssoftware.com/43e111d5cebf"],
  ["Michigan State University","MI","D1","Men","Baseball","https://questionnaires.armssoftware.com/a167f22557e3"],
  ["Millersville University","PA","D2","Men","Baseball","https://questionnaires.armssoftware.com/2177cbab768d"],
  ["Mississippi Valley State University","MS","D1","Men","Baseball","https://mvsusports.com/sb_output.aspx?form=3"],
  ["Missouri State University","MO","D1","Men","Baseball","https://questionnaires.armssoftware.com/ac773b3781bd"],
  ["Monterey Peninsula College","CA","JUCO","Men","Baseball","https://docs.google.com/forms/d/e/1FAIpQLSdqp7elE81KsiwR5e7hd-HC38enn6rSixOq5gS72YwVdD8Z5A/viewform"],
  ["Mount St. Mary's University","MD","D1","Men","Baseball","https://questionnaires.armssoftware.com/74d9279c9db8"],
  ["Navarro College","TX","JUCO","Men","Baseball","https://navarrobulldogs.com/sb_output.aspx?form=3"],
  ["Norfolk State University","VA","D1","Men","Baseball","https://questionnaires.armssoftware.com/99f120fb5009"],
  ["Norwich University","VT","D3","Men","Baseball","https://norwichathletics.com/sb_output.aspx?form=3"],
  ["Ohio University","OH","D1","Men","Baseball","https://questionnaires.armssoftware.com/38e23199baeb"],
  ["Oklahoma Baptist University","OK","D2","Men","Baseball","https://questionnaires.armssoftware.com/e592848c039e"],
  ["Old Dominion University","VA","D1","Men","Baseball","https://questionnaires.armssoftware.com/b4ac421eb08e"],
  ["Olivet Nazarene University","IL","NAIA","Men","Baseball","https://onutigers.com/sports/bsb/Baseball_Recruiting_Form_2"],
  ["Olympic College","WA","JUCO","Men","Baseball","https://olympicrangers.com/landing/recruit_form"],
  ["Oregon Institute of Technology","OR","NAIA","Men","Baseball","https://oregontechowls.com/sb_output.aspx?form=3"],
  ["Oregon State University","OR","D1","Men","Baseball","https://osubeavers.com/form/3"],
  ["Ouachita Baptist University","AR","D2","Men","Baseball","https://obutigers.com/sb_output.aspx?form=3"],
  ["Pacific Lutheran University","WA","D3","Men","Baseball","https://questionnaires.armssoftware.com/c1f4194de1a4"],
  ["Pennsylvania State University","PA","D1","Men","Baseball","https://questionnaires.armssoftware.com/06f443a331a0"],
  ["Pepperdine University","CA","D1","Men","Baseball","https://questionnaires.armssoftware.com/3bedf6b49b6a"],
  ["Pierce College","WA","JUCO","Men","Baseball","https://pierceraiders.com/general/2026Prospective_Athlete_Form"],
  ["Purdue University","IN","D1","Men","Baseball","https://questionnaires.armssoftware.com/6d9b351b7878"],
  ["Quinnipiac University","CT","D1","Men","Baseball","https://questionnaires.armssoftware.com/a3515ddebe74"],
  ["Rice University","TX","D1","Men","Baseball","https://questionnaires.armssoftware.com/2d3fd1563dd4"],
  ["Rowan University","NJ","D3","Men","Baseball","https://questionnaires.armssoftware.com/2f00fbda3246"],
  ["Rutgers University","NJ","D1","Men","Baseball","https://questionnaires.armssoftware.com/3614019b2ecb"],
  ["Sacred Heart University","CT","D1","Men","Baseball","https://questionnaires.armssoftware.com/d95cdfc6b394"],
  ["Saint Anselm College","NH","D2","Men","Baseball","https://questionnaires.armssoftware.com/ed3149d313c7"],
  ["Saint Leo University","FL","D2","Men","Baseball","https://questionnaires.armssoftware.com/5b39fc8ae19c"],
  ["Saint Martin's University","WA","D2","Men","Baseball","https://admissions.stmartin.edu/register/athletic_inquiry"],
  ["Saint Mary's College of California","CA","D1","Men","Baseball","https://questionnaires.armssoftware.com/4f1bc3ec2d07"],
  ["Saint Peter's University","NJ","D1","Men","Baseball","https://saintpeterspeacocks.com/sb_output.aspx?form=3"],
  ["Sam Houston State University","TX","D1","Men","Baseball","https://questionnaires.armssoftware.com/b60b2e11469d"],
  ["Samford University","AL","D1","Men","Baseball","https://questionnaires.armssoftware.com/0985ead112a6"],
  ["Sewanee: The University of the South","TN","D3","Men","Baseball","https://questionnaires.armssoftware.com/7dfbf157d5c2"],
  ["Skagit Valley College","WA","JUCO","Men","Baseball","https://www.skagit.edu/sports_recruitment_form.asp"],
  ["South Dakota State University","SD","D1","Men","Baseball","https://questionnaires.armssoftware.com/19357ab4ab60"],
  ["Southern New Hampshire University","NH","D2","Men","Baseball","https://questionnaires.armssoftware.com/93b96e7a128a"],
  ["Southern University","LA","D1","Men","Baseball","https://gojagsports.com/sb_output.aspx?form=3"],
  ["Southwestern Oregon Community College","OR","JUCO","Men","Baseball","https://swoccathletics.com/sb_output.aspx?form=31"],
  ["Spring Hill College","AL","D2","Men","Baseball","https://college.jumpforward.com/questionnaire.aspx?iid=519&sportid=16"],
  ["St. John's University","NY","D1","Men","Baseball","https://questionnaires.armssoftware.com/6f362348831a"],
  ["St. Olaf College","MN","D3","Men","Baseball","https://athletics.stolaf.edu/sports/2016/9/14/baseball-recruit-questionnaire"],
  ["Stanford University","CA","D1","Men","Baseball","https://questionnaires.armssoftware.com/8a6fc83b3ecb"],
  ["Tacoma Community College","WA","JUCO","Men","Baseball","https://tacomatitans.com/information/recruiting-form"],
  ["Texas A&M University","TX","D1","Men","Baseball","https://questionnaires.armssoftware.com/de32b8fddd8b"],
  ["Troy University","AL","D1","Men","Baseball","https://troytrojans.com/sb_output.aspx?form=3"],
  ["Tulane University","LA","D1","Men","Baseball","https://questionnaires.armssoftware.com/ea76203753c3"],
  ["United States Air Force Academy","CO","D1","Men","Baseball","https://questionnaires.armssoftware.com/d226f367ec44"],
  ["United States Military Academy","NY","D1","Men","Baseball","https://questionnaires.armssoftware.com/ea0f7c6a73b1"],
  ["University of Akron","OH","D1","Men","Baseball","https://questionnaires.armssoftware.com/cf4ba5c1cd26"],
  ["University of California, Davis","CA","D1","Men","Baseball","https://questionnaires.armssoftware.com/d4c54a0b4ff5"],
  ["University of California, Irvine","CA","D1","Men","Baseball","https://questionnaires.armssoftware.com/a3061efcaff7"],
  ["University of Central Arkansas","AR","D1","Men","Baseball","https://ucasports.com/sb_output.aspx?form=3"],
  ["University of Central Florida","FL","D1","Men","Baseball","https://questionnaires.armssoftware.com/71e084e9b068"],
  ["University of Charleston","WV","D2","Men","Baseball","https://ucgoldeneagles.com/sb_output.aspx?form=3"],
  ["University of Cincinnati","OH","D1","Men","Baseball","https://questionnaires.armssoftware.com/effe0ba96a2b"],
  ["University of Connecticut","CT","D1","Men","Baseball","https://questionnaires.armssoftware.com/e5b8b64ccee1"],
  ["University of Houston","TX","D1","Men","Baseball","https://questionnaires.armssoftware.com/34804a5863c1"],
  ["University of Illinois","IL","D1","Men","Baseball","https://college.jumpforward.com/questionnaire.aspx?iid=403&sportid=16"],
  ["University of Iowa","IA","D1","Men","Baseball","https://questionnaires.armssoftware.com/ee204abe4540"],
  ["University of Louisiana at Lafayette","LA","D1","Men","Baseball","https://questionnaires.armssoftware.com/f20f7239d087"],
  ["University of Lynchburg","VA","D3","Men","Baseball","https://forms.arirecruiting.com/lynchburg_baseball/recruit"],
  ["University of Maryland Baltimore County","MD","D1","Men","Baseball","https://umbcretrievers.com/sb_output.aspx?form=3"],
  ["University of Maryland Eastern Shore","MD","D1","Men","Baseball","https://easternshorehawks.com/sb_output.aspx?form=4"],
  ["University of Maryland, College Park","MD","D1","Men","Baseball","https://questionnaires.armssoftware.com/fe30964d1d1f"],
  ["University of Massachusetts Lowell","MA","D1","Men","Baseball","https://questionnaires.armssoftware.com/20692be0021c"],
  ["University of Michigan","MI","D1","Men","Baseball","https://questionnaires.armssoftware.com/712374407349"],
  ["University of Minnesota","MN","D1","Men","Baseball","https://questionnaires.armssoftware.com/ba062109008a"],
  ["University of Missouri","MO","D1","Men","Baseball","https://questionnaires.armssoftware.com/dd353493bf9f"],
  ["University of Mount Olive","NC","D2","Men","Baseball","https://questionnaires.armssoftware.com/e7ebe73c445c"],
  ["University of Nebraska","NE","D1","Men","Baseball","https://questionnaires.armssoftware.com/eaf8257ee916"],
  ["University of Nebraska Omaha","NE","D1","Men","Baseball","https://questionnaires.armssoftware.com/d47ef2a77589"],
  ["University of New Mexico","NM","D1","Men","Baseball","https://questionnaires.armssoftware.com/013220e68a94"],
  ["University of North Florida","FL","D1","Men","Baseball","https://questionnaires.armssoftware.com/683db1d1a427"],
  ["University of Oregon","OR","D1","Men","Baseball","https://goducks.com/form/3"],
  ["University of Pennsylvania","PA","D1","Men","Baseball","https://questionnaires.armssoftware.com/b5d390bb357d"],
  ["University of Portland","OR","D1","Men","Baseball","https://portlandpilots.com/sb_output.aspx?form=39"],
  ["University of Rhode Island","RI","D1","Men","Baseball","https://questionnaires.armssoftware.com/1edf20450b8a"],
  ["University of Richmond","VA","D1","Men","Baseball","https://questionnaires.armssoftware.com/857fd4a4300a"],
  ["University of Rochester","NY","D3","Men","Baseball","https://questionnaires.armssoftware.com/0cffab955763"],
  ["University of South Carolina","SC","D1","Men","Baseball","https://questionnaires.armssoftware.com/1991290936f2"],
  ["University of South Carolina Upstate","SC","D1","Men","Baseball","https://questionnaires.armssoftware.com/fab529d465ea"],
  ["University of South Florida","FL","D1","Men","Baseball","https://questionnaires.armssoftware.com/2c3370ff1737"],
  ["University of Southern California","CA","D1","Men","Baseball","https://questionnaires.armssoftware.com/d770b75a86a7"],
  ["University of Southern Indiana","IN","D1","Men","Baseball","https://questionnaires.armssoftware.com/553cfb730504"],
  ["University of Southern Maine","ME","D3","Men","Baseball","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=1481&ptype=recruit"],
  ["University of Southern Mississippi","MS","D1","Men","Baseball","https://questionnaires.armssoftware.com/8e56f1386c58"],
  ["University of Texas at Dallas","TX","D3","Men","Baseball","https://questionnaires.armssoftware.com/63ec42f32a7e"],
  ["University of Texas at Tyler","TX","D2","Men","Baseball","https://questionnaires.armssoftware.com/cb068b31f254"],
  ["University of Toledo","OH","D1","Men","Baseball","https://questionnaires.armssoftware.com/f49d6ebcdcd1"],
  ["University of Virginia","VA","D1","Men","Baseball","https://questionnaires.armssoftware.com/4d8cc626aeb6"],
  ["University of Wisconsin-Whitewater","WI","D3","Men","Baseball","https://college.jumpforward.com/questionnaire.aspx?iid=1616&sportid=16"],
  ["Utah Valley University","UT","D1","Men","Baseball","https://college.jumpforward.com/questionnaire.aspx?iid=361&sportid=16"],
  ["Valparaiso University","IN","D1","Men","Baseball","https://questionnaires.armssoftware.com/caea154b13c9"],
  ["Valparaiso University","IN","D1","Men","Football","https://questionnaires.armssoftware.com/e1cbd6e96f33"],
  ["Villanova University","PA","D1","Men","Baseball","https://questionnaires.armssoftware.com/b483bab561ed"],
  ["Wake Forest University","NC","D1","Men","Baseball","https://questionnaires.armssoftware.com/32470f7d9cd3"],
  ["Walla Walla Community College","WA","JUCO","Men","Baseball","https://slate.wwcc.edu/register/athletic-recruits"],
  ["Wesleyan University","CT","D3","Men","Baseball","https://questionnaires.armssoftware.com/eba62f2ede99"],
  ["West Liberty University","WV","D2","Men","Baseball","https://hilltoppersports.com/sb_output.aspx?form=3"],
  ["West Virginia University","WV","D1","Men","Baseball","https://questionnaires.armssoftware.com/3ea649d0403c"],
  ["Western Kentucky University","KY","D1","Men","Baseball","https://college.jumpforward.com/questionnaire.aspx?iid=370&sportid=16"],
  ["Western Oregon University","OR","D2","Men","Baseball","https://wouwolves.com/sb_output.aspx?form=61"],
  ["Whitman College","WA","D3","Men","Baseball","https://whitmanblues.com/sb_output.aspx?form=3"],
  ["Wright State University","OH","D1","Men","Baseball","https://questionnaires.armssoftware.com/2cb2198c3563"],
  ["Xavier University","OH","D1","Men","Baseball","https://questionnaires.armssoftware.com/2610b6f44c53"],
  ["Yakima Valley College","WA","JUCO","Men","Baseball","https://goyaks.com/sb_output.aspx?form=3"],
  ["Academy of Art University","CA","D2","Men","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=1748&sportid=15"],
  ["Academy of Art University","CA","D2","Women","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=1748&sportid=3"],
  ["Alcorn State University","MS","D1","Men","Basketball","https://alcornsports.com/sb_output.aspx?form=3"],
  ["Alcorn State University","MS","D1","Women","Basketball","https://alcornsports.com/sb_output.aspx?form=3"],
  ["Allegany College of Maryland","MD","JUCO","Both","Basketball","https://acmtrojans.com/sb_output.aspx?form=3"],
  ["Arizona Christian University","AZ","NAIA","Men","Basketball","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjQwNzM=-lV9YnCFc48E=&ptype=recruit&path=mbball"],
  ["Arkansas State University","AR","D1","Women","Basketball","https://astateredwolves.com/sb_output.aspx?form=7"],
  ["Arkansas Tech University","AR","D2","Men","Basketball","https://arkansastechsports.com/sb_output.aspx?form=3"],
  ["Arkansas Tech University","AR","D2","Women","Basketball","https://arkansastechsports.com/sb_output.aspx?form=3"],
  ["Ashland University","OH","D2","Men","Basketball","https://questionnaires.armssoftware.com/524c0efbc054"],
  ["Ashland University","OH","D2","Women","Basketball","https://questionnaires.armssoftware.com/995b0bc748b1"],
  ["Auburn University","AL","D1","Men","Basketball","https://questionnaires.armssoftware.com/fdc1e985920e"],
  ["Auburn University","AL","D1","Women","Basketball","https://questionnaires.armssoftware.com/215d942013ab"],
  ["Ball State University","IN","D1","Men","Basketball","https://questionnaires.armssoftware.com/d5b46df282c6"],
  ["Ball State University","IN","D1","Women","Basketball","https://questionnaires.armssoftware.com/f2e7459f60cb"],
  ["Bates College","ME","D3","Men","Basketball","https://questionnaires.armssoftware.com/bfebbff73a50"],
  ["Bentley University","MA","D2","Women","Basketball","https://questionnaires.armssoftware.com/d3b190a3b4f6"],
  ["Bethany College","KS","NAIA","Men","Basketball","https://docs.google.com/forms/d/e/1FAIpQLSeM-uR0K6Ep0-WQrh79dkLiAslmu4MKFm2lbinn_tmjp30whQ/viewform"],
  ["Bethel University","MN","D3","Men","Basketball","https://athletics.bethel.edu/sports/2023/9/14/recruits.aspx?path=mbball"],
  ["Bethel University","MN","D3","Women","Basketball","https://athletics.bethel.edu/sports/2023/9/14/recruits.aspx?path=wbball"],
  ["Bethel University Indiana","IN","NAIA","Women","Basketball","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjM2MDk=-o/D/ro//Ok0=&ptype=recruit"],
  ["Boston University","MA","D1","Men","Basketball","https://questionnaires.armssoftware.com/b3d95091f7c0"],
  ["Boston University","MA","D1","Women","Basketball","https://questionnaires.armssoftware.com/6df0ddcd0b9b"],
  ["Bowling Green State University","OH","D1","Men","Basketball","https://questionnaires.armssoftware.com/3c0bfb0acbc5"],
  ["Brandeis University","MA","D3","Women","Basketball","https://questionnaires.armssoftware.com/3bdff0abfb56"],
  ["Briar Cliff University","IA","NAIA","Men","Basketball","https://bcuchargers.com/sports/2024/5/21/mens-basketball-recruit-questionnaire.aspx"],
  ["Brown University","RI","D1","Men","Basketball","https://questionnaires.armssoftware.com/bf4cb670105d"],
  ["Brown University","RI","D1","Women","Basketball","https://questionnaires.armssoftware.com/8cb3311975d9"],
  ["Bushnell University","OR","NAIA","Women","Basketball","https://bushnellbeacons.com/sb_output.aspx?form=21"],
  ["Bushnell University","OR","NAIA","Men","Basketball","https://bushnellbeacons.com/sb_output.aspx?form=20"],
  ["California Polytechnic State University","CA","D1","Men","Basketball","https://questionnaires.armssoftware.com/db385f9c05be"],
  ["California State University, Northridge","CA","D1","Men","Basketball","https://questionnaires.armssoftware.com/2725e7649df8"],
  ["California State University, Northridge","CA","D1","Women","Basketball","https://questionnaires.armssoftware.com/1e238e3e2a98"],
  ["Canisius University","NY","D1","Men","Basketball","https://gogriffs.com/sb_output.aspx?form=6"],
  ["Carleton College","MN","D3","Men","Basketball","https://questionnaires.armssoftware.com/36394aed2d63"],
  ["Carleton College","MN","D3","Women","Basketball","https://questionnaires.armssoftware.com/e586544969b7"],
  ["Carnegie Mellon University","PA","D3","Men","Basketball","https://questionnaires.armssoftware.com/4a65c03963ec"],
  ["Carnegie Mellon University","PA","D3","Women","Basketball","https://questionnaires.armssoftware.com/6aecf53dbb03"],
  ["Central Maine Community College","ME","JUCO","Men","Basketball","https://www.cmmustangs.com/information/recruiting/mbkb_recruit"],
  ["Central Washington University","WA","D2","Both","Basketball","https://wildcatsports.com/sb_output.aspx?form=3"],
  ["Clark College","WA","JUCO","Both","Basketball","https://clarkpenguins.com/sb_output.aspx?form=3"],
  ["Coastal Bend College","TX","JUCO","Men","Basketball","https://www.cbcathletics.com/sports/mbkb/recruit"],
  ["Coastal Bend College","TX","JUCO","Women","Basketball","https://www.cbcathletics.com/sports/wbkb/recruit"],
  ["Colorado School of Mines","CO","D2","Men","Basketball","https://questionnaires.armssoftware.com/3aa1ad3e9870"],
  ["Colorado State University","CO","D1","Men","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=1606&sportid=15"],
  ["Columbia Basin College","WA","JUCO","Women","Basketball","https://cbchawks.com/sb_output.aspx?form=1017"],
  ["Columbia Basin College","WA","JUCO","Men","Basketball","https://cbchawks.com/sb_output.aspx?form=1016"],
  ["Columbia University","NY","D1","Men","Basketball","https://questionnaires.armssoftware.com/653ab21622b1"],
  ["Columbia University","NY","D1","Women","Basketball","https://questionnaires.armssoftware.com/358314966a34"],
  ["Concordia University Irvine","CA","D2","Men","Basketball","https://questionnaires.armssoftware.com/b5952e9d940c"],
  ["Concordia University Irvine","CA","D2","Women","Basketball","https://questionnaires.armssoftware.com/2196524f1528"],
  ["Concordia University Wisconsin","WI","D3","Men","Basketball","https://cuwfalcons.com/sports/2025/7/3/mens-basketball-recruit-me.aspx"],
  ["Coppin State University","MD","D1","Men","Basketball","https://coppinstatesports.com/sb_output.aspx?form=3"],
  ["Coppin State University","MD","D1","Women","Basketball","https://coppinstatesports.com/sb_output.aspx?form=3"],
  ["Corban University","OR","NAIA","Both","Basketball","https://corbanwarriors.com/sb_output.aspx?form=3&tab=prospectivestudent-athletequestionnaire"],
  ["Dakota State University","SD","NAIA","Men","Basketball","https://dsuathletics.com/sb_output.aspx?form=6"],
  ["Dakota State University","SD","NAIA","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MTgwNzg=-vbcGRe4rOzM=&ptype=recruit"],
  ["Dartmouth College","NH","D1","Men","Basketball","https://questionnaires.armssoftware.com/fa1469d6ac34"],
  ["Dartmouth College","NH","D1","Women","Basketball","https://questionnaires.armssoftware.com/1891d73ddc0a"],
  ["Davidson College","NC","D1","Women","Basketball","https://questionnaires.armssoftware.com/8add413cd574"],
  ["Daytona State College","FL","JUCO","Women","Basketball","https://dscfalcons.com/sports/wbkb/RecruIt_Questionnaire"],
  ["Delaware State University","DE","D1","Men","Basketball","https://questionnaires.armssoftware.com/a8afdc2bf465"],
  ["Delta State University","MS","D2","Men","Basketball","https://gostatesmen.com/sb_output.aspx?form=3"],
  ["Delta State University","MS","D2","Women","Basketball","https://gostatesmen.com/sb_output.aspx?form=3"],
  ["Dickinson State University","ND","NAIA","Men","Basketball","https://dsubluehawks.com/sb_output.aspx?form=3"],
  ["Dickinson State University","ND","NAIA","Women","Basketball","https://dsubluehawks.com/sb_output.aspx?form=3"],
  ["Dominican University New York","NY","D2","Men","Basketball","https://questionnaires.armssoftware.com/b6891d1e43a2"],
  ["East Georgia State College","GA","JUCO","Both","Basketball","https://www.ega.edu/athletics/recruit-questionnaire.html"],
  ["Eastern Michigan University","MI","D1","Men","Basketball","https://questionnaires.armssoftware.com/637c6b3344a7"],
  ["Eastern Michigan University","MI","D1","Women","Basketball","https://questionnaires.armssoftware.com/fd7803f30df4"],
  ["Eastern Oregon University","OR","NAIA","Both","Basketball","https://eousports.com/sb_output.aspx?form=3"],
  ["Eastern University","PA","D3","Men","Basketball","https://goeasterneagles.com/sb_output.aspx?frform=3&path=mbball"],
  ["Eastern University","PA","D3","Men","Football","https://questionnaires.armssoftware.com/9e12d8620233"],
  ["Edmonds College","WA","JUCO","Both","Basketball","https://www.edmonds.edu/campus-life/triton-athletics/prosp-athlete-form.html"],
  ["Everett Community College","WA","JUCO","Women","Basketball","https://athletics.everettcc.edu/Recruits/Recruiting_Form_-_Women-s_Basketball"],
  ["Everett Community College","WA","JUCO","Men","Basketball","https://athletics.everettcc.edu/Recruits/Recruiting_Form_-_Men-s_Basketball"],
  ["Fairmont State University","WV","D2","Men","Basketball","https://fightingfalcons.com/sb_output.aspx?form=16"],
  ["Fairmont State University","WV","D2","Women","Basketball","https://fightingfalcons.com/sb_output.aspx?form=15"],
  ["Ferris State University","MI","D2","Women","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=1771&sportid=3"],
  ["Florida Institute of Technology","FL","D2","Men","Basketball","https://floridatechsports.com/sb_output.aspx?form=40"],
  ["Florida State College at Jacksonville","FL","JUCO","Men","Basketball","https://fscjmantarays.com/sports/mbkb/questionnaire"],
  ["Franklin & Marshall College","PA","D3","Men","Basketball","https://questionnaires.armssoftware.com/ac133c0dfd56"],
  ["Franklin & Marshall College","PA","D3","Women","Basketball","https://questionnaires.armssoftware.com/48faa7ab77c4"],
  ["Fresno State University","CA","D1","Men","Basketball","https://questionnaires.armssoftware.com/1d04929038a4"],
  ["Fresno State University","CA","D1","Women","Basketball","https://questionnaires.armssoftware.com/c6f405caebf1"],
  ["Garden City Community College","KS","JUCO","Men","Basketball","https://www.gobroncbusters.com/information/mbkb-recuriting"],
  ["Gardner-Webb University","NC","D1","Men","Basketball","https://questionnaires.armssoftware.com/6f4206954975"],
  ["Gardner-Webb University","NC","D1","Women","Basketball","https://questionnaires.armssoftware.com/7a54d7025c09"],
  ["George Fox University","OR","D3","Both","Basketball","https://athletics.georgefox.edu/sb_output.aspx?form=3"],
  ["Georgia Institute of Technology","GA","D1","Both","Basketball","https://ramblinwreck.com/student-athlete-questionnaire/"],
  ["Georgia Southern University","GA","D1","Women","Basketball","https://questionnaires.armssoftware.com/8710142d5b95"],
  ["Georgia State University","GA","D1","Men","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=564&sportid=15"],
  ["Georgia State University","GA","D1","Women","Basketball","https://georgiastatesports.com/news/2008/11/1/3731625.aspx"],
  ["Gonzaga University","WA","D1","Both","Basketball","https://gozags.com/sb_output.aspx?form=3"],
  ["Grambling State University","LA","D1","Men","Basketball","https://gsutigers.com/sb_output.aspx?form=3"],
  ["Grambling State University","LA","D1","Women","Basketball","https://gsutigers.com/sb_output.aspx?form=3"],
  ["Grand Canyon University","AZ","D1","Women","Basketball","https://gculopes.com/form/94"],
  ["Grand Canyon University","AZ","D1","Men","Basketball","https://gculopes.com/form/94"],
  ["Grand Rapids Community College","MI","JUCO","Men","Basketball","https://grccraiders.com/sb_output.aspx?form=21"],
  ["Grays Harbor College","WA","JUCO","Men","Basketball","https://ghcathletics.com/sb_output.aspx?form=3"],
  ["Hamline University","MN","D3","Men","Basketball","https://hamlineathletics.com/sb_output.aspx?frform=2"],
  ["Harvard University","MA","D1","Women","Basketball","https://questionnaires.armssoftware.com/7b71a32cf07c"],
  ["Hawai'i Pacific University","HI","D2","Both","Basketball","https://hpusharks.com/sb_output.aspx?form=3"],
  ["Highline College","WA","JUCO","Both","Basketball","https://highlineathletics.com/sb_output.aspx?form=3"],
  ["Illinois Institute of Technology","IL","D3","Both","Basketball","https://illinoistechathletics.com/sports/2023/7/13/recruit-form.aspx"],
  ["Illinois State University","IL","D1","Women","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=354&sportid=3"],
  ["Illinois State University","IL","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=354&sportid=54"],
  ["Illinois Wesleyan University","IL","D3","Men","Basketball","https://www.iwusports.com/sb_output.aspx?frform=1"],
  ["Illinois Wesleyan University","IL","D3","Men","Football","https://questionnaires.armssoftware.com/b2f62ad857a9"],
  ["Indiana State University","IN","D1","Men","Basketball","https://gosycamores.com/sb_output.aspx?form=14"],
  ["Indiana State University","IN","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=460&sportid=54"],
  ["Indiana University Bloomington","IN","D1","Women","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=436&sportid=3"],
  ["Indiana University South Bend","IN","NAIA","Both","Basketball","https://iusbtitans.com/sb_output.aspx?form=6"],
  ["Indiana University Southeast","IN","NAIA","Both","Basketball","https://iusathletics.com/sb_output.aspx?form=3"],
  ["IU Indianapolis","IN","D1","Men","Basketball","https://questionnaires.armssoftware.com/1e2ec3958a81"],
  ["Iowa State University","IA","D1","Women","Basketball","https://questionnaires.armssoftware.com/ba63e6522f77"],
  ["Kansas City Kansas Community College","KS","JUCO","Men","Basketball","https://bluedevils.kckcc.edu/sports/mbkb/recruiting_questionnaire"],
  ["Kent State University","OH","D1","Women","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=339&sportid=3"],
  ["Kentucky State University","KY","D2","Both","Basketball","https://ksuthorobreds.com/sb_output.aspx?form=3"],
  ["Kutztown University","PA","D2","Men","Basketball","https://questionnaires.armssoftware.com/15c4f39b528f"],
  ["Kutztown University","PA","D2","Women","Basketball","https://questionnaires.armssoftware.com/735b6f52de71"],
  ["Lake Michigan College","MI","JUCO","Men","Basketball","https://redhawks.lakemichigancollege.edu/sports/mbkb/Men-s_basketball_recruit_form"],
  ["Lane Community College","OR","JUCO","Women","Basketball","https://www.lanetitans.com/sports/wbkb/2018-19/questionnaire"],
  ["Lane Community College","OR","JUCO","Men","Basketball","https://www.lanetitans.com/sports/mbkb/2018-19/questionnaire"],
  ["Lewis & Clark College","OR","D3","Both","Basketball","https://apply.lclark.edu/register/recruit"],
  ["Long Beach State University","CA","D1","Men","Basketball","https://questionnaires.armssoftware.com/01a70b483d08"],
  ["Long Beach State University","CA","D1","Women","Basketball","https://questionnaires.armssoftware.com/5f5640036931"],
  ["Louisiana Tech University","LA","D1","Women","Basketball","https://latechsports.com/sports/2018/7/20/ot-recruiting-questionnaires-html"],
  ["Lower Columbia College","WA","JUCO","Both","Basketball","https://lccreddevils.com/sb_output.aspx?form=3"],
  ["Lyon College","AR","NAIA","Men","Basketball","https://lyonscots.com/sb_output.aspx?form=3"],
  ["Lyon College","AR","NAIA","Women","Basketball","https://lyonscots.com/sb_output.aspx?form=3"],
  ["Macalester College","MN","D3","Men","Basketball","https://forms.arirecruiting.com/forms/macalestercollege_m.basketball/form"],
  ["Macalester College","MN","D3","Women","Basketball","https://forms.arirecruiting.com/forms/macalestercollege_w.basketball/form"],
  ["Maine Maritime Academy","ME","D3","Men","Basketball","https://questionnaires.armssoftware.com/5f0f295037b5"],
  ["Maine Maritime Academy","ME","D3","Men","Football","https://questionnaires.armssoftware.com/671df2766ec0"],
  ["Manhattan University","NY","D1","Women","Basketball","https://questionnaires.armssoftware.com/9bba05b0be97"],
  ["Massachusetts College of Liberal Arts","MA","D3","Men","Basketball","https://athletics.mcla.edu/sports/mbkb/Recruit_Me"],
  ["Massachusetts Institute of Technology","MA","D3","Men","Basketball","https://questionnaires.armssoftware.com/307fecfb9396"],
  ["McDaniel College","MD","D3","Men","Basketball","https://mcdanielathletics.com/sb_output.aspx?form=3"],
  ["McDaniel College","MD","D3","Women","Basketball","https://mcdanielathletics.com/sb_output.aspx?form=3"],
  ["McNeese State University","LA","D1","Both","Basketball","https://mcneesesports.com/sb_output.aspx?form=3&tab=prospectiveathleteform"],
  ["Mercer University","GA","D1","Women","Basketball","https://questionnaires.armssoftware.com/afe5e171bc22"],
  ["Mercy University","NY","D2","Both","Basketball","https://mercyathletics.com/sb_output.aspx?form=7"],
  ["Mercyhurst University","PA","D1","Men","Basketball","https://questionnaires.armssoftware.com/85ed925cd048"],
  ["Mercyhurst University","PA","D1","Women","Basketball","https://questionnaires.armssoftware.com/faea88829968"],
  ["Merrimack College","MA","D1","Men","Basketball","https://questionnaires.armssoftware.com/8a704d84eb58"],
  ["Merrimack College","MA","D1","Women","Basketball","https://questionnaires.armssoftware.com/b7ffb7bf3f41"],
  ["Miami University","OH","D1","Men","Basketball","https://questionnaires.armssoftware.com/adcbaa296673"],
  ["Miami University","OH","D1","Women","Basketball","https://questionnaires.armssoftware.com/fa5e4c891bb5"],
  ["Michigan Technological University","MI","D2","Men","Basketball","https://questionnaires.armssoftware.com/1f0f9b481572"],
  ["Millersville University","PA","D2","Men","Basketball","https://questionnaires.armssoftware.com/49eece0b5580"],
  ["Millersville University","PA","D2","Women","Basketball","https://questionnaires.armssoftware.com/103eab9b66b0"],
  ["Minnesota State University Mankato","MN","D2","Men","Basketball","https://questionnaires.armssoftware.com/6b36740adf92"],
  ["Mississippi State University","MS","D1","Men","Basketball","https://hailstate.com/form/9"],
  ["Mississippi State University","MS","D1","Women","Basketball","https://hailstate.com/form/2042"],
  ["Mississippi Valley State University","MS","D1","Men","Basketball","https://mvsusports.com/sb_output.aspx?form=3"],
  ["Mississippi Valley State University","MS","D1","Women","Basketball","https://mvsusports.com/sb_output.aspx?form=3"],
  ["Missouri Southern State University","MO","D2","Men","Basketball","https://questionnaires.armssoftware.com/3ed47a00a1b6"],
  ["Missouri State University","MO","D1","Men","Basketball","https://questionnaires.armssoftware.com/bd377e8cbcce"],
  ["Missouri State University","MO","D1","Women","Basketball","https://questionnaires.armssoftware.com/7fc6479d1124"],
  ["Montana State University","MT","D1","Men","Basketball","https://questionnaires.armssoftware.com/9f932dabdd0b"],
  ["Montana State University","MT","D1","Women","Basketball","https://questionnaires.armssoftware.com/292733e8aa4c"],
  ["Montana State University Billings","MT","D2","Men","Basketball","https://msubsports.com/sb_output.aspx?form=18"],
  ["Montana State University Northern","MT","NAIA","Both","Basketball","https://golightsgo.com/sb_output.aspx?form=3"],
  ["Montana State University Northern","MT","NAIA","Men","Football","https://golightsgo.com/sports/2019/1/22/football-prospect-questionnaire"],
  ["Montana Technological University","MT","NAIA","Men","Basketball","https://godiggers.com/sb_output.aspx?form=3"],
  ["Montana Technological University","MT","NAIA","Women","Basketball","https://godiggers.com/sb_output.aspx?form=3"],
  ["Monterey Peninsula College","CA","JUCO","Men","Basketball","https://docs.google.com/forms/d/e/1FAIpQLSc13yHx3jKzH7OM_IJ15QFiFaQsXORuo3MPrWOb6_eD63IcVA/viewform"],
  ["Monterey Peninsula College","CA","JUCO","Women","Basketball","https://docs.google.com/forms/d/e/1FAIpQLSfT5MqFMPHevFJZwtDxUFsqoQZdulP790rapsNkeSgsCIlxRw/viewform"],
  ["Morgan State University","MD","D1","Men","Basketball","https://morganstatebears.com/sb_output.aspx?form=3"],
  ["Morgan State University","MD","D1","Women","Basketball","https://morganstatebears.com/sb_output.aspx?form=3"],
  ["Mount St. Mary's University","MD","D1","Men","Basketball","https://questionnaires.armssoftware.com/54b2d80d5f26"],
  ["Mount St. Mary's University","MD","D1","Women","Basketball","https://questionnaires.armssoftware.com/87646f657929"],
  ["Navarro College","TX","JUCO","Men","Basketball","https://navarrobulldogs.com/sb_output.aspx?form=3"],
  ["New Jersey Institute of Technology","NJ","D1","Men","Basketball","https://questionnaires.armssoftware.com/3cb1c79fc8d0"],
  ["New Mexico State University","NM","D1","Men","Basketball","https://nmstatesports.com/sb_output.aspx?form=22"],
  ["Norfolk State University","VA","D1","Men","Basketball","https://questionnaires.armssoftware.com/7ba08045e850"],
  ["Norfolk State University","VA","D1","Women","Basketball","https://questionnaires.armssoftware.com/8f4a9b8a0c9d"],
  ["North Carolina State University","NC","D1","Both","Basketball","https://gopack.com/sports/2015/4/27/GEN_20140101185"],
  ["North Carolina Wesleyan University","NC","D3","Both","Basketball","https://ncwsports.com/sports/2024/7/19/prospective-student-athlete-questionnaire-forms.aspx"],
  ["North Dakota State University","ND","D1","Men","Basketball","https://questionnaires.armssoftware.com/d9b8c21c0ead"],
  ["North Dakota State University","ND","D1","Women","Basketball","https://questionnaires.armssoftware.com/07af8850f209"],
  ["Northern Arizona University","AZ","D1","Men","Basketball","https://questionnaires.armssoftware.com/b90ca40dde28"],
  ["Northern Arizona University","AZ","D1","Women","Basketball","https://questionnaires.armssoftware.com/1adca3872f14"],
  ["Northern Illinois University","IL","D1","Men","Basketball","https://questionnaires.armssoftware.com/9accef2bda60"],
  ["Northern Oklahoma College","OK","JUCO","Both","Basketball","https://www.nocmavs.com/recruits"],
  ["Northwest University","WA","NAIA","Both","Basketball","https://nueagles.com/sb_output.aspx?form=3"],
  ["Norwich University","VT","D3","Men","Basketball","https://norwichathletics.com/sb_output.aspx?form=3"],
  ["Norwich University","VT","D3","Women","Basketball","https://norwichathletics.com/sb_output.aspx?form=3"],
  ["Occidental College","CA","D3","Men","Basketball","https://questionnaires.armssoftware.com/46ac2724567e"],
  ["Occidental College","CA","D3","Women","Basketball","https://questionnaires.armssoftware.com/321da5d97a32"],
  ["Ohio Christian University","OH","NAIA","Both","Basketball","https://ocutrailblazers.com/sports/2023/9/13/recruiting-questionnaires.aspx"],
  ["Oklahoma Baptist University","OK","D2","Men","Basketball","https://questionnaires.armssoftware.com/0199cbf2b50b"],
  ["Oklahoma Baptist University","OK","D2","Women","Basketball","https://questionnaires.armssoftware.com/7f9c04aca240"],
  ["Olympic College","WA","JUCO","Both","Basketball","https://olympicrangers.com/landing/recruit_form"],
  ["Oregon Institute of Technology","OR","NAIA","Both","Basketball","https://oregontechowls.com/sb_output.aspx?form=3"],
  ["Oregon State University","OR","D1","Both","Basketball","https://osubeavers.com/form/3"],
  ["Ouachita Baptist University","AR","D2","Men","Basketball","https://obutigers.com/sb_output.aspx?form=3"],
  ["Ouachita Baptist University","AR","D2","Women","Basketball","https://obutigers.com/sb_output.aspx?form=3"],
  ["Pacific Lutheran University","WA","D3","Women","Basketball","https://questionnaires.armssoftware.com/4977abc94a6c"],
  ["Pacific Lutheran University","WA","D3","Men","Basketball","https://questionnaires.armssoftware.com/29190184a77f"],
  ["Pepperdine University","CA","D1","Men","Basketball","https://questionnaires.armssoftware.com/4135b76381e2"],
  ["Pepperdine University","CA","D1","Women","Basketball","https://questionnaires.armssoftware.com/d40a7a0a6ce9"],
  ["Pierce College","WA","JUCO","Both","Basketball","https://pierceraiders.com/general/2026Prospective_Athlete_Form"],
  ["Portland Community College","OR","JUCO","Both","Basketball","https://panthers.pcc.edu/sb_output.aspx?form=3"],
  ["Portland State University","OR","D1","Both","Basketball","https://goviks.com/sb_output.aspx?form=3"],
  ["Providence College","RI","D1","Women","Basketball","https://questionnaires.armssoftware.com/65c76c606a20"],
  ["Quinnipiac University","CT","D1","Men","Basketball","https://questionnaires.armssoftware.com/3ffb8a9ea406"],
  ["Quinnipiac University","CT","D1","Women","Basketball","https://questionnaires.armssoftware.com/a007ec6a49c1"],
  ["Regis College","MA","D3","Men","Basketball","https://www.goregispride.com/sports/mbkb/Recruit_Questionnaire"],
  ["Rhodes College","TN","D3","Men","Basketball","https://rhodeslynx.com/sb_output.aspx?form=6&path=mbball"],
  ["Rocky Mountain College","MT","NAIA","Men","Basketball","https://forms.gle/yPgXQDyVtFzg1tNz9"],
  ["Rocky Mountain College","MT","NAIA","Women","Basketball","https://forms.gle/SRQLSJdP2uYUvTNE7"],
  ["Rowan College of South Jersey","NJ","JUCO","Both","Basketball","https://www.dukesathletics.com/Recruits/questionnaire"],
  ["Rowan University","NJ","D3","Men","Basketball","https://questionnaires.armssoftware.com/d7cce2355239"],
  ["Rowan University","NJ","D3","Women","Basketball","https://questionnaires.armssoftware.com/60955dcbd294"],
  ["Sacred Heart University","CT","D1","Women","Basketball","https://questionnaires.armssoftware.com/7599fa400ef1"],
  ["Saint Anselm College","NH","D2","Women","Basketball","https://questionnaires.armssoftware.com/44ab5a07b8a9"],
  ["Saint Martin's University","WA","D2","Both","Basketball","https://admissions.stmartin.edu/register/athletic_inquiry"],
  ["Saint Mary's College of California","CA","D1","Men","Basketball","https://questionnaires.armssoftware.com/99ffb5c83126"],
  ["Saint Mary's College of California","CA","D1","Women","Basketball","https://questionnaires.armssoftware.com/bbf4b29afb9a"],
  ["Saint Peter's University","NJ","D1","Men","Basketball","https://saintpeterspeacocks.com/sb_output.aspx?form=3"],
  ["Saint Peter's University","NJ","D1","Women","Basketball","https://saintpeterspeacocks.com/sb_output.aspx?form=3"],
  ["Sam Houston State University","TX","D1","Men","Basketball","https://questionnaires.armssoftware.com/0e17ffba264c"],
  ["San Jose State University","CA","D1","Women","Basketball","https://questionnaires.armssoftware.com/116331543457"],
  ["Seattle Pacific University","WA","D2","Women","Basketball","https://app.winwontech.com/questionnaire/seattlepacific/basketball-w/mjbcOS9g03t4cArTAg7y"],
  ["Seattle Pacific University","WA","D2","Men","Basketball","https://app.winwontech.com/questionnaire/seattlepacific/basketball-m/oREwqMbF6EDNg7wGljvE"],
  ["Sewanee: The University of the South","TN","D3","Men","Basketball","https://questionnaires.armssoftware.com/8d0595c5412a"],
  ["Sewanee: The University of the South","TN","D3","Women","Basketball","https://questionnaires.armssoftware.com/a305b80da73e"],
  ["Skagit Valley College","WA","JUCO","Both","Basketball","https://www.skagit.edu/sports_recruitment_form.asp"],
  ["South Carolina State University","SC","D1","Men","Basketball","https://questionnaires.armssoftware.com/d428372a19c3"],
  ["South Carolina State University","SC","D1","Women","Basketball","https://questionnaires.armssoftware.com/4cf99266ad6f"],
  ["South Dakota State University","SD","D1","Women","Basketball","https://questionnaires.armssoftware.com/4edad2113251"],
  ["South Puget Sound Community College","WA","JUCO","Both","Basketball","https://spsccathletics.com/recruiting/Prospective_Athlete"],
  ["Southeast Missouri State University","MO","D1","Men","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=315&sportid=15"],
  ["Southeast Missouri State University","MO","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=315&sportid=54"],
  ["Southeastern Louisiana University","LA","D1","Men","Basketball","https://questionnaires.armssoftware.com/080d49de4a1a"],
  ["Southern Arkansas University","AR","D2","Men","Basketball","https://muleriderathletics.com/sb_output.aspx?form=10"],
  ["Southern Illinois University","IL","D1","Women","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=458&sportid=3"],
  ["Southern New Hampshire University","NH","D2","Men","Basketball","https://questionnaires.armssoftware.com/8323f6127ebb"],
  ["Southern New Hampshire University","NH","D2","Women","Basketball","https://questionnaires.armssoftware.com/c12b17099eb2"],
  ["Southern University","LA","D1","Men","Basketball","https://gojagsports.com/sb_output.aspx?form=3"],
  ["Southern University","LA","D1","Women","Basketball","https://gojagsports.com/sb_output.aspx?form=3"],
  ["Southwestern Oregon Community College","OR","JUCO","Both","Basketball","https://swoccathletics.com/sb_output.aspx?form=31"],
  ["Spring Hill College","AL","D2","Men","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=519&sportid=15"],
  ["Spring Hill College","AL","D2","Women","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=519&sportid=3"],
  ["St. Olaf College","MN","D3","Men","Basketball","https://athletics.stolaf.edu/sports/2016/9/14/recruit-questionnaire-mbb"],
  ["St. Olaf College","MN","D3","Women","Basketball","https://athletics.stolaf.edu/sports/2016/9/14/womens-basketball-recruit-questionnaire"],
  ["Tacoma Community College","WA","JUCO","Both","Basketball","https://tacomatitans.com/information/recruiting-form"],
  ["Temple University","PA","D1","Men","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=1723&sportid=15"],
  ["Temple University","PA","D1","Women","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=1723&sportid=3"],
  ["Tennessee Technological University","TN","D1","Both","Basketball","https://www.ttusports.com/be_a_golden_eagle/questionnaire_page"],
  ["Texas A&M University","TX","D1","Both","Basketball","https://12thman.com/news/2011/08/04/prospective-athlete-questionnaire"],
  ["Texas A&M University-Kingsville","TX","D2","Women","Basketball","https://questionnaires.armssoftware.com/2081bfaa1be6"],
  ["Texas Wesleyan University","TX","NAIA","Men","Basketball","https://ramsports.net/sb_output.aspx?form=7"],
  ["Texas Woman's University","TX","D2","Women","Basketball","https://questionnaires.armssoftware.com/ba551a9e5448"],
  ["The College of New Jersey","NJ","D3","Men","Basketball","https://forms.arirecruiting.com/tcnj_m_basketball/mbb"],
  ["The College of New Jersey","NJ","D3","Women","Basketball","https://forms.arirecruiting.com/tcnj_w_basketball/form"],
  ["Thomas Jefferson University","PA","D2","Men","Basketball","https://jeffersonrams.com/sb_output.aspx?form=7"],
  ["Troy University","AL","D1","Men","Basketball","https://troytrojans.com/sb_output.aspx?form=3"],
  ["Troy University","AL","D1","Women","Basketball","https://troytrojans.com/sb_output.aspx?form=3"],
  ["Union College","NY","D3","Men","Basketball","https://questionnaires.armssoftware.com/1d274cb1dc08"],
  ["United States Air Force Academy","CO","D1","Men","Basketball","https://questionnaires.armssoftware.com/5a19ca7eeed5"],
  ["United States Air Force Academy","CO","D1","Women","Basketball","https://questionnaires.armssoftware.com/58d3e5744750"],
  ["United States Military Academy","NY","D1","Women","Basketball","https://questionnaires.armssoftware.com/53a53c348333"],
  ["University of Akron","OH","D1","Men","Basketball","https://questionnaires.armssoftware.com/064bf3dc0434"],
  ["University of Akron","OH","D1","Women","Basketball","https://questionnaires.armssoftware.com/8a188656a4c4"],
  ["University of Alabama in Huntsville","AL","D2","Men","Basketball","https://uahchargers.com/sb_output.aspx?form=5"],
  ["University of Alabama in Huntsville","AL","D2","Women","Basketball","https://uahchargers.com/sb_output.aspx?form=6"],
  ["University of Alaska Fairbanks","AK","D2","Men","Basketball","https://alaskananooks.com/sb_output.aspx?form=5"],
  ["University of Alaska Fairbanks","AK","D2","Women","Basketball","https://questionnaires.armssoftware.com/428bd553cc26"],
  ["University of Arkansas at Monticello","AR","D2","Men","Basketball","https://www.uamsports.com/sb_output.aspx?form=27"],
  ["University of Arkansas at Monticello","AR","D2","Men","Football","https://docs.google.com/forms/d/1rYnJYA43EHgkjGnrBEHIW6Fr1EEBU9AGrd3g4Jsy4sg/viewform"],
  ["University of Arkansas at Pine Bluff","AR","D1","Both","Basketball","https://uapblionsroar.com/sb_output.aspx?form=1"],
  ["University of California, Irvine","CA","D1","Women","Basketball","https://questionnaires.armssoftware.com/3dc770447a76"],
  ["University of Central Arkansas","AR","D1","Men","Basketball","https://questionnaires.armssoftware.com/f3520c867103"],
  ["University of Central Arkansas","AR","D1","Women","Basketball","https://ucasports.com/sb_output.aspx?form=3"],
  ["University of Central Florida","FL","D1","Men","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=382&path=mbball&sportid=15"],
  ["University of Central Oklahoma","OK","D2","Men","Basketball","https://questionnaires.armssoftware.com/ba4f9cb5c69b"],
  ["University of Charleston","WV","D2","Men","Basketball","https://ucgoldeneagles.com/sb_output.aspx?form=3"],
  ["University of Charleston","WV","D2","Women","Basketball","https://ucgoldeneagles.com/sb_output.aspx?form=3"],
  ["University of Cincinnati","OH","D1","Men","Basketball","https://questionnaires.armssoftware.com/e12ae88ff33c"],
  ["University of Colorado","CO","D1","Men","Basketball","https://questionnaires.armssoftware.com/f90a0074dcc3"],
  ["University of Connecticut","CT","D1","Both","Basketball","https://uconnhuskies.com/form/3"],
  ["University of Delaware","DE","D1","Women","Basketball","https://questionnaires.armssoftware.com/240982c14971"],
  ["University of Delaware","DE","D1","Both","Basketball","https://www1.udel.edu/forms/sportsinfo/"],
  ["University of Denver","CO","D1","Men","Basketball","https://questionnaires.armssoftware.com/c621da122e47"],
  ["University of Denver","CO","D1","Women","Basketball","https://questionnaires.armssoftware.com/91dc9b8b9cd5"],
  ["University of Florida","FL","D1","Women","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=1679&sportid=3"],
  ["University of Georgia","GA","D1","Men","Basketball","https://questionnaires.armssoftware.com/41d8691a008a"],
  ["University of Georgia","GA","D1","Women","Basketball","https://questionnaires.armssoftware.com/fe42da945040"],
  ["University of Hawai'i at Hilo","HI","D2","Men","Basketball","https://questionnaires.armssoftware.com/3a40af83cb1a"],
  ["University of Kansas","KS","D1","Women","Basketball","https://questionnaires.armssoftware.com/e27bc4305342"],
  ["University of Kentucky","KY","D1","Men","Soccer","https://questionnaires.armssoftware.com/737f80c4d0f4"],
  ["University of Louisiana at Lafayette","LA","D1","Men","Basketball","https://questionnaires.armssoftware.com/d8d781da9ea9"],
  ["University of Louisiana at Lafayette","LA","D1","Women","Basketball","https://questionnaires.armssoftware.com/729549087032"],
  ["University of Louisiana Monroe","LA","D1","Men","Basketball","https://ulmwarhawks.com/sb_output.aspx?form=6"],
  ["University of Lynchburg","VA","D3","Men","Basketball","https://forms.arirecruiting.com/lynchburg_m.basketball/2024_25"],
  ["University of Lynchburg","VA","D3","Women","Basketball","https://forms.arirecruiting.com/lynchburg_w.basketball/2024_25"],
  ["University of Maine at Augusta","ME","USCAA","Both","Basketball","https://www.umamoose.com/information/Recruiting_questionaire/basketball_questionnaire"],
  ["University of Maine at Farmington","ME","D3","Men","Basketball","https://goumfbeavers.com/sports/2022/5/9/information-forms-recruiting-mens-basketball.aspx"],
  ["University of Maryland Baltimore County","MD","D1","Men","Basketball","https://umbcretrievers.com/sb_output.aspx?form=3"],
  ["University of Maryland Baltimore County","MD","D1","Women","Basketball","https://umbcretrievers.com/sb_output.aspx?form=3"],
  ["University of Maryland, College Park","MD","D1","Women","Basketball","https://questionnaires.armssoftware.com/90b570e68719"],
  ["University of Maryland, College Park","MD","D1","Both","Basketball","https://umterps.com/form/5"],
  ["University of Maryland, College Park","MD","D1","Men","Basketball","https://questionnaires.armssoftware.com/637b2b6f576e"],
  ["University of Massachusetts Amherst","MA","D1","Both","Basketball","https://umassathletics.com/form/3"],
  ["University of Massachusetts Boston","MA","D3","Men","Basketball","https://beaconsathletics.com/sb_output.aspx?form=9"],
  ["University of Miami","FL","D1","Women","Basketball","https://questionnaires.armssoftware.com/3c349c843d42"],
  ["University of Michigan","MI","D1","Women","Basketball","https://questionnaires.armssoftware.com/b7db3742a950"],
  ["University of Michigan-Dearborn","MI","NAIA","Both","Basketball","https://athletics.umdearborn.edu/information/recruiting"],
  ["University of Minnesota","MN","D1","Women","Basketball","https://questionnaires.armssoftware.com/9b6155865a82"],
  ["University of Minnesota Crookston","MN","D2","Men","Basketball","https://questionnaires.armssoftware.com/5834ab4b585d"],
  ["University of Minnesota Morris","MN","D3","Both","Basketball","https://admissions.morris.umn.edu/register/RecruitQuestionnaire"],
  ["University of Montana Western","MT","NAIA","Men","Basketball","https://umwbulldogs.com/sb_output.aspx?form=3"],
  ["University of Montana Western","MT","NAIA","Women","Basketball","https://umwbulldogs.com/sb_output.aspx?form=3"],
  ["University of Mount Olive","NC","D2","Men","Basketball","https://questionnaires.armssoftware.com/ade03294468e"],
  ["University of Mount Olive","NC","D2","Women","Basketball","https://questionnaires.armssoftware.com/18d478013501"],
  ["University of Nebraska","NE","D1","Men","Basketball","https://questionnaires.armssoftware.com/e6b75ca567a7"],
  ["University of Nebraska","NE","D1","Women","Basketball","https://questionnaires.armssoftware.com/c5f23845f6fb"],
  ["University of Nebraska Omaha","NE","D1","Men","Basketball","https://questionnaires.armssoftware.com/24fa7e5ad0df"],
  ["University of Nebraska Omaha","NE","D1","Women","Basketball","https://questionnaires.armssoftware.com/6447c9907c49"],
  ["University of Nebraska at Kearney","NE","D2","Both","Basketball","https://lopers.com/sb_output.aspx?form=4"],
  ["University of Nevada, Reno","NV","D1","Women","Basketball","https://questionnaires.armssoftware.com/3f419f551a8e"],
  ["University of New England","ME","D3","Men","Basketball","https://athletics.une.edu/sb_output.aspx?form=29&path=mbball"],
  ["University of New England","ME","D3","Men","Football","https://questionnaires.armssoftware.com/3368ea3cabc9"],
  ["University of New Hampshire","NH","D1","Men","Basketball","https://questionnaires.armssoftware.com/113c1085775c"],
  ["University of New Hampshire","NH","D1","Women","Basketball","https://questionnaires.armssoftware.com/f52a38d4083c"],
  ["University of North Carolina Asheville","NC","D1","Men","Basketball","https://questionnaires.armssoftware.com/ae7cd96f3678"],
  ["University of North Carolina Pembroke","NC","D2","Women","Basketball","https://questionnaires.armssoftware.com/acd1d3d5e56c"],
  ["University of Northern Iowa","IA","D1","Men","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=537&sportid=15"],
  ["University of Northwestern Ohio","OH","NAIA","Both","Basketball","https://www.unoh.edu/athletics/recruit-questionnaire/"],
  ["University of Oregon","OR","D1","Women","Basketball","https://goducks.com/form/14"],
  ["University of Oregon","OR","D1","Men","Basketball","https://goducks.com/form/6"],
  ["University of Pennsylvania","PA","D1","Men","Basketball","https://questionnaires.armssoftware.com/2e4c68cbd39e"],
  ["University of Portland","OR","D1","Both","Basketball","https://portlandpilots.com/sb_output.aspx?form=39"],
  ["University of Rhode Island","RI","D1","Women","Basketball","https://questionnaires.armssoftware.com/58324baf0ee4"],
  ["University of Richmond","VA","D1","Women","Basketball","https://questionnaires.armssoftware.com/9978ab5cc532"],
  ["University of Rochester","NY","D3","Men","Basketball","https://questionnaires.armssoftware.com/ff4658a2012d"],
  ["University of Rochester","NY","D3","Women","Basketball","https://questionnaires.armssoftware.com/d5d115284340"],
  ["University of South Alabama","AL","D1","Women","Basketball","https://questionnaires.armssoftware.com/c83498187260"],
  ["University of South Carolina","SC","D1","Both","Basketball","https://gamecocksonline.com/news/2018/06/21/ot-recruiting-questionnaires-html/"],
  ["University of South Carolina Aiken","SC","D2","Both","Basketball","https://pacersports.com/sb_output.aspx?form=3"],
  ["University of South Carolina Upstate","SC","D1","Men","Basketball","https://questionnaires.armssoftware.com/671c57b9015a"],
  ["University of South Carolina Upstate","SC","D1","Women","Basketball","https://questionnaires.armssoftware.com/2ac536870b15"],
  ["University of South Dakota","SD","D1","Men","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=453&sportid=15"],
  ["University of South Florida","FL","D1","Men","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=1625&sportid=15"],
  ["University of South Florida","FL","D1","Women","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=1625&sportid=3"],
  ["University of Southern California","CA","D1","Women","Basketball","https://questionnaires.armssoftware.com/9fee7dbcce7b"],
  ["University of Southern Indiana","IN","D1","Men","Basketball","https://questionnaires.armssoftware.com/3eca5203693e"],
  ["University of Southern Indiana","IN","D1","Women","Basketball","https://questionnaires.armssoftware.com/b9356fc2664f"],
  ["University of Southern Maine","ME","D3","Men","Basketball","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=1521&ptype=recruit"],
  ["University of Southern Maine","ME","D3","Women","Basketball","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=1475&ptype=recruit"],
  ["University of Southern Mississippi","MS","D1","Men","Basketball","https://questionnaires.armssoftware.com/89fc58620285"],
  ["University of Southern Mississippi","MS","D1","Women","Basketball","https://questionnaires.armssoftware.com/076723362d4f"],
  ["University of Tennessee at Chattanooga","TN","D1","Men","Basketball","https://questionnaires.armssoftware.com/f9deb539a785"],
  ["University of Tennessee at Chattanooga","TN","D1","Women","Basketball","https://questionnaires.armssoftware.com/b6cf971cd105"],
  ["University of Texas at Austin","TX","D1","Women","Basketball","https://questionnaires.armssoftware.com/351da7501f2d"],
  ["University of Texas at Dallas","TX","D3","Both","Basketball","https://utdcomets.com/sb_output.aspx?form=3"],
  ["University of Texas at Dallas","TX","D3","Men","Basketball","https://questionnaires.armssoftware.com/bcc3263f7612"],
  ["University of Texas at Dallas","TX","D3","Women","Basketball","https://questionnaires.armssoftware.com/863bc71158fb"],
  ["University of Texas at El Paso","TX","D1","Women","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=396&sportid=3"],
  ["University of Texas at San Antonio","TX","D1","Both","Basketball","https://goutsa.com/prospective-student-athletes-questionnaires"],
  ["University of Toledo","OH","D1","Men","Basketball","https://questionnaires.armssoftware.com/8f67058ed306"],
  ["University of Toledo","OH","D1","Women","Basketball","https://questionnaires.armssoftware.com/1288dabb55a4"],
  ["University of Vermont","VT","D1","Men","Basketball","https://questionnaires.armssoftware.com/a4faa3edaa60"],
  ["University of Washington","WA","D1","Men","Basketball","https://questionnaires.armssoftware.com/d215414b6cf8"],
  ["University of West Florida","FL","D2","Men","Basketball","https://goargos.com/sb_output.aspx?form=3"],
  ["University of West Florida","FL","D2","Women","Basketball","https://goargos.com/sb_output.aspx?form=3"],
  ["University of Wisconsin-Green Bay","WI","D1","Men","Basketball","https://greenbayphoenix.com/sb_output.aspx?form=5"],
  ["University of Wisconsin-La Crosse","WI","D3","Women","Basketball","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MzMwOQ==-Li4Kb3AbbZk=&ptype=recruit"],
  ["University of Wisconsin-Parkside","WI","D2","Women","Basketball","https://questionnaires.armssoftware.com/fce8a8a8d9a0"],
  ["University of Wisconsin-Whitewater","WI","D3","Men","Basketball","https://college.jumpforward.com/questionnaire.aspx?iid=1616&sportid=15"],
  ["Virginia Tech","VA","D1","Men","Basketball","https://questionnaires.armssoftware.com/7fde1baa7859"],
  ["Virginia Tech","VA","D1","Women","Basketball","https://questionnaires.armssoftware.com/2d8352e162bd"],
  ["Wagner College","NY","D1","Men","Basketball","https://wagnerathletics.com/sb_output.aspx?form=26"],
  ["Weber State University","UT","D1","Women","Basketball","https://questionnaires.armssoftware.com/11a6aebcef7c"],
  ["Wesleyan University","CT","D3","Men","Basketball","https://questionnaires.armssoftware.com/49d9eecc58d6"],
  ["Wesleyan University","CT","D3","Women","Basketball","https://questionnaires.armssoftware.com/ea8592eb8e19"],
  ["West Liberty University","WV","D2","Men","Basketball","https://hilltoppersports.com/sb_output.aspx?form=3"],
  ["West Liberty University","WV","D2","Women","Basketball","https://hilltoppersports.com/sb_output.aspx?form=3"],
  ["West Virginia University","WV","D1","Women","Basketball","https://questionnaires.armssoftware.com/629441422ea1"],
  ["Western Connecticut State University","CT","D3","Men","Basketball","https://westconnathletics.com/sb_output.aspx?form=18"],
  ["Western Illinois University","IL","D1","Both","Basketball","https://goleathernecks.com/sb_output.aspx?form=3"],
  ["Western Illinois University","IL","D1","Men","Football","https://questionnaires.armssoftware.com/fd26d6cd3735"],
  ["Western Oklahoma State College","OK","JUCO","Men","Basketball","https://pioneers.wosc.edu/sports/mbkb/recruiting_form"],
  ["Western Oregon University","OR","D2","Men","Basketball","https://wouwolves.com/sb_output.aspx?form=6"],
  ["Williams College","MA","D3","Men","Basketball","https://questionnaires.armssoftware.com/a1cd421147b0"],
  ["WVU Potomac State College","WV","JUCO","Men","Basketball","https://www.potomacstatesports.com/recruits/mbasketball-recruits"],
  ["Walla Walla Community College","WA","JUCO","Both","Basketball","https://slate.wwcc.edu/register/athletic-recruits"],
  ["Washington State University","WA","D1","Women","Basketball","https://questionnaires.armssoftware.com/7228fbfbb7cb"],
  ["Western Oregon University","OR","D2","Women","Basketball","https://wouwolves.com/sb_output.aspx?form=42"],
  ["Whitman College","WA","D3","Women","Basketball","https://whitmanblues.com/sb_output.aspx?form=3"],
  ["Whitworth University","WA","D3","Women","Basketball","https://questionnaires.armssoftware.com/8cea7646e588"],
  ["Whitworth University","WA","D3","Men","Basketball","https://questionnaires.armssoftware.com/f62f34846591"],
  ["Winthrop University","SC","D1","Women","Basketball","https://questionnaires.armssoftware.com/c3c739347fc8"],
  ["Xavier University","OH","D1","Women","Basketball","https://questionnaires.armssoftware.com/8f1ec038f228"],
  ["Xavier University of Louisiana","LA","NAIA","Both","Basketball","https://xulagold.com/sports/2019/3/20/recruiting-questionnaires"],
  ["Yakima Valley College","WA","JUCO","Both","Basketball","https://goyaks.com/sb_output.aspx?form=3"],
  ["Alcorn State University","MS","D1","Men","Football","https://alcornsports.com/sb_output.aspx?form=3"],
  ["Arkansas Tech University","AR","D2","Men","Football","https://arkansastechsports.com/sb_output.aspx?form=3"],
  ["Auburn University","AL","D1","Men","Football","https://questionnaires.armssoftware.com/88084278386f"],
  ["Austin Peay State University","TN","D1","Men","Football","https://letsgopeay.com/sb_output.aspx?form=24"],
  ["Ball State University","IN","D1","Men","Football","https://questionnaires.armssoftware.com/489a56db71f3"],
  ["Bates College","ME","D3","Men","Football","https://questionnaires.armssoftware.com/b06e3cd6027f"],
  ["Bentley University","MA","D2","Men","Football","https://questionnaires.armssoftware.com/de9c5d168823"],
  ["Bethel University","MN","D3","Men","Football","https://athletics.bethel.edu/sports/2023/9/14/recruits.aspx?path=football"],
  ["Boise State University","ID","D1","Men","Football","https://questionnaires.armssoftware.com/654c9875b45c"],
  ["Boston College","MA","D1","Men","Football","https://questionnaires.armssoftware.com/10bc896ebffd"],
  ["Bowling Green State University","OH","D1","Men","Football","https://questionnaires.armssoftware.com/da9ecb9101b1"],
  ["Briar Cliff University","IA","NAIA","Men","Football","https://bcuchargers.com/sports/2021/1/7/football-recruiting-form.aspx"],
  ["Brown University","RI","D1","Men","Football","https://questionnaires.armssoftware.com/e611bb1201e4"],
  ["Carnegie Mellon University","PA","D3","Men","Football","https://questionnaires.armssoftware.com/76a7d2b99313"],
  ["Central Michigan University","MI","D1","Men","Football","https://questionnaires.armssoftware.com/6b6c8f52db3f"],
  ["Central Washington University","WA","D2","Men","Football","https://wildcatsports.com/sb_output.aspx?form=3"],
  ["Claremont-Mudd-Scripps Colleges","CA","D3","Men","Football","https://questionnaires.armssoftware.com/419df429a557"],
  ["Colorado Mesa University","CO","D2","Men","Football","https://cmumavericks.com/sb_output.aspx?form=2"],
  ["Colorado School of Mines","CO","D2","Men","Football","https://questionnaires.armssoftware.com/6b9feb2d5656"],
  ["Colorado State University","CO","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=1606&sportid=18"],
  ["Columbia University","NY","D1","Men","Football","https://questionnaires.armssoftware.com/a11c89254bde"],
  ["Concordia University Wisconsin","WI","D3","Men","Football","https://cuwfalcons.com/sports/2025/7/3/football-recruit-me.aspx"],
  ["Dartmouth College","NH","D1","Men","Football","https://questionnaires.armssoftware.com/03ad0636b738"],
  ["Davidson College","NC","D1","Men","Football","https://questionnaires.armssoftware.com/9fd3f4e0e154"],
  ["Delaware State University","DE","D1","Men","Football","https://questionnaires.armssoftware.com/d50b35477ad7"],
  ["Dickinson State University","ND","NAIA","Men","Football","https://dsubluehawks.com/sb_output.aspx?form=3"],
  ["Eastern Kentucky University","KY","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=1637&sportid=54"],
  ["Eastern Michigan University","MI","D1","Men","Football","https://questionnaires.armssoftware.com/0b95647b5489"],
  ["Elmhurst University","IL","D3","Men","Football","https://questionnaires.armssoftware.com/a30fffca72ca"],
  ["Fairmont State University","WV","D2","Men","Football","https://fightingfalcons.com/sb_output.aspx?form=24"],
  ["Ferris State University","MI","D2","Men","Football","https://forms.gle/AVDZMbYmBMequJCc9"],
  ["Florida Atlantic University","FL","D1","Men","Football","https://questionnaires.armssoftware.com/4f0d0d975c59"],
  ["Franklin & Marshall College","PA","D3","Men","Football","https://questionnaires.armssoftware.com/ce4f3c984618"],
  ["Fresno State University","CA","D1","Men","Football","https://questionnaires.armssoftware.com/43d0748bd98a"],
  ["Gardner-Webb University","NC","D1","Men","Football","https://questionnaires.armssoftware.com/85948d591686"],
  ["George Fox University","OR","D3","Men","Football","https://athletics.georgefox.edu/sb_output.aspx?form=3"],
  ["Grambling State University","LA","D1","Men","Football","https://gsutigers.com/sb_output.aspx?form=3"],
  ["Harvard University","MA","D1","Men","Football","https://questionnaires.armssoftware.com/2adb5596b93b"],
  ["Indiana University Bloomington","IN","D1","Men","Football","https://questionnaires.armssoftware.com/ee805559225c"],
  ["Kansas State University","KS","D1","Men","Football","https://questionnaires.armssoftware.com/8fd884a36fbc"],
  ["Kutztown University","PA","D2","Men","Football","https://questionnaires.armssoftware.com/b53971ecd6df"],
  ["Lewis & Clark College","OR","D3","Men","Football","https://apply.lclark.edu/register/recruit"],
  ["Louisiana Tech University","LA","D1","Men","Football","https://questionnaires.armssoftware.com/ae17badbf668"],
  ["Lyon College","AR","NAIA","Men","Football","https://lyonscots.com/sb_output.aspx?form=3"],
  ["Madonna University","MI","NAIA","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjM5NTU=-tXENfsPqgdY=&ptype=recruit"],
  ["McDaniel College","MD","D3","Men","Football","https://mcdanielathletics.com/sb_output.aspx?form=3"],
  ["McNeese State University","LA","D1","Men","Football","https://mcneesesports.com/sb_output.aspx?form=3&tab=prospectiveathleteform"],
  ["Mercer University","GA","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=500&sportid=54"],
  ["Mercyhurst University","PA","D1","Men","Football","https://questionnaires.armssoftware.com/d236e1ddcdc1"],
  ["Merrimack College","MA","D1","Men","Football","https://questionnaires.armssoftware.com/db3ff541efa9"],
  ["Miami University","OH","D1","Men","Football","https://questionnaires.armssoftware.com/8ec82a98b444"],
  ["Millersville University","PA","D2","Men","Football","https://questionnaires.armssoftware.com/2b06d027b120"],
  ["Minnesota State University Mankato","MN","D2","Men","Football","https://questionnaires.armssoftware.com/cbe67caed9e3"],
  ["Mississippi Valley State University","MS","D1","Men","Football","https://mvsusports.com/sb_output.aspx?form=3"],
  ["Missouri State University","MO","D1","Men","Football","https://questionnaires.armssoftware.com/cfea5c47a460"],
  ["Missouri University of Science and Technology","MO","D2","Men","Football","https://questionnaires.armssoftware.com/7db0d273d7d8"],
  ["Monmouth University","NJ","D1","Men","Football","https://questionnaires.armssoftware.com/91eeff38abfc"],
  ["Montana State University","MT","D1","Men","Football","https://questionnaires.armssoftware.com/095d632436ca"],
  ["Montana Technological University","MT","NAIA","Men","Football","https://godiggers.com/sb_output.aspx?form=3"],
  ["Monterey Peninsula College","CA","JUCO","Men","Football","https://docs.google.com/forms/d/e/1FAIpQLSfLhXW0FaSLHspwwILQJR0OTs_u9bVsscTjT1vqyDiC3Swt7A/viewform"],
  ["Morgan State University","MD","D1","Men","Football","https://morganstatebears.com/sb_output.aspx?form=3"],
  ["Navarro College","TX","JUCO","Men","Football","https://navarrobulldogs.com/sb_output.aspx?form=3"],
  ["Nichols College","MA","D3","Men","Football","https://slate.nichols.edu/register/footballrecruitment"],
  ["Norfolk State University","VA","D1","Men","Football","https://questionnaires.armssoftware.com/46973fd70003"],
  ["North Carolina State University","NC","D1","Men","Football","https://questionnaires.armssoftware.com/fa5122606469"],
  ["North Dakota State University","ND","D1","Men","Football","https://questionnaires.armssoftware.com/8f1dc9c11e14"],
  ["Northern Arizona University","AZ","D1","Men","Football","https://questionnaires.armssoftware.com/8f95299bab36"],
  ["Northern State University","SD","D2","Men","Football","https://nsuwolves.com/sb_output.aspx?form=7"],
  ["Norwich University","VT","D3","Men","Football","https://connect.norwich.edu/register/athlete"],
  ["Ohio University","OH","D1","Men","Football","https://questionnaires.armssoftware.com/233a2d93ee59"],
  ["Olivet Nazarene University","IL","NAIA","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=1812&sportid=18"],
  ["Ouachita Baptist University","AR","D2","Men","Football","https://obutigers.com/sb_output.aspx?form=3"],
  ["Pacific Lutheran University","WA","D3","Men","Football","https://questionnaires.armssoftware.com/592d5a8668d8"],
  ["Plymouth State University","NH","D3","Men","Football","https://athletics.plymouth.edu/sports/2020/8/6/football-front-rush-recruit-form.aspx"],
  ["Portland State University","OR","D1","Men","Football","https://goviks.com/sb_output.aspx?form=20"],
  ["Purdue University","IN","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=1670&sportid=54"],
  ["Rocky Mountain College","MT","NAIA","Men","Football","https://forms.gle/oJb2Vdnj59FCbacAA"],
  ["Rowan University","NJ","D3","Men","Football","https://questionnaires.armssoftware.com/f7989855e660"],
  ["Sacred Heart University","CT","D1","Men","Football","https://questionnaires.armssoftware.com/7800c1f17a4a"],
  ["Saint Anselm College","NH","D2","Men","Football","https://questionnaires.armssoftware.com/3bd072bd5f12"],
  ["Sam Houston State University","TX","D1","Men","Football","https://questionnaires.armssoftware.com/6a16f89fe9a4"],
  ["San Jose State University","CA","D1","Men","Football","https://questionnaires.armssoftware.com/a685a82d7583"],
  ["Sewanee: The University of the South","TN","D3","Men","Football","https://questionnaires.armssoftware.com/f9d11f21fdaf"],
  ["South Carolina State University","SC","D1","Men","Football","https://questionnaires.armssoftware.com/d8ebb8308ef1"],
  ["Southern Illinois University","IL","D1","Men","Football","https://questionnaires.armssoftware.com/4a091efa1362"],
  ["Southern University","LA","D1","Men","Football","https://gojagsports.com/sb_output.aspx?form=3"],
  ["Southern Utah University","UT","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?DB_OEM_ID=20100&iid=1675&sportid=54"],
  ["St. Olaf College","MN","D3","Men","Football","https://athletics.stolaf.edu/sports/2016/9/14/football-recruit-questionnaire"],
  ["Stephen F. Austin State University","TX","D1","Men","Football","https://questionnaires.armssoftware.com/01b15e0e7694"],
  ["Stevenson University","MD","D3","Men","Football","https://gomustangsports.com/sb_output.aspx?form=5"],
  ["Syracuse University","NY","D1","Men","Football","https://questionnaires.armssoftware.com/a413b021b677"],
  ["Temple University","PA","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=1723&sportid=18"],
  ["Towson University","MD","D1","Men","Football","https://questionnaires.armssoftware.com/bcaa9def7793"],
  ["Troy University","AL","D1","Men","Football","https://troytrojans.com/sb_output.aspx?form=3"],
  ["Tufts University","MA","D3","Men","Football","https://questionnaires.armssoftware.com/938619048f90"],
  ["Tulane University","LA","D1","Men","Football","https://questionnaires.armssoftware.com/1c01a8dbf7a3"],
  ["Union College","NY","D3","Men","Football","https://questionnaires.armssoftware.com/42d8e6235983"],
  ["United States Air Force Academy","CO","D1","Men","Football","https://questionnaires.armssoftware.com/eff272a5aeb4"],
  ["University of Akron","OH","D1","Men","Football","https://questionnaires.armssoftware.com/3242f548bc75"],
  ["University of Arkansas","AR","D1","Men","Football","https://questionnaires.armssoftware.com/567edf1eacb2"],
  ["University of California, Davis","CA","D1","Men","Football","https://questionnaires.armssoftware.com/54fb93553a2c"],
  ["University of California, Los Angeles","CA","D1","Men","Football","https://questionnaires.armssoftware.com/74c822368ab9"],
  ["University of Central Arkansas","AR","D1","Men","Football","https://ucasports.com/sb_output.aspx?form=3"],
  ["University of Central Oklahoma","OK","D2","Men","Football","https://questionnaires.armssoftware.com/4e64987dd835"],
  ["University of Charleston","WV","D2","Men","Football","https://ucgoldeneagles.com/sb_output.aspx?form=3"],
  ["University of Cincinnati","OH","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=379&sportid=18"],
  ["University of Colorado","CO","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=1684&sportid=18"],
  ["University of Connecticut","CT","D1","Men","Football","https://questionnaires.armssoftware.com/a34f74e9b093"],
  ["University of Georgia","GA","D1","Men","Football","https://questionnaires.armssoftware.com/7443102ccb8e"],
  ["University of Hawai'i at Mānoa","HI","D1","Men","Football","https://questionnaires.armssoftware.com/79737af39e0a"],
  ["University of Idaho","ID","D1","Men","Football","https://questionnaires.armssoftware.com/2a7618939f4f"],
  ["University of Illinois","IL","D1","Men","Football","https://questionnaires.armssoftware.com/5c988717357b"],
  ["University of Louisiana Monroe","LA","D1","Men","Football","https://ulmwarhawks.com/sb_output.aspx?form=7"],
  ["University of Maine","ME","D1","Men","Football","https://questionnaires.armssoftware.com/66a51f31ef1b"],
  ["University of Maryland, College Park","MD","D1","Men","Football","https://questionnaires.armssoftware.com/b37f2f0aac44"],
  ["University of Montana","MT","D1","Men","Football","https://questionnaires.armssoftware.com/b0fb10cd0c64"],
  ["University of Montana Western","MT","NAIA","Men","Football","https://umwbulldogs.com/sb_output.aspx?form=3"],
  ["University of Nebraska","NE","D1","Men","Football","https://questionnaires.armssoftware.com/d388bb15000c"],
  ["University of Nevada, Reno","NV","D1","Men","Football","https://questionnaires.armssoftware.com/6f8b6c2472a1"],
  ["University of New Mexico","NM","D1","Men","Football","https://questionnaires.armssoftware.com/fc6335185ee7"],
  ["University of North Carolina Pembroke","NC","D2","Men","Football","https://questionnaires.armssoftware.com/f13f023492fb"],
  ["University of North Dakota","ND","D1","Men","Football","https://questionnaires.armssoftware.com/008db4e612c4"],
  ["University of Northern Iowa","IA","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=537&sportid=54"],
  ["University of Pennsylvania","PA","D1","Men","Football","https://questionnaires.armssoftware.com/a8e4bf5dd078"],
  ["University of Puget Sound","WA","D3","Men","Football","https://questionnaires.armssoftware.com/10cddf2394fc"],
  ["University of Rhode Island","RI","D1","Men","Football","https://questionnaires.armssoftware.com/cfa3d431c131"],
  ["University of Richmond","VA","D1","Men","Football","https://questionnaires.armssoftware.com/9b3dbbe78d24"],
  ["University of Rochester","NY","D3","Men","Football","https://questionnaires.armssoftware.com/92a4ac084b87"],
  ["University of South Alabama","AL","D1","Men","Football","https://questionnaires.armssoftware.com/d043922d4bc0"],
  ["University of South Dakota","SD","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=453&sportid=54"],
  ["University of South Florida","FL","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=1625&sportid=18"],
  ["University of Southern California","CA","D1","Men","Football","https://questionnaires.armssoftware.com/b91abe2ae0c8"],
  ["University of Southern Mississippi","MS","D1","Men","Football","https://questionnaires.armssoftware.com/8714178713d4"],
  ["University of Texas at El Paso","TX","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=396&sportid=54"],
  ["University of Toledo","OH","D1","Men","Football","https://questionnaires.armssoftware.com/97ef9cb72419"],
  ["University of Tulsa","OK","D1","Men","Football","https://questionnaires.armssoftware.com/0596f42dbdd9"],
  ["University of Utah","UT","D1","Men","Football","https://questionnaires.armssoftware.com/c15fb5f63631"],
  ["University of Virginia","VA","D1","Men","Football","https://questionnaires.armssoftware.com/5eb2b0c4eed7"],
  ["University of West Florida","FL","D2","Men","Football","https://goargos.com/sb_output.aspx?form=3"],
  ["University of Wisconsin","WI","D1","Men","Football","https://questionnaires.armssoftware.com/73384a600a7f"],
  ["University of Wisconsin-Eau Claire","WI","D3","Men","Football","https://blugolds.com/sports/2023/7/20/fb-recruiting.aspx"],
  ["University of Wyoming","WY","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=556&sportid=54"],
  ["Wake Forest University","NC","D1","Men","Football","https://questionnaires.armssoftware.com/b35995e9775c"],
  ["Washington State University","WA","D1","Men","Football","https://questionnaires.armssoftware.com/07fbe4e87211"],
  ["Weber State University","UT","D1","Men","Football","https://questionnaires.armssoftware.com/7d8f54310bb0"],
  ["Wesleyan University","CT","D3","Men","Football","https://questionnaires.armssoftware.com/984f54edb144"],
  ["West Liberty University","WV","D2","Men","Football","https://hilltoppersports.com/sb_output.aspx?form=3"],
  ["West Virginia Wesleyan College","WV","D2","Men","Football","https://bobcats.wvwc.edu/"],
  ["Western Oregon University","OR","D2","Men","Football","https://wouwolves.com/sb_output.aspx?form=62"],
  ["Williams College","MA","D3","Men","Football","https://questionnaires.armssoftware.com/c2f11e14031e"],
  ["Youngstown State University","OH","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=1593&sportid=54"],
  ["University of Notre Dame","IN","D1","Men","Football","https://questionnaires.armssoftware.com/f0393f4128e2"],
  ["Georgia State University","GA","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=564&sportid=54"],
  ["Samford University","AL","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=1582&sportid=54"],
  ["University of Louisville","KY","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=502&sportid=18"],
  // Filed as "Virginia Tech" (2026-12-04) so it sits on the Virginia Tech page,
  // the one Google shows for "virginia tech football recruiting questionnaire".
  // Under the long name it made a second page Google rarely showed. The long
  // name's JumpForward men's basketball row was dropped the same day: Virginia
  // Tech's own basketball page links the ARMS form already listed below.
  ["Virginia Tech","VA","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=472&sportid=18"],
  ["West Virginia University","WV","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=1599&sportid=18"],
  ["Western Kentucky University","KY","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=370&sportid=18"],
  ["Academy of Art University","CA","D2","Men","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=1748&sportid=21"],
  ["Alcorn State University","MS","D1","Women","Soccer","https://alcornsports.com/sb_output.aspx?form=3"],
  ["Angelo State University","TX","D2","Women","Soccer","https://questionnaires.armssoftware.com/a9f759adc54d"],
  ["Arizona State University","AZ","D1","Women","Soccer","https://questionnaires.armssoftware.com/da2cc671ee6a"],
  ["Ashland University","OH","D2","Men","Soccer","https://questionnaires.armssoftware.com/753ab1ef9787"],
  ["Ashland University","OH","D2","Women","Soccer","https://questionnaires.armssoftware.com/5f74f3846c98"],
  ["Auburn University","AL","D1","Women","Soccer","https://questionnaires.armssoftware.com/4ffca7bc9674"],
  ["Ball State University","IN","D1","Women","Soccer","https://questionnaires.armssoftware.com/d71ed3c6e11f"],
  ["Bates College","ME","D3","Women","Soccer","https://questionnaires.armssoftware.com/d55fbe03ca8e"],
  ["Baylor University","TX","D1","Women","Soccer","https://questionnaires.armssoftware.com/3afafc86a273"],
  ["Bentley University","MA","D2","Men","Soccer","https://questionnaires.armssoftware.com/f58aef47b839"],
  ["Bentley University","MA","D2","Women","Soccer","https://questionnaires.armssoftware.com/7cacd0559ad7"],
  ["Bethel University","MN","D3","Men","Soccer","https://athletics.bethel.edu/sports/2023/9/14/recruits.aspx?path=msoc"],
  ["Bethel University","MN","D3","Women","Soccer","https://athletics.bethel.edu/sports/2023/9/14/recruits.aspx?path=wsoc"],
  ["Boise State University","ID","D1","Women","Soccer","https://questionnaires.armssoftware.com/b27d8322eb94"],
  ["Boston College","MA","D1","Men","Soccer","https://questionnaires.armssoftware.com/a90796c642b5"],
  ["Boston College","MA","D1","Women","Soccer","https://questionnaires.armssoftware.com/3b4586f2e967"],
  ["Boston University","MA","D1","Men","Soccer","https://questionnaires.armssoftware.com/3585708e2ece"],
  ["Boston University","MA","D1","Women","Soccer","https://questionnaires.armssoftware.com/76c4f1aa1b2e"],
  ["Bowling Green State University","OH","D1","Men","Soccer","https://questionnaires.armssoftware.com/b4c91f280175"],
  ["Bowling Green State University","OH","D1","Women","Soccer","https://questionnaires.armssoftware.com/1f4b5df4e4ac"],
  ["Brandeis University","MA","D3","Men","Soccer","https://questionnaires.armssoftware.com/d14935fd4e58"],
  ["Brown University","RI","D1","Men","Soccer","https://questionnaires.armssoftware.com/71228f436238"],
  ["Brown University","RI","D1","Women","Soccer","https://questionnaires.armssoftware.com/42439ec9e2ed"],
  ["Bushnell University","OR","NAIA","Women","Soccer","https://bushnellbeacons.com/sb_output.aspx?form=25"],
  ["Bushnell University","OR","NAIA","Men","Soccer","https://bushnellbeacons.com/sb_output.aspx?form=24"],
  ["California Polytechnic State University","CA","D1","Men","Soccer","https://questionnaires.armssoftware.com/c99587ec5515"],
  ["California Polytechnic State University","CA","D1","Women","Soccer","https://questionnaires.armssoftware.com/888398367064"],
  ["California State University, Northridge","CA","D1","Men","Soccer","https://questionnaires.armssoftware.com/1c8df28f9016"],
  ["California State University, Northridge","CA","D1","Women","Soccer","https://questionnaires.armssoftware.com/eda926ad242e"],
  ["Carleton College","MN","D3","Men","Soccer","https://questionnaires.armssoftware.com/279614fcf85f"],
  ["Carnegie Mellon University","PA","D3","Men","Soccer","https://questionnaires.armssoftware.com/9345af192503"],
  ["Carnegie Mellon University","PA","D3","Women","Soccer","https://questionnaires.armssoftware.com/75e49a9c4039"],
  ["Central Washington University","WA","D2","Women","Soccer","https://wildcatsports.com/sb_output.aspx?form=3"],
  ["Claremont-Mudd-Scripps Colleges","CA","D3","Men","Soccer","https://questionnaires.armssoftware.com/b9cf2a7bf971"],
  ["Clark College","WA","JUCO","Both","Soccer","https://clarkpenguins.com/sb_output.aspx?form=3"],
  ["Clemson University","SC","D1","Women","Soccer","https://questionnaires.armssoftware.com/e3ad8fa53093"],
  ["Coastal Bend College","TX","JUCO","Men","Soccer","https://www.cbcathletics.com/sports/msoc/recruit"],
  ["College of Southern Nevada","NV","JUCO","Men","Soccer","https://csncoyotes.com/sb_output.aspx?form=3"],
  ["Colorado State University Pueblo","CO","D2","Women","Soccer","https://questionnaires.armssoftware.com/d4aed0b1c2cd"],
  ["Columbia Basin College","WA","JUCO","Women","Soccer","https://cbchawks.com/sb_output.aspx?form=1020"],
  ["Columbia Basin College","WA","JUCO","Men","Soccer","https://cbchawks.com/sb_output.aspx?form=1019"],
  ["Columbia University","NY","D1","Men","Soccer","https://questionnaires.armssoftware.com/2608c9e1b53a"],
  ["Columbia University","NY","D1","Women","Soccer","https://questionnaires.armssoftware.com/c85cb5b4c010"],
  ["Concordia University Irvine","CA","D2","Men","Soccer","https://questionnaires.armssoftware.com/f9c06f86cb90"],
  ["Concordia University Irvine","CA","D2","Women","Soccer","https://questionnaires.armssoftware.com/66faf90698ca"],
  ["Concordia University Wisconsin","WI","D3","Men","Soccer","https://cuwfalcons.com/sports/2025/7/3/mens-soccer-recruit-me.aspx"],
  ["Concordia University Wisconsin","WI","D3","Women","Soccer","https://cuwfalcons.com/sports/2025/7/3/womens-soccer-recruit-me.aspx"],
  ["Corban University","OR","NAIA","Both","Soccer","https://corbanwarriors.com/sb_output.aspx?form=3&tab=prospectivestudent-athletequestionnaire"],
  ["Creighton University","NE","D1","Men","Soccer","https://gocreighton.com/form/3"],
  ["Creighton University","NE","D1","Women","Soccer","https://gocreighton.com/form/3"],
  ["Dakota Wesleyan University","SD","NAIA","Men","Soccer","https://www.dwu.edu/Form-Mens-Soccer-Questionnaire"],
  ["Dartmouth College","NH","D1","Men","Soccer","https://questionnaires.armssoftware.com/1aa3c953eb39"],
  ["Dartmouth College","NH","D1","Women","Soccer","https://questionnaires.armssoftware.com/ef147baa2a64"],
  ["Davidson College","NC","D1","Men","Soccer","https://questionnaires.armssoftware.com/ec344e1777fd"],
  ["Davidson College","NC","D1","Women","Soccer","https://questionnaires.armssoftware.com/958345f15d10"],
  ["Drake University","IA","D1","Men","Soccer","https://questionnaires.armssoftware.com/8f6585279e17"],
  ["Drexel University","PA","D1","Men","Soccer","https://questionnaires.armssoftware.com/8e1c712fd22e"],
  ["Drexel University","PA","D1","Women","Soccer","https://questionnaires.armssoftware.com/d858beb9129a"],
  ["Duke University","NC","D1","Men","Soccer","https://questionnaires.armssoftware.com/53edda1ddb41"],
  ["Duke University","NC","D1","Women","Soccer","https://questionnaires.armssoftware.com/e30a0fa07878"],
  ["East Tennessee State University","TN","D1","Women","Soccer","https://questionnaires.armssoftware.com/1a80fa9ed0a3"],
  ["Eastern Michigan University","MI","D1","Women","Soccer","https://questionnaires.armssoftware.com/7cca99af3ee2"],
  ["Eastern Oregon University","OR","NAIA","Both","Soccer","https://eousports.com/sb_output.aspx?form=3"],
  ["Edmonds College","WA","JUCO","Both","Soccer","https://www.edmonds.edu/campus-life/triton-athletics/prosp-athlete-form.html"],
  ["Emory University","GA","D3","Men","Soccer","https://questionnaires.armssoftware.com/03bcc037c123"],
  ["Emory University","GA","D3","Women","Soccer","https://questionnaires.armssoftware.com/2451c505d2c4"],
  ["Everett Community College","WA","JUCO","Women","Soccer","https://athletics.everettcc.edu/Recruits/Recruiting_Form_-_Women-s_Soccer"],
  ["Everett Community College","WA","JUCO","Men","Soccer","https://athletics.everettcc.edu/Recruits/Recruiting_Form_-_Men-s_Soccer"],
  ["Fairmont State University","WV","D2","Women","Soccer","https://fightingfalcons.com/sb_output.aspx?form=17"],
  ["Florida Atlantic University","FL","D1","Women","Soccer","https://questionnaires.armssoftware.com/713c3f2f2b95"],
  ["Fordham University","NY","D1","Men","Soccer","https://fordhamsports.com/sb_output.aspx?form=3"],
  ["Franklin & Marshall College","PA","D3","Men","Soccer","https://questionnaires.armssoftware.com/d3929e1cc3fe"],
  ["Franklin & Marshall College","PA","D3","Women","Soccer","https://questionnaires.armssoftware.com/75120e745b81"],
  ["Fresno State University","CA","D1","Women","Soccer","https://questionnaires.armssoftware.com/3144b8dc1bda"],
  ["Gardner-Webb University","NC","D1","Men","Soccer","https://questionnaires.armssoftware.com/bc9fddb829ad"],
  ["Gardner-Webb University","NC","D1","Women","Soccer","https://questionnaires.armssoftware.com/024db0867d15"],
  ["GateWay Community College","AZ","JUCO","Men","Soccer","https://questionnaires.armssoftware.com/34ba3871ffd9"],
  ["GateWay Community College","AZ","JUCO","Women","Soccer","https://questionnaires.armssoftware.com/515e1597c8f1"],
  ["George Fox University","OR","D3","Both","Soccer","https://athletics.georgefox.edu/sb_output.aspx?form=3"],
  ["Georgetown University","DC","D1","Men","Soccer","https://questionnaires.armssoftware.com/90f7d68c208b"],
  ["Georgia Southern University","GA","D1","Men","Soccer","https://questionnaires.armssoftware.com/350ec954fad8"],
  ["Georgia Southern University","GA","D1","Women","Soccer","https://questionnaires.armssoftware.com/c6e5fb83dbce"],
  ["Gonzaga University","WA","D1","Both","Soccer","https://gozags.com/sb_output.aspx?form=3"],
  ["Gonzaga University","WA","D1","Women","Soccer","https://questionnaires.armssoftware.com/2a751b8a2ebe"],
  ["Grambling State University","LA","D1","Women","Soccer","https://gsutigers.com/sb_output.aspx?form=3"],
  ["Grand Canyon University","AZ","D1","Women","Soccer","https://gculopes.com/form/94"],
  ["Grand Canyon University","AZ","D1","Men","Soccer","https://gculopes.com/form/94"],
  ["Grays Harbor College","WA","JUCO","Women","Soccer","https://ghcathletics.com/sb_output.aspx?form=3"],
  ["Harvard University","MA","D1","Men","Soccer","https://questionnaires.armssoftware.com/f3ce48ff2375"],
  ["Hawai'i Pacific University","HI","D2","Men","Soccer","https://questionnaires.armssoftware.com/e034dc2b6256"],
  ["Highline College","WA","JUCO","Both","Soccer","https://highlineathletics.com/sb_output.aspx?form=3"],
  ["Idaho State University","ID","D1","Women","Soccer","https://questionnaires.armssoftware.com/a0c31a09903d"],
  ["Indiana University Bloomington","IN","D1","Women","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=436&sportid=9"],
  ["Iona University","NY","D1","Women","Soccer","https://questionnaires.armssoftware.com/204efd4a14e1"],
  ["Iowa State University","IA","D1","Women","Soccer","https://questionnaires.armssoftware.com/a1a044b7fb40"],
  ["Ithaca College","NY","D3","Men","Soccer","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjIxMDc=-XxdgMpWE5AY=&ptype=recruit"],
  ["Ithaca College","NY","D3","Women","Soccer","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjIxMDg=-P5itkD5TXvU=&ptype=recruit"],
  ["Kent State University","OH","D1","Women","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=339&sportid=9"],
  ["Kutztown University","PA","D2","Women","Soccer","https://questionnaires.armssoftware.com/f8d95eeacf9a"],
  ["Lane Community College","OR","JUCO","Men","Soccer","https://www.lanetitans.com/sports/msoc/2018-19/questionnaire"],
  ["Lewis & Clark College","OR","D3","Both","Soccer","https://apply.lclark.edu/register/recruit"],
  ["Long Beach State University","CA","D1","Women","Soccer","https://questionnaires.armssoftware.com/b76884fb22bd"],
  ["Louisiana State University","LA","D1","Women","Soccer","https://questionnaires.armssoftware.com/f39aa5844321"],
  ["Lower Columbia College","WA","JUCO","Women","Soccer","https://lccreddevils.com/sb_output.aspx?form=3"],
  ["Lyon College","AR","NAIA","Men","Soccer","https://lyonscots.com/sb_output.aspx?form=3"],
  ["Lyon College","AR","NAIA","Women","Soccer","https://lyonscots.com/sb_output.aspx?form=3"],
  ["Macalester College","MN","D3","Women","Soccer","https://forms.arirecruiting.com/forms/macalestercollege_w.soccer/form"],
  ["Manhattan University","NY","D1","Men","Soccer","https://questionnaires.armssoftware.com/b6fefd5ef957"],
  ["Marquette University","WI","D1","Men","Soccer","https://gomarquette.com/form/1080"],
  ["McDaniel College","MD","D3","Men","Soccer","https://mcdanielathletics.com/sb_output.aspx?form=3"],
  ["McDaniel College","MD","D3","Women","Soccer","https://mcdanielathletics.com/sb_output.aspx?form=3"],
  ["McNeese State University","LA","D1","Women","Soccer","https://mcneesesports.com/sb_output.aspx?form=3&tab=prospectiveathleteform"],
  ["Mercyhurst University","PA","D1","Men","Soccer","https://questionnaires.armssoftware.com/f68d2d9f13c9"],
  ["Mercyhurst University","PA","D1","Women","Soccer","https://questionnaires.armssoftware.com/ea1a983cf352"],
  ["Merrimack College","MA","D1","Men","Soccer","https://questionnaires.armssoftware.com/926718fcd365"],
  ["Merrimack College","MA","D1","Women","Soccer","https://questionnaires.armssoftware.com/b7a0978db6c1"],
  ["Miami University","OH","D1","Women","Soccer","https://questionnaires.armssoftware.com/96637152d31b"],
  ["Michigan State University","MI","D1","Men","Soccer","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MTA1NDc=-g/Pntk9ljUg=&ptype=recruit"],
  ["Michigan State University","MI","D1","Women","Soccer","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjM3OTY=-PzbWioXlJsM=&ptype=recruit"],
  ["Middle Georgia State University","GA","NAIA","Men","Soccer","https://mgaknights.com/sb_output.aspx?form=3"],
  ["Millersville University","PA","D2","Men","Soccer","https://questionnaires.armssoftware.com/9bbee4d008b2"],
  ["Millersville University","PA","D2","Women","Soccer","https://questionnaires.armssoftware.com/de17facdb996"],
  ["Mississippi State University","MS","D1","Women","Soccer","https://hailstate.com/sb_output.aspx?form=2041"],
  ["Mississippi Valley State University","MS","D1","Women","Soccer","https://mvsusports.com/sb_output.aspx?form=3"],
  ["Missouri State University","MO","D1","Men","Soccer","https://questionnaires.armssoftware.com/96842adff667"],
  ["Missouri State University","MO","D1","Women","Soccer","https://questionnaires.armssoftware.com/0408d203b824"],
  ["Monterey Peninsula College","CA","JUCO","Men","Soccer","https://docs.google.com/forms/d/e/1FAIpQLSfpl07PNX1wbavVAg9Xw9R0A10Z1CINTtsUEw6hGW8dCaiS0w/viewform"],
  ["Mount St. Mary's University","MD","D1","Men","Soccer","https://questionnaires.armssoftware.com/18c71c4c2666"],
  ["Mount St. Mary's University","MD","D1","Women","Soccer","https://questionnaires.armssoftware.com/bbf78c333b68"],
  ["Navarro College","TX","JUCO","Women","Soccer","https://navarrobulldogs.com/sb_output.aspx?form=3"],
  ["New Jersey Institute of Technology","NJ","D1","Women","Soccer","https://questionnaires.armssoftware.com/a533ccf4606f"],
  ["Niagara University","NY","D1","Men","Soccer","https://purpleeagles.com/sb_output.aspx?form=3"],
  ["Niagara University","NY","D1","Women","Soccer","https://purpleeagles.com/sb_output.aspx?form=3"],
  ["North Dakota State University","ND","D1","Women","Soccer","https://questionnaires.armssoftware.com/c56ae03b6138"],
  ["Northern Arizona University","AZ","D1","Women","Soccer","https://questionnaires.armssoftware.com/bde5299804f6"],
  ["Northern State University","SD","D2","Women","Soccer","https://nsuwolves.com/sb_output.aspx?form=2"],
  ["Northwest University","WA","NAIA","Both","Soccer","https://nueagles.com/sb_output.aspx?form=3"],
  ["Northwestern University","IL","D1","Women","Soccer","https://questionnaires.armssoftware.com/a0a2358c88f7"],
  ["Northwestern University","IL","D1","Men","Football","https://questionnaires.armssoftware.com/67cf6d4944fe"],
  ["Norwich University","VT","D3","Men","Soccer","https://norwichathletics.com/sb_output.aspx?form=3"],
  ["Norwich University","VT","D3","Women","Soccer","https://norwichathletics.com/sb_output.aspx?form=3"],
  ["Occidental College","CA","D3","Men","Soccer","https://questionnaires.armssoftware.com/dc26d508674f"],
  ["Occidental College","CA","D3","Women","Soccer","https://questionnaires.armssoftware.com/0edbd2e6e252"],
  ["Oklahoma Baptist University","OK","D2","Women","Soccer","https://questionnaires.armssoftware.com/fcaeb69c9478"],
  ["Old Dominion University","VA","D1","Women","Soccer","https://questionnaires.armssoftware.com/68685a2e9eda"],
  ["Olivet Nazarene University","IL","NAIA","Women","Soccer","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=NzIzMA==-pH9ynRDtJ7s=&ptype=recruit"],
  ["Oregon Institute of Technology","OR","NAIA","Both","Soccer","https://oregontechowls.com/sb_output.aspx?form=3"],
  ["Oregon State University","OR","D1","Women","Soccer","https://osubeavers.com/sports/2012/3/19/208343622"],
  ["Ottawa University Arizona","AZ","NAIA","Women","Soccer","https://college.captainu.com/ottawa-university-arizona/womens/soccer/questionnaire"],
  ["Ottawa University Arizona","AZ","NAIA","Men","Soccer","https://college.captainu.com/ottawa-university-arizona/mens/soccer/questionnaire"],
  ["Ouachita Baptist University","AR","D2","Men","Soccer","https://obutigers.com/sb_output.aspx?form=3"],
  ["Ouachita Baptist University","AR","D2","Women","Soccer","https://obutigers.com/sb_output.aspx?form=3"],
  ["Pacific Lutheran University","WA","D3","Men","Soccer","https://questionnaires.armssoftware.com/8b0e709ca8e7"],
  ["Pacific Lutheran University","WA","D3","Women","Soccer","https://questionnaires.armssoftware.com/92d520af9a12"],
  ["Pennsylvania State University","PA","D1","Men","Soccer","https://questionnaires.armssoftware.com/0e60bc2ee1c0"],
  ["Pennsylvania State University","PA","D1","Women","Soccer","https://questionnaires.armssoftware.com/97bcf0e0d537"],
  ["Pepperdine University","CA","D1","Women","Soccer","https://questionnaires.armssoftware.com/629dcdbea408"],
  ["Pierce College","WA","JUCO","Both","Soccer","https://pierceraiders.com/general/2026Prospective_Athlete_Form"],
  ["Portland Community College","OR","JUCO","Both","Soccer","https://panthers.pcc.edu/sb_output.aspx?form=3"],
  ["Portland State University","OR","D1","Women","Soccer","https://goviks.com/sb_output.aspx?form=4"],
  ["Providence College","RI","D1","Men","Soccer","https://questionnaires.armssoftware.com/d35a8e2575a7"],
  ["Providence College","RI","D1","Women","Soccer","https://questionnaires.armssoftware.com/4e930d45ca3e"],
  ["Quinnipiac University","CT","D1","Men","Soccer","https://questionnaires.armssoftware.com/b1e946c9672b"],
  ["Quinnipiac University","CT","D1","Women","Soccer","https://questionnaires.armssoftware.com/a4e3aced6bb0"],
  ["Regis University","CO","D2","Women","Soccer","https://questionnaires.armssoftware.com/8a93ed4d26a1"],
  ["Rice University","TX","D1","Women","Soccer","https://questionnaires.armssoftware.com/bdea1fdfd1cd"],
  ["Rocky Mountain College","MT","NAIA","Men","Soccer","https://forms.gle/v2A76Vh8Y2wDkK1X8"],
  ["Rocky Mountain College","MT","NAIA","Women","Soccer","https://forms.gle/8EAqSpzKwZ5cgHUV6"],
  ["Rowan University","NJ","D3","Men","Soccer","https://questionnaires.armssoftware.com/aa713992530b"],
  ["Rowan University","NJ","D3","Women","Soccer","https://questionnaires.armssoftware.com/74aaa4062668"],
  ["Rutgers University","NJ","D1","Women","Soccer","https://questionnaires.armssoftware.com/c01d28295df3"],
  ["Sacred Heart University","CT","D1","Men","Soccer","https://questionnaires.armssoftware.com/43fb13d859b2"],
  ["Sacred Heart University","CT","D1","Women","Soccer","https://questionnaires.armssoftware.com/ed1f4eab9c12"],
  ["Saint Anselm College","NH","D2","Men","Soccer","https://questionnaires.armssoftware.com/abe9bc8c9b9b"],
  ["Saint Anselm College","NH","D2","Women","Soccer","https://questionnaires.armssoftware.com/baca6cb4476d"],
  ["Saint Francis University","PA","D1","Women","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=363&sportid=9"],
  ["Saint John's University","MN","D3","Men","Soccer","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=6057&ptype=recruit"],
  ["Saint Leo University","FL","D2","Women","Soccer","https://questionnaires.armssoftware.com/d59804ba8251"],
  ["Saint Martin's University","WA","D2","Both","Soccer","https://admissions.stmartin.edu/register/athletic_inquiry"],
  ["Saint Mary's College of California","CA","D1","Women","Soccer","https://questionnaires.armssoftware.com/0f82215d5ae6"],
  ["Saint Peter's University","NJ","D1","Men","Soccer","https://saintpeterspeacocks.com/sb_output.aspx?form=3"],
  ["Saint Peter's University","NJ","D1","Women","Soccer","https://saintpeterspeacocks.com/sb_output.aspx?form=3"],
  ["Saint Xavier University","IL","NAIA","Women","Soccer","https://docs.google.com/forms/d/e/1FAIpQLSdCVnkL-RtKiWgom4_2nK4GwvVrHHRtxZrafwX3V34YBau0Kg/viewform"],
  ["Sam Houston State University","TX","D1","Women","Soccer","https://questionnaires.armssoftware.com/099b4c8d5b15"],
  ["Samford University","AL","D1","Women","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=1582&sportid=9"],
  ["San Jose State University","CA","D1","Men","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=533&sportid=21"],
  ["Seattle Pacific University","WA","D2","Women","Soccer","https://app.winwontech.com/questionnaire/seattlepacific/soccer-w/Rb77nT3mLp0Z0rRLHkn7"],
  ["Seattle Pacific University","WA","D2","Men","Soccer","https://app.winwontech.com/questionnaire/seattlepacific/soccer-m/91vSuEhnK1Rtb423h81e"],
  ["Seattle University","WA","D1","Men","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=1735&sportid=21"],
  ["Seton Hall University","NJ","D1","Men","Soccer","https://questionnaires.armssoftware.com/7d7c39c9b613"],
  ["Seton Hall University","NJ","D1","Women","Soccer","https://questionnaires.armssoftware.com/ba3dfd49f808"],
  ["Sewanee: The University of the South","TN","D3","Men","Soccer","https://questionnaires.armssoftware.com/88e46c2d2ca1"],
  ["Sewanee: The University of the South","TN","D3","Women","Soccer","https://questionnaires.armssoftware.com/72841dded323"],
  ["Skagit Valley College","WA","JUCO","Both","Soccer","https://www.skagit.edu/sports_recruitment_form.asp"],
  ["South Puget Sound Community College","WA","JUCO","Both","Soccer","https://spsccathletics.com/recruiting/Prospective_Athlete"],
  ["Southern Illinois University","IL","D1","Women","Soccer","https://questionnaires.armssoftware.com/4883a72f897f"],
  ["Southern New Hampshire University","NH","D2","Men","Soccer","https://questionnaires.armssoftware.com/0dce43bf3097"],
  ["Southern New Hampshire University","NH","D2","Women","Soccer","https://questionnaires.armssoftware.com/b3666fe6f19c"],
  ["Southern University","LA","D1","Women","Soccer","https://gojagsports.com/sb_output.aspx?form=3"],
  ["Southwestern Oregon Community College","OR","JUCO","Both","Soccer","https://swoccathletics.com/sb_output.aspx?form=31"],
  ["Spring Hill College","AL","D2","Men","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=519&sportid=21"],
  ["Spring Hill College","AL","D2","Women","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=519&sportid=9"],
  ["St. John's University","NY","D1","Men","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=413&sportid=21"],
  ["St. John's University","NY","D1","Women","Soccer","https://questionnaires.armssoftware.com/3866bc1dcdcb"],
  ["St. Olaf College","MN","D3","Men","Soccer","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MTI3OTc=-ESyNGtY6hMY=&ptype=recruit"],
  ["St. Olaf College","MN","D3","Women","Soccer","https://athletics.stolaf.edu/sports/2016/9/14/womens-soccer-recruit-questionnaire"],
  ["Stephen F. Austin State University","TX","D1","Women","Soccer","https://questionnaires.armssoftware.com/9ca15e5c0d0d"],
  ["Syracuse University","NY","D1","Men","Soccer","https://cuse.com/form/129"],
  ["Syracuse University","NY","D1","Women","Soccer","https://questionnaires.armssoftware.com/c4b4d5fea5f5"],
  ["Tacoma Community College","WA","JUCO","Both","Soccer","https://tacomatitans.com/information/recruiting-form"],
  ["Temple University","PA","D1","Women","Soccer","https://questionnaires.armssoftware.com/84dcf9c98f79"],
  ["Texas Woman's University","TX","D2","Women","Soccer","https://questionnaires.armssoftware.com/718237d9bd42"],
  ["Troy University","AL","D1","Women","Soccer","https://troytrojans.com/sb_output.aspx?form=3"],
  ["Union College","NY","D3","Men","Soccer","https://questionnaires.armssoftware.com/d833409ba7b2"],
  ["Union College","NY","D3","Women","Soccer","https://questionnaires.armssoftware.com/ecbc55c1dcec"],
  ["United States Air Force Academy","CO","D1","Men","Soccer","https://questionnaires.armssoftware.com/f07e916b338b"],
  ["United States Air Force Academy","CO","D1","Women","Soccer","https://questionnaires.armssoftware.com/e1f3f1e57fa3"],
  ["United States Military Academy","NY","D1","Men","Soccer","https://questionnaires.armssoftware.com/c44764f56306"],
  ["United States Military Academy","NY","D1","Women","Soccer","https://questionnaires.armssoftware.com/8844943ed18d"],
  ["United States Naval Academy","MD","D1","Men","Soccer","https://questionnaires.armssoftware.com/4c981e5e945e"],
  ["University of Akron","OH","D1","Men","Soccer","https://questionnaires.armssoftware.com/36bd186bcbde"],
  ["University of Akron","OH","D1","Women","Soccer","https://questionnaires.armssoftware.com/bfbb49bf9324"],
  ["University of Alabama at Birmingham","AL","D1","Women","Soccer","https://uabsports.com/form/25"],
  ["University of Arizona","AZ","D1","Women","Soccer","https://questionnaires.armssoftware.com/4529aa1f6572"],
  ["University of Arkansas at Little Rock","AR","D1","Women","Soccer","https://questionnaires.armssoftware.com/93ee67900e7a"],
  ["University of California, Davis","CA","D1","Women","Soccer","https://questionnaires.armssoftware.com/4d4374292a6a"],
  ["University of California, Irvine","CA","D1","Men","Soccer","https://questionnaires.armssoftware.com/e6b5a6fcc611"],
  ["University of California, Irvine","CA","D1","Women","Soccer","https://questionnaires.armssoftware.com/4f42c777a5f0"],
  ["University of California, Riverside","CA","D1","Men","Soccer","https://questionnaires.armssoftware.com/8871e6ffa9c6"],
  ["University of California, Riverside","CA","D1","Women","Soccer","https://questionnaires.armssoftware.com/b14ce390d875"],
  ["University of Central Arkansas","AR","D1","Men","Soccer","https://ucasports.com/sb_output.aspx?form=3"],
  ["University of Central Arkansas","AR","D1","Women","Soccer","https://ucasports.com/sb_output.aspx?form=3"],
  ["University of Central Florida","FL","D1","Men","Soccer","https://ucfknights.com/ucf-mens-soccer-student-athlete-questionnaire"],
  ["University of Central Florida","FL","D1","Women","Soccer","https://questionnaires.armssoftware.com/9afa6a42b1f9"],
  ["University of Charleston","WV","D2","Men","Soccer","https://ucgoldeneagles.com/sb_output.aspx?form=3"],
  ["University of Charleston","WV","D2","Women","Soccer","https://ucgoldeneagles.com/sb_output.aspx?form=3"],
  ["University of Cincinnati","OH","D1","Women","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=379&sportid=9"],
  ["University of Connecticut","CT","D1","Men","Soccer","https://questionnaires.armssoftware.com/59c0dec5c0c9"],
  ["University of Connecticut","CT","D1","Women","Soccer","https://questionnaires.armssoftware.com/7efd1b2a5712"],
  ["University of Denver","CO","D1","Women","Soccer","https://questionnaires.armssoftware.com/c026fa4909b6"],
  ["University of Florida","FL","D1","Women","Soccer","https://questionnaires.armssoftware.com/2b4252073308"],
  ["University of Georgia","GA","D1","Women","Soccer","https://questionnaires.armssoftware.com/eec1454755ee"],
  ["University of Hawai'i at Hilo","HI","D2","Women","Soccer","https://questionnaires.armssoftware.com/c89532dbdb4e"],
  ["University of Illinois","IL","D1","Women","Soccer","https://questionnaires.armssoftware.com/95745d16b893"],
  ["University of Iowa","IA","D1","Women","Soccer","https://questionnaires.armssoftware.com/407d9084738d"],
  ["University of Kansas","KS","D1","Women","Soccer","https://questionnaires.armssoftware.com/b1ebc7ac5fb8"],
  ["University of Louisiana at Lafayette","LA","D1","Women","Soccer","https://questionnaires.armssoftware.com/b7948a8494bd"],
  ["University of Louisville","KY","D1","Women","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=502&sportid=9"],
  ["University of Lynchburg","VA","D3","Men","Soccer","https://forms.arirecruiting.com/lynchburg_m.soccer/2024_25"],
  ["University of Lynchburg","VA","D3","Women","Soccer","https://forms.arirecruiting.com/lynchburg_w.soccer/recruit"],
  ["University of Maine at Augusta","ME","USCAA","Women","Soccer","https://www.umamoose.com/information/Recruiting_questionaire/Recruit_Me_Page"],
  ["University of Maryland Baltimore County","MD","D1","Men","Soccer","https://umbcretrievers.com/sb_output.aspx?form=3"],
  ["University of Maryland Baltimore County","MD","D1","Women","Soccer","https://umbcretrievers.com/sb_output.aspx?form=3"],
  ["University of Maryland, College Park","MD","D1","Men","Soccer","https://questionnaires.armssoftware.com/8fb4840fe268"],
  ["University of Maryland, College Park","MD","D1","Women","Soccer","https://questionnaires.armssoftware.com/0e49818a0f12"],
  ["University of Massachusetts Amherst","MA","D1","Women","Soccer","https://questionnaires.armssoftware.com/2014c82d78a3"],
  ["University of Massachusetts Lowell","MA","D1","Women","Soccer","https://questionnaires.armssoftware.com/06678374d2cd"],
  ["University of Memphis","TN","D1","Men","Soccer","https://questionnaires.armssoftware.com/07289827bc79"],
  ["University of Memphis","TN","D1","Women","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=569&sportid=9"],
  ["University of Michigan","MI","D1","Women","Soccer","https://questionnaires.armssoftware.com/88f3355d2c08"],
  ["University of Minnesota","MN","D1","Women","Soccer","https://questionnaires.armssoftware.com/eb86872cd989"],
  ["University of Missouri","MO","D1","Women","Soccer","https://questionnaires.armssoftware.com/d01925a6d474"],
  ["University of Montana","MT","D1","Women","Soccer","https://questionnaires.armssoftware.com/dfa8ed5216ba"],
  ["University of Mount Olive","NC","D2","Men","Soccer","https://questionnaires.armssoftware.com/d6a3b56821a9"],
  ["University of Mount Olive","NC","D2","Women","Soccer","https://questionnaires.armssoftware.com/ea7ffc8306e7"],
  ["University of Nebraska","NE","D1","Women","Soccer","https://questionnaires.armssoftware.com/e71f22078f46?path=wsoc"],
  ["University of Nebraska Omaha","NE","D1","Men","Soccer","https://questionnaires.armssoftware.com/aa1ebf8ecca4"],
  ["University of Nebraska Omaha","NE","D1","Women","Soccer","https://questionnaires.armssoftware.com/d9882a8f99ea"],
  ["University of New Hampshire","NH","D1","Men","Soccer","https://questionnaires.armssoftware.com/320e78d07bcc"],
  ["University of New Hampshire","NH","D1","Women","Soccer","https://questionnaires.armssoftware.com/6c09cf822039"],
  ["University of New Mexico","NM","D1","Women","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=425&sportid=9"],
  ["University of North Carolina Charlotte","NC","D1","Women","Soccer","https://questionnaires.armssoftware.com/ef1a73f6bfff"],
  ["University of North Carolina Wilmington","NC","D1","Women","Soccer","https://questionnaires.armssoftware.com/c9e62a233300"],
  ["University of Northern Iowa","IA","D1","Women","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=537&sportid=9"],
  ["University of Oklahoma","OK","D1","Women","Soccer","https://questionnaires.armssoftware.com/7e68c39c0af8?path=soc"],
  ["University of Oregon","OR","D1","Women","Soccer","https://goducks.com/form/3"],
  ["University of Pennsylvania","PA","D1","Men","Soccer","https://questionnaires.armssoftware.com/65667b0c1c91"],
  ["University of Pennsylvania","PA","D1","Women","Soccer","https://questionnaires.armssoftware.com/c8d9f2d90a4c"],
  ["University of Portland","OR","D1","Women","Soccer","https://portlandpilots.com/sb_output.aspx?form=39"],
  ["University of Portland","OR","D1","Men","Soccer","https://portlandpilots.com/sb_output.aspx?form=39"],
  ["University of Rhode Island","RI","D1","Men","Soccer","https://questionnaires.armssoftware.com/1c8049963cc8"],
  ["University of Rhode Island","RI","D1","Women","Soccer","https://questionnaires.armssoftware.com/ca0cd10f36d1"],
  ["University of Richmond","VA","D1","Women","Soccer","https://questionnaires.armssoftware.com/7f83a57047da"],
  ["University of Rochester","NY","D3","Men","Soccer","https://questionnaires.armssoftware.com/0fbb1bedbe0c"],
  ["University of Rochester","NY","D3","Women","Soccer","https://questionnaires.armssoftware.com/520cb1c5d853"],
  ["University of South Carolina","SC","D1","Women","Soccer","https://questionnaires.armssoftware.com/9335cbaa7faf"],
  ["University of South Carolina Aiken","SC","D2","Women","Soccer","https://questionnaires.armssoftware.com/27dfca524b3f"],
  ["University of South Carolina Upstate","SC","D1","Men","Soccer","https://questionnaires.armssoftware.com/337a35a08105"],
  ["University of South Carolina Upstate","SC","D1","Women","Soccer","https://questionnaires.armssoftware.com/75f92081a4ba"],
  ["University of South Florida","FL","D1","Men","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=1625&sportid=21"],
  ["University of South Florida","FL","D1","Women","Soccer","https://questionnaires.armssoftware.com/4ec9cc6efbd7"],
  ["University of Southern California","CA","D1","Women","Soccer","https://questionnaires.armssoftware.com/8527ea4d131d"],
  ["University of Southern Indiana","IN","D1","Men","Soccer","https://questionnaires.armssoftware.com/c037d549bfc8"],
  ["University of Southern Indiana","IN","D1","Women","Soccer","https://questionnaires.armssoftware.com/6bcbef423345"],
  ["University of Southern Maine","ME","D3","Men","Soccer","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=1476&ptype=recruit"],
  ["University of Southern Maine","ME","D3","Women","Soccer","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=1922&ptype=recruit"],
  ["University of Southern Mississippi","MS","D1","Women","Soccer","https://questionnaires.armssoftware.com/4ec1a5102fc9"],
  ["University of St. Thomas","MN","D1","Women","Soccer","https://questionnaires.armssoftware.com/69f7ab9de9cd"],
  ["University of Tennessee","TN","D1","Women","Soccer","https://questionnaires.armssoftware.com/1d56b54c82e9"],
  ["University of Tennessee at Chattanooga","TN","D1","Women","Soccer","https://questionnaires.armssoftware.com/889745bb957a"],
  ["University of Texas at Austin","TX","D1","Women","Soccer","https://questionnaires.armssoftware.com/defc5954f03f"],
  ["University of Texas at Dallas","TX","D3","Men","Soccer","https://questionnaires.armssoftware.com/d665579a189a"],
  ["University of Texas at Dallas","TX","D3","Women","Soccer","https://questionnaires.armssoftware.com/c1676090b93a"],
  ["University of Texas at Tyler","TX","D2","Men","Soccer","https://questionnaires.armssoftware.com/10a6774a8977"],
  ["University of Texas at El Paso","TX","D1","Women","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=396&sportid=9"],
  ["University of Texas at Tyler","TX","D2","Women","Soccer","https://questionnaires.armssoftware.com/31bd2cbcad6d"],
  ["University of Toledo","OH","D1","Women","Soccer","https://questionnaires.armssoftware.com/cd7864868faa"],
  ["University of Utah","UT","D1","Women","Soccer","https://questionnaires.armssoftware.com/c14f1ff0ed47"],
  ["University of Virginia","VA","D1","Women","Soccer","https://questionnaires.armssoftware.com/3276af17e40d"],
  ["University of Washington","WA","D1","Women","Soccer","https://questionnaires.armssoftware.com/70bc0c6c87f5"],
  ["University of West Florida","FL","D2","Men","Soccer","https://goargos.com/sb_output.aspx?form=3"],
  ["University of West Florida","FL","D2","Women","Soccer","https://goargos.com/sb_output.aspx?form=3"],
  ["University of Wisconsin","WI","D1","Men","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=444&sportid=21"],
  ["University of Wisconsin","WI","D1","Women","Soccer","https://questionnaires.armssoftware.com/9be4ddacfb6f"],
  ["University of Wisconsin-Eau Claire","WI","D3","Women","Soccer","https://blugolds.com/sports/2023/9/27/womens-soccer-recruit-prospect-form.aspx"],
  ["University of Wisconsin-Parkside","WI","D2","Women","Soccer","https://questionnaires.armssoftware.com/8c0542ee9b09"],
  ["University of Wisconsin-Whitewater","WI","D3","Men","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=1616&sportid=21"],
  ["University of Wisconsin-Whitewater","WI","D3","Women","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=1616&sportid=9"],
  ["University of Wyoming","WY","D1","Women","Soccer","https://questionnaires.armssoftware.com/75527ed2b542"],
  ["Utah Valley University","UT","D1","Men","Soccer","https://questionnaires.armssoftware.com/aad6ac6a6826"],
  ["Utah Valley University","UT","D1","Women","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=361&sportid=9"],
  ["Vanderbilt University","TN","D1","Women","Soccer","https://questionnaires.armssoftware.com/9d434e5c40e5"],
  ["Vermont State University Lyndon","VT","D3","Women","Soccer","https://vtsuhornets.com/sports/2022/7/26/womens-soccer-recruiting-questionnaire.aspx"],
  ["Villanova University","PA","D1","Women","Soccer","https://questionnaires.armssoftware.com/356d5c3e5d0b"],
  ["Virginia Commonwealth University","VA","D1","Women","Soccer","https://questionnaires.armssoftware.com/d26e1809ecb5"],
  ["Virginia Tech","VA","D1","Men","Soccer","https://questionnaires.armssoftware.com/ef8747873d92"],
  ["Virginia Tech","VA","D1","Women","Soccer","https://questionnaires.armssoftware.com/dae9b53f2736"],
  ["Wake Forest University","NC","D1","Men","Soccer","https://questionnaires.armssoftware.com/4862c9f11814"],
  ["Wake Forest University","NC","D1","Women","Soccer","https://questionnaires.armssoftware.com/1b594f28917d"],
  ["Walla Walla Community College","WA","JUCO","Both","Soccer","https://slate.wwcc.edu/register/athletic-recruits"],
  ["Weber State University","UT","D1","Women","Soccer","https://questionnaires.armssoftware.com/4da7180de9ac"],
  ["Wesleyan University","CT","D3","Men","Soccer","https://questionnaires.armssoftware.com/458ada8c452f"],
  ["Wesleyan University","CT","D3","Women","Soccer","https://questionnaires.armssoftware.com/c9845e232455"],
  ["West Liberty University","WV","D2","Men","Soccer","https://hilltoppersports.com/sb_output.aspx?form=3"],
  ["West Liberty University","WV","D2","Women","Soccer","https://hilltoppersports.com/sb_output.aspx?form=3"],
  ["West Virginia University","WV","D1","Men","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=1599&sportid=21"],
  ["West Virginia University","WV","D1","Women","Soccer","https://questionnaires.armssoftware.com/d0dc06df4075"],
  ["Western Oregon University","OR","D2","Men","Soccer","https://wouwolves.com/sb_output.aspx?form=75"],
  ["Western Oregon University","OR","D2","Women","Soccer","https://wouwolves.com/sb_output.aspx?form=63"],
  ["Whitman College","WA","D3","Men","Soccer","https://whitmanblues.com/sb_output.aspx?form=3"],
  ["Whitworth University","WA","D3","Women","Soccer","https://questionnaires.armssoftware.com/c10adb304ddf"],
  ["Whitworth University","WA","D3","Men","Soccer","https://questionnaires.armssoftware.com/579929031f9c"],
  ["Williams College","MA","D3","Women","Soccer","https://questionnaires.armssoftware.com/2b4fdc7b9848"],
  ["Winthrop University","SC","D1","Men","Soccer","https://questionnaires.armssoftware.com/d5257c2ecb3f"],
  ["Winthrop University","SC","D1","Women","Soccer","https://questionnaires.armssoftware.com/37825d1ffd22"],
  ["Wright State University","OH","D1","Men","Soccer","https://questionnaires.armssoftware.com/4b25184ba404"],
  ["Wright State University","OH","D1","Women","Soccer","https://questionnaires.armssoftware.com/6cf58c999cc4"],
  ["Xavier University","OH","D1","Men","Soccer","https://questionnaires.armssoftware.com/16b077bd92d8"],
  ["Xavier University","OH","D1","Women","Soccer","https://questionnaires.armssoftware.com/6462cf630012"],
  ["Yakima Valley College","WA","JUCO","Women","Soccer","https://goyaks.com/sb_output.aspx?form=3"],
  ["Youngstown State University","OH","D1","Women","Soccer","https://college.jumpforward.com/questionnaire.aspx?iid=1593&sportid=9"],
  ["Academy of Art University","CA","D2","Women","Softball","https://college.jumpforward.com/questionnaire.aspx?iid=1748&sportid=31"],
  ["Alcorn State University","MS","D1","Women","Softball","https://alcornsports.com/sb_output.aspx?form=3"],
  ["Arkansas Tech University","AR","D2","Women","Softball","https://arkansastechsports.com/sb_output.aspx?form=3"],
  ["Ashland University","OH","D2","Women","Softball","https://questionnaires.armssoftware.com/7617e73c054d"],
  ["Auburn University","AL","D1","Women","Softball","https://questionnaires.armssoftware.com/2ed1c5ef0ffd"],
  ["Ball State University","IN","D1","Women","Softball","https://questionnaires.armssoftware.com/f5bdc230d389"],
  ["Baylor University","TX","D1","Women","Softball","https://questionnaires.armssoftware.com/8ec3062aa61c"],
  ["Bemidji State University","MN","D2","Women","Softball","https://questionnaires.armssoftware.com/b768bec8bd90"],
  ["Bemidji State University","MN","D2","Men","Football","https://questionnaires.armssoftware.com/d378f5107aff"],
  ["Bentley University","MA","D2","Women","Softball","https://questionnaires.armssoftware.com/56ba3d151d48"],
  ["Bethel University","MN","D3","Women","Softball","https://athletics.bethel.edu/sports/2023/9/14/recruits.aspx?path=softball"],
  ["Boston College","MA","D1","Women","Softball","https://questionnaires.armssoftware.com/501b4e1027e3"],
  ["Boston University","MA","D1","Women","Softball","https://questionnaires.armssoftware.com/9c8d2e158e07"],
  ["Bowling Green State University","OH","D1","Women","Softball","https://questionnaires.armssoftware.com/8f67428fa6d5"],
  ["Brown University","RI","D1","Women","Softball","https://questionnaires.armssoftware.com/cb9cf36fb140"],
  ["Bushnell University","OR","NAIA","Women","Softball","https://bushnellbeacons.com/sb_output.aspx?form=26"],
  ["California Polytechnic State University","CA","D1","Women","Softball","https://questionnaires.armssoftware.com/febf65c33e75"],
  ["California State University, Bakersfield","CA","D1","Women","Softball","https://questionnaires.armssoftware.com/00a244c5c76e"],
  ["California State University, Northridge","CA","D1","Women","Softball","https://questionnaires.armssoftware.com/8234fb75948b"],
  ["Carleton College","MN","D3","Women","Softball","https://questionnaires.armssoftware.com/48bc851721da"],
  ["Carnegie Mellon University","PA","D3","Women","Softball","https://questionnaires.armssoftware.com/f9cf0a57d28d"],
  ["Central Washington University","WA","D2","Women","Softball","https://wildcatsports.com/sb_output.aspx?form=3"],
  ["Claremont-Mudd-Scripps Colleges","CA","D3","Women","Softball","https://questionnaires.armssoftware.com/834391a4ea6c"],
  ["Clark College","WA","JUCO","Women","Softball","https://clarkpenguins.com/sb_output.aspx?form=3"],
  ["Clemson University","SC","D1","Women","Softball","https://questionnaires.armssoftware.com/ebe3ab969190"],
  ["Coastal Bend College","TX","JUCO","Women","Softball","https://www.cbcathletics.com/sports/sball/recruit"],
  ["College of Southern Nevada","NV","JUCO","Women","Softball","https://csncoyotes.com/sb_output.aspx?form=3"],
  ["Colorado State University","CO","D1","Women","Softball","https://college.jumpforward.com/questionnaire.aspx?iid=1606&sportid=31"],
  ["Colorado State University Pueblo","CO","D2","Women","Softball","https://questionnaires.armssoftware.com/778f2361e277"],
  ["Columbia Basin College","WA","JUCO","Women","Softball","https://cbchawks.com/sb_output.aspx?form=1021"],
  ["Columbia University","NY","D1","Women","Softball","https://questionnaires.armssoftware.com/0a5007e87110"],
  ["Concordia University Irvine","CA","D2","Women","Softball","https://questionnaires.armssoftware.com/7f975f3b4d4c"],
  ["Coppin State University","MD","D1","Women","Softball","https://coppinstatesports.com/sb_output.aspx?form=3"],
  ["Corban University","OR","NAIA","Women","Softball","https://corbanwarriors.com/sb_output.aspx?form=3&tab=prospectivestudent-athletequestionnaire"],
  ["Creighton University","NE","D1","Women","Softball","https://questionnaires.armssoftware.com/9dfd18d84b72"],
  ["Dartmouth College","NH","D1","Women","Softball","https://questionnaires.armssoftware.com/28523a0b9879"],
  ["Delta State University","MS","D2","Women","Softball","https://gostatesmen.com/sb_output.aspx?form=3"],
  ["Delta State University","MS","D2","Men","Football","https://questionnaires.armssoftware.com/730c69ea09a2"],
  ["Dickinson State University","ND","NAIA","Women","Softball","https://dsubluehawks.com/sb_output.aspx?form=3"],
  ["Drexel University","PA","D1","Women","Softball","https://questionnaires.armssoftware.com/7bdf62799eb2"],
  ["Duke University","NC","D1","Women","Softball","https://questionnaires.armssoftware.com/132256dbd7b8"],
  ["Eastern Oregon University","OR","NAIA","Women","Softball","https://eousports.com/sb_output.aspx?form=3"],
  ["Edmonds College","WA","JUCO","Women","Softball","https://www.edmonds.edu/campus-life/triton-athletics/prosp-athlete-form.html"],
  ["Everett Community College","WA","JUCO","Women","Softball","https://athletics.everettcc.edu/Recruits/Recruiting_Form_-_Softball"],
  ["Fairmont State University","WV","D2","Women","Softball","https://fightingfalcons.com/sb_output.aspx?form=13"],
  ["Ferris State University","MI","D2","Women","Softball","https://ferrisstatebulldogs.com/sports/sball/softballrecruit"],
  ["Florida Atlantic University","FL","D1","Women","Softball","https://questionnaires.armssoftware.com/df93f8aef655"],
  ["Florida State University","FL","D1","Women","Softball","https://questionnaires.armssoftware.com/01fb4f7b6b7f"],
  ["Franklin & Marshall College","PA","D3","Women","Softball","https://questionnaires.armssoftware.com/07a3e44d3527"],
  ["Gardner-Webb University","NC","D1","Women","Softball","https://questionnaires.armssoftware.com/f6db47f1df60"],
  ["GateWay Community College","AZ","JUCO","Women","Softball","https://questionnaires.armssoftware.com/4f2ca58fcaac"],
  ["George Fox University","OR","D3","Women","Softball","https://athletics.georgefox.edu/sb_output.aspx?form=3"],
  ["Georgetown University","DC","D1","Women","Softball","https://questionnaires.armssoftware.com/612472bb3d11"],
  ["Georgia Southern University","GA","D1","Women","Softball","https://questionnaires.armssoftware.com/6932eff0ba28"],
  ["Grambling State University","LA","D1","Women","Softball","https://gsutigers.com/sb_output.aspx?form=3"],
  ["Grand Canyon University","AZ","D1","Women","Softball","https://gculopes.com/form/94"],
  ["Grays Harbor College","WA","JUCO","Women","Softball","https://ghcathletics.com/sb_output.aspx?form=3"],
  ["Harvard University","MA","D1","Women","Softball","https://questionnaires.armssoftware.com/b98e272cfd51"],
  ["Highline College","WA","JUCO","Women","Softball","https://highlineathletics.com/sb_output.aspx?form=3"],
  ["Iowa State University","IA","D1","Women","Softball","https://questionnaires.armssoftware.com/75bd1185d4f8"],
  ["Jacksonville State University","AL","D1","Women","Softball","https://questionnaires.armssoftware.com/79ccd2332d4c"],
  ["Kent State University","OH","D1","Women","Softball","https://college.jumpforward.com/questionnaire.aspx?iid=339&sportid=31"],
  ["Kutztown University","PA","D2","Women","Softball","https://questionnaires.armssoftware.com/5084b94b0df2"],
  ["Lewis & Clark College","OR","D3","Women","Softball","https://apply.lclark.edu/register/recruit"],
  ["Long Beach State University","CA","D1","Women","Softball","https://questionnaires.armssoftware.com/280287d4b492"],
  ["Lower Columbia College","WA","JUCO","Women","Softball","https://lccreddevils.com/sb_output.aspx?form=3"],
  ["Lyon College","AR","NAIA","Women","Softball","https://lyonscots.com/sb_output.aspx?form=3"],
  ["McDaniel College","MD","D3","Women","Softball","https://mcdanielathletics.com/sb_output.aspx?form=3"],
  ["McNeese State University","LA","D1","Women","Softball","https://mcneesesports.com/sb_output.aspx?form=3&tab=prospectiveathleteform"],
  ["Mercyhurst University","PA","D1","Women","Softball","https://questionnaires.armssoftware.com/831f577c561c"],
  ["Merrimack College","MA","D1","Women","Softball","https://questionnaires.armssoftware.com/c03e1aac6d0f"],
  ["Miami University","OH","D1","Women","Softball","https://questionnaires.armssoftware.com/2eb8b5522899"],
  ["Michigan State University","MI","D1","Women","Softball","https://questionnaires.armssoftware.com/a8ea47440122"],
  ["Middle Georgia State University","GA","NAIA","Women","Softball","https://mgaknights.com/sb_output.aspx?form=3"],
  ["Millersville University","PA","D2","Women","Softball","https://questionnaires.armssoftware.com/1c12fe13f018"],
  ["Mississippi State University","MS","D1","Women","Softball","https://hailstate.com/sb_output.aspx?form=2147"],
  ["Mississippi Valley State University","MS","D1","Women","Softball","https://mvsusports.com/sb_output.aspx?form=3"],
  ["Missouri State University","MO","D1","Women","Softball","https://questionnaires.armssoftware.com/e34564fb91a3"],
  ["Monterey Peninsula College","CA","JUCO","Women","Softball","https://docs.google.com/forms/d/e/1FAIpQLScZPfZ6KcWTJQpa_1XQBLOFAPx9LLXUPHAFnoBrATcRO8Za6w/viewform"],
  ["Mount St. Mary's University","MD","D1","Women","Softball","https://questionnaires.armssoftware.com/4cc3f5fbe8ae"],
  ["Navarro College","TX","JUCO","Women","Softball","https://navarrobulldogs.com/sb_output.aspx?form=3"],
  ["New York University","NY","D3","Women","Softball","https://questionnaires.armssoftware.com/a400ffae46f6"],
  ["Niagara University","NY","D1","Women","Softball","https://purpleeagles.com/sb_output.aspx?form=3"],
  ["Norfolk State University","VA","D1","Women","Softball","https://questionnaires.armssoftware.com/405fc7c535a4"],
  ["Norwich University","VT","D3","Women","Softball","https://norwichathletics.com/sb_output.aspx?form=3"],
  ["Occidental College","CA","D3","Women","Softball","https://questionnaires.armssoftware.com/9f7ddc543af1"],
  ["Ohio State University","OH","D1","Women","Softball","https://questionnaires.armssoftware.com/e9d427ebecd2"],
  ["Oklahoma State University","OK","D1","Women","Softball","https://questionnaires.armssoftware.com/833647aab4f5"],
  ["Olympic College","WA","JUCO","Women","Softball","https://olympicrangers.com/landing/recruit_form"],
  ["Oregon Institute of Technology","OR","NAIA","Women","Softball","https://oregontechowls.com/sb_output.aspx?form=3"],
  ["Oregon State University","OR","D1","Women","Softball","https://osubeavers.com/form/3"],
  ["Ouachita Baptist University","AR","D2","Women","Softball","https://obutigers.com/sb_output.aspx?form=3"],
  ["Pacific Lutheran University","WA","D3","Women","Softball","https://questionnaires.armssoftware.com/fba8cd2af515"],
  ["Pierce College","WA","JUCO","Women","Softball","https://pierceraiders.com/general/2026Prospective_Athlete_Form"],
  ["Portland State University","OR","D1","Women","Softball","https://goviks.com/sb_output.aspx?form=3"],
  ["Providence College","RI","D1","Women","Softball","https://questionnaires.armssoftware.com/178ad5e6fb11"],
  ["Purdue University","IN","D1","Women","Softball","https://questionnaires.armssoftware.com/1cad7378170b"],
  ["Quinnipiac University","CT","D1","Women","Softball","https://questionnaires.armssoftware.com/bcab02f46ead"],
  ["Rowan University","NJ","D3","Women","Softball","https://questionnaires.armssoftware.com/74f679944355"],
  ["Rutgers University","NJ","D1","Women","Softball","https://college.jumpforward.com/questionnaire.aspx?iid=426&sportid=31"],
  ["Sacred Heart University","CT","D1","Women","Softball","https://questionnaires.armssoftware.com/b6347d07740c"],
  ["Saint Anselm College","NH","D2","Women","Softball","https://questionnaires.armssoftware.com/0880134ca1d4"],
  ["Saint Martin's University","WA","D2","Women","Softball","https://admissions.stmartin.edu/register/athletic_inquiry"],
  ["Saint Mary's College of California","CA","D1","Women","Softball","https://questionnaires.armssoftware.com/0771eaa539c6"],
  ["Saint Peter's University","NJ","D1","Women","Softball","https://saintpeterspeacocks.com/sb_output.aspx?form=3"],
  ["Sam Houston State University","TX","D1","Women","Softball","https://questionnaires.armssoftware.com/064f889d1fa3"],
  ["Seattle University","WA","D1","Women","Softball","https://college.jumpforward.com/questionnaire.aspx?iid=1735&sportid=31"],
  ["Seton Hall University","NJ","D1","Women","Softball","https://questionnaires.armssoftware.com/6d0ad4253fd7"],
  ["Sewanee: The University of the South","TN","D3","Women","Softball","https://questionnaires.armssoftware.com/b57d3e3de9dc"],
  ["South Dakota State University","SD","D1","Women","Softball","https://gojacks.com/sb_output.aspx?form=114"],
  ["Southern New Hampshire University","NH","D2","Women","Softball","https://questionnaires.armssoftware.com/3f734a933708"],
  ["Southern University","LA","D1","Women","Softball","https://gojagsports.com/sb_output.aspx?form=3"],
  ["Southwestern Oregon Community College","OR","JUCO","Women","Softball","https://swoccathletics.com/sb_output.aspx?form=31"],
  ["Spring Hill College","AL","D2","Women","Softball","https://college.jumpforward.com/questionnaire.aspx?iid=519&sportid=31"],
  ["St. John's University","NY","D1","Women","Softball","https://questionnaires.armssoftware.com/acb26f6f203f"],
  ["Stanford University","CA","D1","Women","Softball","https://questionnaires.armssoftware.com/23e0b06de75e"],
  ["Stephen F. Austin State University","TX","D1","Women","Softball","https://questionnaires.armssoftware.com/c8f725100761"],
  ["Syracuse University","NY","D1","Women","Softball","https://questionnaires.armssoftware.com/f2f395744837"],
  ["Texas A&M University","TX","D1","Women","Softball","https://questionnaires.armssoftware.com/b1055932b548"],
  ["Texas Lutheran University","TX","D3","Women","Softball","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjM1MzA=-TPdGPBYZEm4=&ptype=recruit"],
  ["Texas Woman's University","TX","D2","Women","Softball","https://questionnaires.armssoftware.com/c6bb044071cb"],
  ["The College of New Jersey","NJ","D3","Women","Softball","https://forms.arirecruiting.com/tcnj_softball/TCNJ.Softball.Recruit.Questionnaire"],
  ["Towson University","MD","D1","Women","Softball","https://questionnaires.armssoftware.com/9ff871a1d3c9"],
  ["Troy University","AL","D1","Women","Softball","https://troytrojans.com/sb_output.aspx?form=3"],
  ["United States Military Academy","NY","D1","Women","Softball","https://questionnaires.armssoftware.com/5a769f1133d6"],
  ["University of Akron","OH","D1","Women","Softball","https://questionnaires.armssoftware.com/cdf32f7d8073"],
  ["University of Arizona","AZ","D1","Women","Softball","https://questionnaires.armssoftware.com/8929cb527775"],
  ["University of California, Riverside","CA","D1","Women","Softball","https://questionnaires.armssoftware.com/bc04c4d24442"],
  ["University of Central Arkansas","AR","D1","Women","Softball","https://ucasports.com/sb_output.aspx?form=3"],
  ["University of Central Florida","FL","D1","Women","Softball","https://questionnaires.armssoftware.com/de647cb12235"],
  ["University of Charleston","WV","D2","Women","Softball","https://ucgoldeneagles.com/sb_output.aspx?form=3"],
  ["University of Connecticut","CT","D1","Women","Softball","https://questionnaires.armssoftware.com/9971db7057e1"],
  ["University of Georgia","GA","D1","Women","Softball","https://questionnaires.armssoftware.com/c981f5c95227"],
  ["University of Illinois","IL","D1","Women","Softball","https://questionnaires.armssoftware.com/b3c9bd62243b"],
  ["University of Iowa","IA","D1","Women","Softball","https://questionnaires.armssoftware.com/506a7c8cb6c4"],
  ["University of Louisiana at Lafayette","LA","D1","Women","Softball","https://questionnaires.armssoftware.com/b5f46b4e9a65"],
  ["University of Lynchburg","VA","D3","Women","Softball","https://forms.arirecruiting.com/lynchburg_softball/Recruit"],
  ["University of Maine","ME","D1","Women","Softball","https://questionnaires.armssoftware.com/2d28c4209126"],
  ["University of Maryland Baltimore County","MD","D1","Women","Softball","https://umbcretrievers.com/sb_output.aspx?form=3"],
  ["University of Maryland, College Park","MD","D1","Women","Softball","https://questionnaires.armssoftware.com/66f4eef0300c"],
  ["University of Minnesota","MN","D1","Women","Softball","https://questionnaires.armssoftware.com/463e544c67d2"],
  ["University of Missouri","MO","D1","Women","Softball","https://questionnaires.armssoftware.com/1b333c8b2889"],
  ["University of Nebraska","NE","D1","Women","Softball","https://questionnaires.armssoftware.com/2440149b866f"],
  ["University of Nebraska Omaha","NE","D1","Women","Softball","https://questionnaires.armssoftware.com/7f370ef9c49a"],
  ["University of New Mexico","NM","D1","Women","Softball","https://questionnaires.armssoftware.com/e82b87a57fa8"],
  ["University of Northern Iowa","IA","D1","Women","Softball","https://college.jumpforward.com/questionnaire.aspx?iid=537&sportid=31"],
  ["University of Oregon","OR","D1","Women","Softball","https://goducks.com/form/3"],
  ["University of Pennsylvania","PA","D1","Women","Softball","https://questionnaires.armssoftware.com/d466c14eb78f"],
  ["University of Rhode Island","RI","D1","Women","Softball","https://questionnaires.armssoftware.com/e46d7d7fa40a"],
  ["University of Rochester","NY","D3","Women","Softball","https://questionnaires.armssoftware.com/068d40091edb"],
  ["University of South Carolina","SC","D1","Women","Softball","https://questionnaires.armssoftware.com/6c6c3c70f359"],
  ["University of South Carolina Upstate","SC","D1","Women","Softball","https://questionnaires.armssoftware.com/8747ccb9a81b"],
  ["University of South Dakota","SD","D1","Women","Softball","https://college.jumpforward.com/questionnaire.aspx?iid=453&sportid=31"],
  ["University of South Florida","FL","D1","Women","Softball","https://questionnaires.armssoftware.com/c6cbb1c745a1"],
  ["University of Southern Indiana","IN","D1","Women","Softball","https://questionnaires.armssoftware.com/614cd4dc0196"],
  ["University of Southern Mississippi","MS","D1","Women","Softball","https://questionnaires.armssoftware.com/be30bcb26680"],
  ["University of Tennessee at Chattanooga","TN","D1","Women","Softball","https://questionnaires.armssoftware.com/8bde30e13bfa"],
  ["University of Texas at Austin","TX","D1","Women","Softball","https://questionnaires.armssoftware.com/06db53bfdf25"],
  ["University of Texas at Dallas","TX","D3","Women","Softball","https://questionnaires.armssoftware.com/cde82b48429c"],
  ["University of Texas at El Paso","TX","D1","Women","Softball","https://college.jumpforward.com/questionnaire.aspx?iid=396&sportid=31"],
  ["University of Texas at Tyler","TX","D2","Women","Softball","https://questionnaires.armssoftware.com/6919e39004cb"],
  ["University of Toledo","OH","D1","Women","Softball","https://questionnaires.armssoftware.com/9ab840e26af5"],
  ["University of Virginia","VA","D1","Women","Softball","https://questionnaires.armssoftware.com/4d79ed62a4d0"],
  ["University of Wisconsin","WI","D1","Women","Softball","https://questionnaires.armssoftware.com/379e17a4c05f"],
  ["University of Wisconsin-Eau Claire","WI","D3","Women","Softball","https://blugolds.com/sports/2023/11/28/softball-recruit-prospect-form.aspx"],
  ["University of Wisconsin-Parkside","WI","D2","Women","Softball","https://questionnaires.armssoftware.com/b8980ab8aa6d"],
  ["University of Wisconsin-Whitewater","WI","D3","Women","Softball","https://college.jumpforward.com/questionnaire.aspx?iid=1616&sportid=31"],
  ["Walla Walla Community College","WA","JUCO","Women","Softball","https://slate.wwcc.edu/register/athletic-recruits"],
  ["Weber State University","UT","D1","Women","Softball","https://questionnaires.armssoftware.com/0bea2925c594"],
  ["Wesleyan University","CT","D3","Women","Softball","https://questionnaires.armssoftware.com/b7f21ec9fae1"],
  ["West Liberty University","WV","D2","Women","Softball","https://hilltoppersports.com/sb_output.aspx?form=3"],
  ["Western Kentucky University","KY","D1","Women","Softball","https://college.jumpforward.com/questionnaire.aspx?iid=370&sportid=31"],
  ["Western Oregon University","OR","D2","Women","Softball","https://wouwolves.com/sb_output.aspx?form=67"],
  ["Whitworth University","WA","D3","Women","Softball","https://questionnaires.armssoftware.com/4d7fb91e94f6"],
  ["Williams College","MA","D3","Women","Softball","https://questionnaires.armssoftware.com/8e29243e5694"],
  ["Winthrop University","SC","D1","Women","Softball","https://questionnaires.armssoftware.com/18984bc5e6f2"],
  ["Yakima Valley College","WA","JUCO","Women","Softball","https://goyaks.com/sb_output.aspx?form=3"],
  ["Academy of Art University","CA","D2","Women","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=1748&sportid=44"],
  ["Alcorn State University","MS","D1","Men","Tennis","https://alcornsports.com/sb_output.aspx?form=3"],
  ["Alcorn State University","MS","D1","Women","Tennis","https://alcornsports.com/sb_output.aspx?form=3"],
  ["Arkansas Tech University","AR","D2","Women","Tennis","https://arkansastechsports.com/sb_output.aspx?form=3"],
  ["Ashland University","OH","D2","Men","Tennis","https://questionnaires.armssoftware.com/a71d2abc1efb"],
  ["Ashland University","OH","D2","Women","Tennis","https://questionnaires.armssoftware.com/a98c4a1fb5fa"],
  ["Auburn University","AL","D1","Men","Tennis","https://questionnaires.armssoftware.com/bfc544ba08bc"],
  ["Auburn University","AL","D1","Women","Tennis","https://questionnaires.armssoftware.com/689d2efe73dc"],
  ["Ball State University","IN","D1","Men","Tennis","https://questionnaires.armssoftware.com/2fcb3e80afdf"],
  ["Ball State University","IN","D1","Women","Tennis","https://questionnaires.armssoftware.com/56552c921ad8"],
  ["Bates College","ME","D3","Men","Tennis","https://questionnaires.armssoftware.com/18355c84cf13"],
  ["Bates College","ME","D3","Women","Tennis","https://questionnaires.armssoftware.com/c650b4c517ab"],
  ["Baylor University","TX","D1","Men","Tennis","https://questionnaires.armssoftware.com/51b591626fee"],
  ["Baylor University","TX","D1","Women","Tennis","https://questionnaires.armssoftware.com/1e636cdee38b"],
  ["Bentley University","MA","D2","Men","Tennis","https://questionnaires.armssoftware.com/8885b8aeb2c1"],
  ["Bentley University","MA","D2","Women","Tennis","https://questionnaires.armssoftware.com/c4dc7a33e2e2"],
  ["Bethel University","MN","D3","Men","Tennis","https://athletics.bethel.edu/sports/2023/9/14/recruits.aspx?path=mten"],
  ["Bethel University","MN","D3","Women","Tennis","https://athletics.bethel.edu/sports/2023/9/14/recruits.aspx?path=wten"],
  ["Boston College","MA","D1","Men","Tennis","https://questionnaires.armssoftware.com/6ab312be5768"],
  ["Boston College","MA","D1","Women","Tennis","https://questionnaires.armssoftware.com/390ffa6fedce"],
  ["Bowling Green State University","OH","D1","Women","Tennis","https://questionnaires.armssoftware.com/0fc304338c35"],
  ["Brigham Young University","UT","D1","Women","Tennis","https://byucougars.com/womens-tennis-recruiting-form"],
  ["Brown University","RI","D1","Men","Tennis","https://questionnaires.armssoftware.com/1e4cb7bf4444"],
  ["Brown University","RI","D1","Women","Tennis","https://questionnaires.armssoftware.com/2ffd5d6e2973"],
  ["California Polytechnic State University","CA","D1","Men","Tennis","https://questionnaires.armssoftware.com/9f40e593d846"],
  ["California Polytechnic State University","CA","D1","Women","Tennis","https://questionnaires.armssoftware.com/f2f69ce6dd84"],
  ["California State University, Northridge","CA","D1","Women","Tennis","https://questionnaires.armssoftware.com/dfe4579db136"],
  ["Carleton College","MN","D3","Men","Tennis","https://questionnaires.armssoftware.com/5580ea55297a"],
  ["Carleton College","MN","D3","Women","Tennis","https://questionnaires.armssoftware.com/6fe82f02f305"],
  ["Carnegie Mellon University","PA","D3","Men","Tennis","https://questionnaires.armssoftware.com/1c576e614eee"],
  ["Carnegie Mellon University","PA","D3","Women","Tennis","https://questionnaires.armssoftware.com/2bc0412579e1"],
  ["Colorado State University","CO","D1","Women","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=1606&sportid=44"],
  ["Colorado State University Pueblo","CO","D2","Women","Tennis","https://questionnaires.armssoftware.com/1c859050d552"],
  ["Columbia University","NY","D1","Men","Tennis","https://questionnaires.armssoftware.com/646e1addf37a"],
  ["Columbia University","NY","D1","Women","Tennis","https://questionnaires.armssoftware.com/b361ee67e923"],
  ["Concordia University Irvine","CA","D2","Men","Tennis","https://questionnaires.armssoftware.com/a5a0e1a6edc4"],
  ["Concordia University Irvine","CA","D2","Women","Tennis","https://questionnaires.armssoftware.com/7f33f2a35c04"],
  ["Concordia University Wisconsin","WI","D3","Men","Tennis","https://cuwfalcons.com/sports/2025/7/3/mens-tennis-recruit-me.aspx"],
  ["Concordia University Wisconsin","WI","D3","Women","Tennis","https://cuwfalcons.com/sports/2025/7/3/womens-tennis-recruit-me.aspx"],
  ["Coppin State University","MD","D1","Men","Tennis","https://coppinstatesports.com/sb_output.aspx?form=3"],
  ["Coppin State University","MD","D1","Women","Tennis","https://coppinstatesports.com/sb_output.aspx?form=3"],
  ["Creighton University","NE","D1","Men","Tennis","https://gocreighton.com/form/3"],
  ["Creighton University","NE","D1","Women","Tennis","https://gocreighton.com/form/3"],
  ["Davidson College","NC","D1","Men","Tennis","https://questionnaires.armssoftware.com/742c77ab5924"],
  ["Davidson College","NC","D1","Women","Tennis","https://questionnaires.armssoftware.com/8b60763a76e1"],
  ["Delaware State University","DE","D1","Women","Tennis","https://questionnaires.armssoftware.com/9a1240910d31?path=wten"],
  ["Drake University","IA","D1","Men","Tennis","https://questionnaires.armssoftware.com/77a96dae1b45"],
  ["Duke University","NC","D1","Men","Tennis","https://questionnaires.armssoftware.com/c72cde0515e2"],
  ["Duke University","NC","D1","Women","Tennis","https://questionnaires.armssoftware.com/66e15128b388"],
  ["Eastern Michigan University","MI","D1","Women","Tennis","https://questionnaires.armssoftware.com/bff6b7f1ea6d"],
  ["Emory University","GA","D3","Men","Tennis","https://questionnaires.armssoftware.com/dfe45ba413ff"],
  ["Emory University","GA","D3","Women","Tennis","https://questionnaires.armssoftware.com/55fc46d7dd91"],
  ["Fairleigh Dickinson University","NJ","D1","Women","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=475&sportid=44"],
  ["Fairmont State University","WV","D2","Men","Tennis","https://fightingfalcons.com/sb_output.aspx?form=20"],
  ["Fairmont State University","WV","D2","Women","Tennis","https://fightingfalcons.com/sb_output.aspx?form=19"],
  ["Fordham University","NY","D1","Women","Tennis","https://questionnaires.armssoftware.com/80659d3fc6a5"],
  ["Franklin & Marshall College","PA","D3","Both","Tennis","https://questionnaires.armssoftware.com/e7eb2adb46c7"],
  ["Fresno State University","CA","D1","Men","Tennis","https://questionnaires.armssoftware.com/1f18d321cfcf"],
  ["Fresno State University","CA","D1","Women","Tennis","https://questionnaires.armssoftware.com/0bfe386c7847"],
  ["George Fox University","OR","D3","Both","Tennis","https://athletics.georgefox.edu/sb_output.aspx?form=3"],
  ["Georgia Southern University","GA","D1","Men","Tennis","https://questionnaires.armssoftware.com/07701d6f530a"],
  ["Georgia Southern University","GA","D1","Women","Tennis","https://questionnaires.armssoftware.com/0cea2507c10b"],
  ["Georgia Southwestern State University","GA","D2","Men","Tennis","https://questionnaires.armssoftware.com/0ce8a7804e21"],
  ["Gonzaga University","WA","D1","Both","Tennis","https://gozags.com/sb_output.aspx?form=3"],
  ["Gonzaga University","WA","D1","Men","Tennis","https://questionnaires.armssoftware.com/41f95267a119"],
  ["Gonzaga University","WA","D1","Women","Tennis","https://questionnaires.armssoftware.com/c815b9df0050"],
  ["Grambling State University","LA","D1","Women","Tennis","https://gsutigers.com/sb_output.aspx?form=3"],
  ["Grand Canyon University","AZ","D1","Women","Tennis","https://gculopes.com/form/94"],
  ["Grand Canyon University","AZ","D1","Men","Tennis","https://gculopes.com/form/94"],
  ["Hawai'i Pacific University","HI","D2","Women","Tennis","https://questionnaires.armssoftware.com/fdd66fd149cc"],
  ["Highline College","WA","JUCO","Women","Tennis","https://highlineathletics.com/sb_output.aspx?form=3"],
  ["Ithaca College","NY","D3","Men","Tennis","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjIxMTA=-cn3Z45m6FdM=&ptype=recruit"],
  ["Ithaca College","NY","D3","Women","Tennis","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjIxMTA=-cn3Z45m6FdM=&ptype=recruit"],
  ["James Madison University","VA","D1","Men","Tennis","https://questionnaires.armssoftware.com/42787b4a43bd"],
  ["James Madison University","VA","D1","Women","Tennis","https://questionnaires.armssoftware.com/7c38f31b63c6"],
  ["Kutztown University","PA","D2","Men","Tennis","https://questionnaires.armssoftware.com/ea892833b1ef"],
  ["Kutztown University","PA","D2","Women","Tennis","https://questionnaires.armssoftware.com/e88f58ddc535"],
  ["Lehigh University","PA","D1","Men","Tennis","https://questionnaires.armssoftware.com/3d0690efea2d"],
  ["Lewis & Clark College","OR","D3","Both","Tennis","https://apply.lclark.edu/register/recruit"],
  ["Long Beach State University","CA","D1","Women","Tennis","https://questionnaires.armssoftware.com/bb6cb78cec88"],
  ["Lubbock Christian University","TX","D2","Men","Tennis","https://questionnaires.armssoftware.com/4c99c94692fc"],
  ["Lubbock Christian University","TX","D2","Women","Tennis","https://questionnaires.armssoftware.com/ed1bcb844532"],
  ["Macalester College","MN","D3","Men","Tennis","https://forms.arirecruiting.com/forms/macalestercollege_m.w.tennis/form"],
  ["Macalester College","MN","D3","Women","Tennis","https://forms.arirecruiting.com/forms/macalestercollege_m.w.tennis/form"],
  ["Massachusetts Institute of Technology","MA","D3","Men","Tennis","https://questionnaires.armssoftware.com/067807003e46"],
  ["Massachusetts Institute of Technology","MA","D3","Women","Tennis","https://questionnaires.armssoftware.com/3a945315c46a"],
  ["Massachusetts Institute of Technology","MA","D3","Men","Football","https://questionnaires.armssoftware.com/d22c6482a4b5"],
  ["McDaniel College","MD","D3","Men","Tennis","https://mcdanielathletics.com/sb_output.aspx?form=3"],
  ["McDaniel College","MD","D3","Women","Tennis","https://mcdanielathletics.com/sb_output.aspx?form=3"],
  ["McNeese State University","LA","D1","Women","Tennis","https://mcneesesports.com/sb_output.aspx?form=3&tab=prospectiveathleteform"],
  ["Mercyhurst University","PA","D1","Men","Tennis","https://questionnaires.armssoftware.com/70997edc1014"],
  ["Mercyhurst University","PA","D1","Women","Tennis","https://questionnaires.armssoftware.com/83f651d4a17a"],
  ["Merrimack College","MA","D1","Men","Tennis","https://questionnaires.armssoftware.com/95246a6f7fcd"],
  ["Merrimack College","MA","D1","Women","Tennis","https://questionnaires.armssoftware.com/e6867a5ae547"],
  ["Miami University","OH","D1","Women","Tennis","https://questionnaires.armssoftware.com/1b246bed9b67"],
  ["Michigan Technological University","MI","D2","Men","Tennis","https://questionnaires.armssoftware.com/30e8c3450869"],
  ["Millersville University","PA","D2","Both","Tennis","https://questionnaires.armssoftware.com/ad624595ce9d"],
  ["Mississippi Valley State University","MS","D1","Men","Tennis","https://mvsusports.com/sb_output.aspx?form=3"],
  ["Mississippi Valley State University","MS","D1","Women","Tennis","https://mvsusports.com/sb_output.aspx?form=3"],
  ["Missouri State University","MO","D1","Women","Tennis","https://questionnaires.armssoftware.com/37a8f80c0d56"],
  ["Montana State University","MT","D1","Men","Tennis","https://questionnaires.armssoftware.com/da278189096e"],
  ["Montana State University","MT","D1","Women","Tennis","https://questionnaires.armssoftware.com/0d317a81ea3f"],
  ["Mount St. Mary's University","MD","D1","Men","Tennis","https://questionnaires.armssoftware.com/a409005b1be5"],
  ["Mount St. Mary's University","MD","D1","Women","Tennis","https://questionnaires.armssoftware.com/671ecdfc9737"],
  ["New York University","NY","D3","Men","Tennis","https://questionnaires.armssoftware.com/2f6065d2e25f"],
  ["Norfolk State University","VA","D1","Men","Tennis","https://questionnaires.armssoftware.com/c36b96495e70"],
  ["Norfolk State University","VA","D1","Women","Tennis","https://questionnaires.armssoftware.com/8797cc1de481"],
  ["North Carolina A&T State University","NC","D1","Both","Tennis","https://questionnaires.armssoftware.com/0ca800e11608"],
  ["North Carolina A&T State University","NC","D1","Men","Football","https://questionnaires.armssoftware.com/bfd9d47b9e79?path=football"],
  ["North Carolina Central University","NC","D1","Men","Tennis","https://questionnaires.armssoftware.com/75ddea380e0b"],
  ["North Carolina Central University","NC","D1","Men","Football","https://questionnaires.armssoftware.com/cda76fdd40a8"],
  ["Northern Arizona University","AZ","D1","Men","Tennis","https://questionnaires.armssoftware.com/b0f9c40a80cb"],
  ["Northern Arizona University","AZ","D1","Women","Tennis","https://questionnaires.armssoftware.com/d6be1814f0aa"],
  ["Northern Illinois University","IL","D1","Men","Tennis","https://questionnaires.armssoftware.com/9fed50810cea"],
  ["Norwich University","VT","D3","Men","Tennis","https://norwichathletics.com/sb_output.aspx?form=3"],
  ["Occidental College","CA","D3","Both","Tennis","https://questionnaires.armssoftware.com/7be2357588f2"],
  ["Ohio Wesleyan University","OH","D3","Women","Tennis","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjA1OTM=-87Fy1JlJnrY=&ptype=recruit"],
  ["Ottawa University Arizona","AZ","NAIA","Men","Tennis","https://college.captainu.com/ottawa-university-arizona/mens/tennis/questionnaire"],
  ["Ouachita Baptist University","AR","D2","Men","Tennis","https://obutigers.com/sb_output.aspx?form=3"],
  ["Ouachita Baptist University","AR","D2","Women","Tennis","https://obutigers.com/sb_output.aspx?form=3"],
  ["Pepperdine University","CA","D1","Women","Tennis","https://questionnaires.armssoftware.com/137e215a92c3"],
  ["Portland State University","OR","D1","Both","Tennis","https://goviks.com/sb_output.aspx?form=5"],
  ["Purdue University","IN","D1","Men","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=1670&sportid=43"],
  ["Quinnipiac University","CT","D1","Men","Tennis","https://questionnaires.armssoftware.com/b1ad091c7c36"],
  ["Quinnipiac University","CT","D1","Women","Tennis","https://questionnaires.armssoftware.com/b779bfdc0d04"],
  ["Rice University","TX","D1","Women","Tennis","https://docs.google.com/forms/d/e/1FAIpQLSfPfCemtHYjureefZXlWM1T-Hm5s4fgAZ8vntBW5U_A4mUUAg/viewform"],
  ["Rose-Hulman Institute of Technology","IN","D3","Both","Tennis","https://athletics.rose-hulman.edu/sports/2020/6/18/tennis-recruiting-form"],
  ["Sacred Heart University","CT","D1","Men","Tennis","https://questionnaires.armssoftware.com/b88650611b22"],
  ["Sacred Heart University","CT","D1","Women","Tennis","https://questionnaires.armssoftware.com/46e2284d25ad"],
  ["Saint Anselm College","NH","D2","Women","Tennis","https://questionnaires.armssoftware.com/1aa632386835"],
  ["Saint Mary's College of California","CA","D1","Men","Tennis","https://questionnaires.armssoftware.com/105ec96873b4"],
  ["Saint Mary's College of California","CA","D1","Women","Tennis","https://questionnaires.armssoftware.com/dbd20a889ff7"],
  ["Sewanee: The University of the South","TN","D3","Men","Tennis","https://questionnaires.armssoftware.com/3a64493d0d18"],
  ["Sewanee: The University of the South","TN","D3","Women","Tennis","https://questionnaires.armssoftware.com/41245dffdc40"],
  ["Southeastern Louisiana University","LA","D1","Women","Tennis","https://questionnaires.armssoftware.com/f8f8424e9cb0"],
  ["Southern Illinois University Edwardsville","IL","D1","Women","Tennis","https://questionnaires.armssoftware.com/60acbf3b0238"],
  ["Southern New Hampshire University","NH","D2","Men","Tennis","https://questionnaires.armssoftware.com/a8152fc7ea80"],
  ["Southern New Hampshire University","NH","D2","Women","Tennis","https://questionnaires.armssoftware.com/1fdedda802cb"],
  ["Southern University","LA","D1","Women","Tennis","https://gojagsports.com/sb_output.aspx?form=3"],
  ["Spring Hill College","AL","D2","Men","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=519&sportid=43"],
  ["Spring Hill College","AL","D2","Women","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=519&sportid=44"],
  ["St. Edward's University","TX","D2","Men","Tennis","https://gohilltoppers.com/sports/2016/9/27/seu-mens-tennis-recruit-questionnaire.aspx"],
  ["St. Edward's University","TX","D2","Women","Tennis","https://gohilltoppers.com/sports/2016/9/27/seu-womens-tennis-recruit-questionnaire-2.aspx"],
  ["St. John's University","NY","D1","Women","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=413&sportid=44"],
  ["St. Norbert College","WI","D3","Men","Tennis","https://explore.snc.edu/register/m.tennis.rfi"],
  ["St. Norbert College","WI","D3","Women","Tennis","https://explore.snc.edu/register/w.tennis.rfi"],
  ["St. Norbert College","WI","D3","Men","Football","https://explore.snc.edu/register/footballrecruitingquestionnaire"],
  ["St. Olaf College","MN","D3","Men","Tennis","https://athletics.stolaf.edu/sports/2016/9/14/tennis-recruit-questionnaire"],
  ["St. Olaf College","MN","D3","Women","Tennis","https://athletics.stolaf.edu/sports/2016/9/14/tennis-recruit-questionnaire"],
  ["Syracuse University","NY","D1","Women","Tennis","https://cuse.com/form/129"],
  ["Temple University","PA","D1","Men","Tennis","https://questionnaires.armssoftware.com/a85e8ceacf25"],
  ["Temple University","PA","D1","Women","Tennis","https://questionnaires.armssoftware.com/b90b25336c34"],
  ["Texas Christian University","TX","D1","Women","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=1677&sportid=44"],
  ["Texas Christian University","TX","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=1677&sportid=18"],
  ["The College of New Jersey","NJ","D3","Both","Tennis","https://forms.arirecruiting.com/tcnj_tennis/form"],
  ["Towson University","MD","D1","Women","Tennis","https://questionnaires.armssoftware.com/bccd45a42cce"],
  ["Troy University","AL","D1","Men","Tennis","https://troytrojans.com/sb_output.aspx?form=3"],
  ["Troy University","AL","D1","Women","Tennis","https://troytrojans.com/sb_output.aspx?form=3"],
  ["Union College","NY","D3","Men","Tennis","https://questionnaires.armssoftware.com/0713e1cc8e8f"],
  ["Union College","NY","D3","Women","Tennis","https://questionnaires.armssoftware.com/a7c5c27b863d"],
  ["United States Air Force Academy","CO","D1","Men","Tennis","https://questionnaires.armssoftware.com/6727f7661ccf"],
  ["University of Arizona","AZ","D1","Men","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=375&sportid=43"],
  ["University of Arizona","AZ","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=375&sportid=18"],
  ["University of California, Davis","CA","D1","Men","Tennis","https://questionnaires.armssoftware.com/71f8b192d6f8"],
  ["University of California, Irvine","CA","D1","Women","Tennis","https://questionnaires.armssoftware.com/9827b3f36be8"],
  ["University of California, Los Angeles","CA","D1","Men","Tennis","https://questionnaires.armssoftware.com/12e7fbe05180"],
  ["University of California, Riverside","CA","D1","Men","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=1631&sportid=43"],
  ["University of Central Florida","FL","D1","Women","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=382&sportid=44"],
  ["University of Charleston","WV","D2","Men","Tennis","https://ucgoldeneagles.com/sb_output.aspx?form=3"],
  ["University of Charleston","WV","D2","Women","Tennis","https://ucgoldeneagles.com/sb_output.aspx?form=3"],
  ["University of Cincinnati","OH","D1","Women","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=379&sportid=44"],
  ["University of Colorado","CO","D1","Women","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=1684&sportid=44"],
  ["University of Connecticut","CT","D1","Women","Tennis","https://questionnaires.armssoftware.com/6d4f9b46d68d"],
  ["University of Denver","CO","D1","Men","Tennis","https://questionnaires.armssoftware.com/e44f06c052ec"],
  ["University of Georgia","GA","D1","Men","Tennis","https://questionnaires.armssoftware.com/ffec75636f03"],
  ["University of Georgia","GA","D1","Women","Tennis","https://questionnaires.armssoftware.com/7ac9286c58ec"],
  ["University of Hawai'i at Mānoa","HI","D1","Men","Tennis","https://questionnaires.armssoftware.com/9c7ba4a2684d"],
  ["University of Iowa","IA","D1","Women","Tennis","https://questionnaires.armssoftware.com/e85e74d7de96"],
  ["University of Kansas","KS","D1","Women","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=332&sportid=44"],
  ["University of Louisiana at Lafayette","LA","D1","Men","Tennis","https://questionnaires.armssoftware.com/a097fc5f4fc7"],
  ["University of Louisiana at Lafayette","LA","D1","Women","Tennis","https://questionnaires.armssoftware.com/79bfa3a8efef"],
  ["University of Lynchburg","VA","D3","Men","Tennis","https://forms.arirecruiting.com/lynchburg_tennis.m.w/2024_25"],
  ["University of Lynchburg","VA","D3","Women","Tennis","https://forms.arirecruiting.com/lynchburg_tennis.m.w/2024_25"],
  ["University of Maryland Baltimore County","MD","D1","Men","Tennis","https://umbcretrievers.com/sb_output.aspx?form=3"],
  ["University of Maryland Baltimore County","MD","D1","Women","Tennis","https://umbcretrievers.com/sb_output.aspx?form=3"],
  ["University of Maryland, College Park","MD","D1","Women","Tennis","https://questionnaires.armssoftware.com/da23927d069f"],
  ["University of Minnesota","MN","D1","Women","Tennis","https://questionnaires.armssoftware.com/8f1b7bddc9fe"],
  ["University of Mount Olive","NC","D2","Men","Tennis","https://questionnaires.armssoftware.com/4cd7bbeac18d"],
  ["University of Mount Olive","NC","D2","Women","Tennis","https://questionnaires.armssoftware.com/4ad0a29b23d9"],
  ["University of Nebraska","NE","D1","Men","Tennis","https://questionnaires.armssoftware.com/c4a14b13cb97"],
  ["University of Nebraska","NE","D1","Women","Tennis","https://questionnaires.armssoftware.com/052b1e5ef4f7"],
  ["University of Nebraska Omaha","NE","D1","Men","Tennis","https://questionnaires.armssoftware.com/cf1837ec0f62"],
  ["University of Nebraska Omaha","NE","D1","Women","Tennis","https://questionnaires.armssoftware.com/d2d4273c0a83"],
  ["University of Nevada, Las Vegas","NV","D1","Men","Tennis","https://questionnaires.armssoftware.com/ad91602dd329"],
  ["University of New Mexico","NM","D1","Men","Tennis","https://questionnaires.armssoftware.com/3177fb02ca2e"],
  ["University of New Mexico","NM","D1","Women","Tennis","https://questionnaires.armssoftware.com/f6b9cecbcac8"],
  ["University of North Texas","TX","D1","Women","Tennis","https://questionnaires.armssoftware.com/f40c1ffd6eca"],
  ["University of Oregon","OR","D1","Men","Tennis","https://goducks.com/form/9"],
  ["University of Oregon","OR","D1","Women","Tennis","https://goducks.com/form/15"],
  ["University of Pennsylvania","PA","D1","Men","Tennis","https://questionnaires.armssoftware.com/53802480cf69"],
  ["University of Pennsylvania","PA","D1","Women","Tennis","https://questionnaires.armssoftware.com/be0aae4eace2"],
  ["University of Portland","OR","D1","Both","Tennis","https://portlandpilots.com/sb_output.aspx?form=39"],
  ["University of Rhode Island","RI","D1","Women","Tennis","https://questionnaires.armssoftware.com/5e11965b834f"],
  ["University of Rochester","NY","D3","Men","Tennis","https://questionnaires.armssoftware.com/26b1ab2c6e99"],
  ["University of Rochester","NY","D3","Women","Tennis","https://questionnaires.armssoftware.com/ff3a33d983b6"],
  ["University of South Carolina","SC","D1","Women","Tennis","https://questionnaires.armssoftware.com/a43ff372c469"],
  ["University of South Carolina Upstate","SC","D1","Men","Tennis","https://questionnaires.armssoftware.com/7c3c390f9fb1"],
  ["University of South Carolina Upstate","SC","D1","Women","Tennis","https://questionnaires.armssoftware.com/faa19bf9e0e6"],
  ["University of Southern California","CA","D1","Women","Tennis","https://questionnaires.armssoftware.com/a62d44c45055"],
  ["University of Southern Indiana","IN","D1","Both","Tennis","https://questionnaires.armssoftware.com/91a808d54133"],
  ["University of Southern Indiana","IN","D1","Men","Tennis","https://questionnaires.armssoftware.com/91a808d54133"],
  ["University of Southern Mississippi","MS","D1","Men","Tennis","https://questionnaires.armssoftware.com/12617061d57c"],
  ["University of Southern Mississippi","MS","D1","Women","Tennis","https://questionnaires.armssoftware.com/a8ef37048fa2"],
  ["University of Tennessee at Chattanooga","TN","D1","Men","Tennis","https://questionnaires.armssoftware.com/0844da64a055"],
  ["University of Tennessee at Chattanooga","TN","D1","Women","Tennis","https://questionnaires.armssoftware.com/631ef4eecdf5"],
  ["University of Texas at Dallas","TX","D3","Women","Tennis","https://questionnaires.armssoftware.com/1a2527341e48"],
  ["University of Toledo","OH","D1","Men","Tennis","https://questionnaires.armssoftware.com/5af0186dd3ab"],
  ["University of Toledo","OH","D1","Women","Tennis","https://questionnaires.armssoftware.com/14adf3569e32"],
  ["University of Utah","UT","D1","Men","Tennis","https://questionnaires.armssoftware.com/aec82e71061a"],
  ["University of Utah","UT","D1","Women","Tennis","https://questionnaires.armssoftware.com/ed7073f0db5f"],
  ["University of Washington","WA","D1","Men","Tennis","https://questionnaires.armssoftware.com/1b9c23153018"],
  ["University of Washington","WA","D1","Women","Tennis","https://gohuskies.com/sports/2017/12/4/uw-wtennis-recruit-questionnaire"],
  ["University of West Alabama","AL","D2","Men","Tennis","https://questionnaires.armssoftware.com/058a55937d66?path=mten"],
  ["University of West Alabama","AL","D2","Women","Tennis","https://questionnaires.armssoftware.com/100cc5bf934a?path=wten"],
  ["University of West Alabama","AL","D2","Men","Football","https://questionnaires.armssoftware.com/a0c5b8874e91"],
  ["University of West Florida","FL","D2","Men","Tennis","https://questionnaires.armssoftware.com/56d9ada8f225"],
  ["University of West Florida","FL","D2","Women","Tennis","https://goargos.com/sb_output.aspx?form=3"],
  ["University of Wisconsin","WI","D1","Men","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=444&sportid=43"],
  ["University of Wisconsin","WI","D1","Women","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=444&sportid=44"],
  ["University of Wisconsin-Whitewater","WI","D3","Men","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=1616&sportid=43"],
  ["University of Wisconsin-Whitewater","WI","D3","Women","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=1616&sportid=44"],
  ["Utah Tech University","UT","D1","Women","Tennis","https://questionnaires.armssoftware.com/633fd02e2f01"],
  ["Utah Tech University","UT","D1","Men","Football","https://questionnaires.armssoftware.com/5b94f7f7f864"],
  ["Vermont State University Lyndon","VT","D3","Men","Tennis","https://vtsuhornets.com/sports/2022/7/26/mens-tennis-recruiting-questionnaire.aspx"],
  ["Virginia Tech","VA","D1","Men","Tennis","https://questionnaires.armssoftware.com/eec718334433"],
  ["Virginia Tech","VA","D1","Women","Tennis","https://questionnaires.armssoftware.com/1a91cd814fa7"],
  ["Washington and Lee University","VA","D3","Women","Tennis","https://questionnaires.armssoftware.com/280718398307"],
  ["Washington and Lee University","VA","D3","Men","Football","https://questionnaires.armssoftware.com/102524f8b7ed"],
  ["Washington University in St. Louis","MO","D3","Men","Tennis","https://washubears.com/sports/2022/8/2/mens-tennis-recruiting-questionnaire.aspx"],
  ["Washington University in St. Louis","MO","D3","Women","Tennis","https://washubears.com/sports/2022/8/2/womens-tennis-recruiting-questionnaire.aspx"],
  ["Washington University in St. Louis","MO","D3","Men","Football","https://washubears.com/sports/2022/8/2/football-recruiting-questionnaire.aspx"],
  ["Weber State University","UT","D1","Men","Tennis","https://questionnaires.armssoftware.com/4645e65f092e"],
  ["Weber State University","UT","D1","Women","Tennis","https://questionnaires.armssoftware.com/eae6833f4645"],
  ["Wesleyan University","CT","D3","Men","Tennis","https://questionnaires.armssoftware.com/036b571bb6d2"],
  ["Wesleyan University","CT","D3","Women","Tennis","https://questionnaires.armssoftware.com/229540e9370b"],
  ["West Liberty University","WV","D2","Men","Tennis","https://hilltoppersports.com/sb_output.aspx?form=3"],
  ["West Liberty University","WV","D2","Women","Tennis","https://hilltoppersports.com/sb_output.aspx?form=3"],
  ["Western Kentucky University","KY","D1","Women","Tennis","https://college.jumpforward.com/questionnaire.aspx?iid=370&sportid=44"],
  ["Whitman College","WA","D3","Men","Tennis","https://whitmanblues.com/sb_output.aspx?form=3"],
  ["Whitworth University","WA","D3","Women","Tennis","https://questionnaires.armssoftware.com/aea351052c4e"],
  ["Whitworth University","WA","D3","Men","Tennis","https://questionnaires.armssoftware.com/775e5a5b40a4"],
  ["Winthrop University","SC","D1","Men","Tennis","https://questionnaires.armssoftware.com/c0e97652f92b"],
  ["Winthrop University","SC","D1","Women","Tennis","https://questionnaires.armssoftware.com/700ceff12ead"],
  ["Xavier University","OH","D1","Men","Tennis","https://questionnaires.armssoftware.com/e3cacc446dd4"],
  ["Xavier University","OH","D1","Women","Tennis","https://questionnaires.armssoftware.com/285236a54c2a"],
  ["Alcorn State University","MS","D1","Men","Track & Field","https://alcornsports.com/sb_output.aspx?form=3"],
  ["Alcorn State University","MS","D1","Women","Track & Field","https://alcornsports.com/sb_output.aspx?form=3"],
  ["Arizona State University","AZ","D1","Both","Track & Field","https://questionnaires.armssoftware.com/173d43444532"],
  ["Arkansas Tech University","AR","D2","Women","Track & Field","https://arkansastechsports.com/sb_output.aspx?form=3"],
  ["Ashland University","OH","D2","Both","Track & Field","https://questionnaires.armssoftware.com/141bc5e4ed6d"],
  ["Auburn University","AL","D1","Men","Track & Field","https://questionnaires.armssoftware.com/552096d2d021"],
  ["Auburn University","AL","D1","Women","Track & Field","https://questionnaires.armssoftware.com/09294e5aaa4f"],
  ["Bates College","ME","D3","Men","Track & Field","https://questionnaires.armssoftware.com/122b91079be9"],
  ["Bates College","ME","D3","Women","Track & Field","https://questionnaires.armssoftware.com/30e029e727cc"],
  ["Baylor University","TX","D1","Both","Track & Field","https://questionnaires.armssoftware.com/4711f4c6ed7b"],
  ["Bentley University","MA","D2","Both","Track & Field","https://questionnaires.armssoftware.com/b613ed65662b"],
  ["Boise State University","ID","D1","Both","Track & Field","https://questionnaires.armssoftware.com/e0c3097c115b"],
  ["Boston College","MA","D1","Men","Track & Field","https://questionnaires.armssoftware.com/44a8d19a067a"],
  ["Boston College","MA","D1","Women","Track & Field","https://questionnaires.armssoftware.com/aba53dee4a4d"],
  ["Boston University","MA","D1","Both","Track & Field","https://questionnaires.armssoftware.com/9d5bf685a429"],
  ["Brandeis University","MA","D3","Men","Track & Field","https://questionnaires.armssoftware.com/7691631e1b1f"],
  ["Brandeis University","MA","D3","Women","Track & Field","https://questionnaires.armssoftware.com/cf3c9f4af9fe"],
  ["Brown University","RI","D1","Both","Track & Field","https://questionnaires.armssoftware.com/0255d535e6ec"],
  ["Bryant University","RI","D1","Women","Track & Field","https://questionnaires.armssoftware.com/044877856980"],
  ["Bushnell University","OR","NAIA","Both","Track & Field","https://bushnellbeacons.com/sb_output.aspx?form=27"],
  ["California Polytechnic State University","CA","D1","Both","Track & Field","https://questionnaires.armssoftware.com/b98c4fa1a3ac"],
  ["Central Washington University","WA","D2","Both","Track & Field","https://wildcatsports.com/sb_output.aspx?form=3"],
  ["Clark College","WA","JUCO","Both","Track & Field","https://clarkpenguins.com/sb_output.aspx?form=3"],
  ["Coastal Carolina University","SC","D1","Both","Track & Field","https://questionnaires.armssoftware.com/63e6251205c3"],
  ["Colorado State University","CO","D1","Women","Track & Field","https://college.jumpforward.com/questionnaire.aspx?iid=1606&sportid=56"],
  ["Colorado State University Pueblo","CO","D2","Both","Track & Field","https://questionnaires.armssoftware.com/5a8df0a41f2c"],
  ["Colorado State University Pueblo","CO","D2","Men","Football","https://gothunderwolves.com/sports/2022/2/3/csu-pueblo-football-recruit-questionnaire.aspx"],
  ["Coppin State University","MD","D1","Men","Track & Field","https://coppinstatesports.com/sb_output.aspx?form=3"],
  ["Coppin State University","MD","D1","Women","Track & Field","https://coppinstatesports.com/sb_output.aspx?form=3"],
  ["Corban University","OR","NAIA","Both","Track & Field","https://corbanwarriors.com/sb_output.aspx?form=3&tab=prospectivestudent-athletequestionnaire"],
  ["Delaware State University","DE","D1","Men","Track & Field","https://dsuhornets.com/sb_output.aspx?form=7"],
  ["Dickinson State University","ND","NAIA","Men","Track & Field","https://dsubluehawks.com/sb_output.aspx?form=3"],
  ["Dickinson State University","ND","NAIA","Women","Track & Field","https://dsubluehawks.com/sb_output.aspx?form=3"],
  ["Drake University","IA","D1","Men","Track & Field","https://questionnaires.armssoftware.com/8afae3641693"],
  ["Drake University","IA","D1","Women","Track & Field","https://questionnaires.armssoftware.com/129ee71c3df4"],
  ["Duke University","NC","D1","Both","Track & Field","https://questionnaires.armssoftware.com/47e14e1c94d6"],
  ["Eastern New Mexico University","NM","D2","Both","Track & Field","https://questionnaires.armssoftware.com/0b15d0554513"],
  ["Eastern Oregon University","OR","NAIA","Both","Track & Field","https://eousports.com/sb_output.aspx?form=3"],
  ["Everett Community College","WA","JUCO","Women","Track & Field","https://athletics.everettcc.edu/Recruits/Recruiting_Form_-_Women-s_Track_-_Field"],
  ["Everett Community College","WA","JUCO","Men","Track & Field","https://athletics.everettcc.edu/Recruits/Recruiting_Form_-_Men-s_Track_-_Field"],
  ["Fairmont State University","WV","D2","Both","Track & Field","https://fightingfalcons.com/sb_output.aspx?form=27"],
  ["Florida State University","FL","D1","Both","Track & Field","https://questionnaires.armssoftware.com/6bb68678fcd1"],
  ["Fresno State University","CA","D1","Men","Track & Field","https://questionnaires.armssoftware.com/5a2ef7be3f0e"],
  ["Fresno State University","CA","D1","Women","Track & Field","https://questionnaires.armssoftware.com/5e22e31fed6d"],
  ["Gardner-Webb University","NC","D1","Both","Track & Field","https://questionnaires.armssoftware.com/cc06ec8bd177"],
  ["George Fox University","OR","D3","Both","Track & Field","https://athletics.georgefox.edu/sb_output.aspx?form=3"],
  ["Georgia Southern University","GA","D1","Women","Track & Field","https://questionnaires.armssoftware.com/5766944f90c0"],
  ["Gonzaga University","WA","D1","Both","Track & Field","https://gozags.com/sb_output.aspx?form=3"],
  ["Grambling State University","LA","D1","Men","Track & Field","https://gsutigers.com/sb_output.aspx?form=3"],
  ["Grambling State University","LA","D1","Women","Track & Field","https://gsutigers.com/sb_output.aspx?form=3"],
  ["Grand Canyon University","AZ","D1","Both","Track & Field","https://gculopes.com/form/94"],
  ["Grand Valley State University","MI","D2","Both","Track & Field","https://questionnaires.armssoftware.com/5f3f5e3b177b"],
  ["Harvard University","MA","D1","Both","Track & Field","https://questionnaires.armssoftware.com/3a42e896419f"],
  ["Idaho State University","ID","D1","Both","Track & Field","https://questionnaires.armssoftware.com/3f9f51e50cc7"],
  ["Indiana University Bloomington","IN","D1","Both","Track & Field","https://questionnaires.armssoftware.com/09c3636cf907"],
  ["Iowa State University","IA","D1","Men","Track & Field","https://questionnaires.armssoftware.com/83555dad0468"],
  ["Iowa State University","IA","D1","Women","Track & Field","https://questionnaires.armssoftware.com/1f54622f7a2f"],
  ["Ithaca College","NY","D3","Men","Track & Field","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjIxMTI=-4OBOp8umP64=&ptype=recruit"],
  ["Ithaca College","NY","D3","Women","Track & Field","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjIxMTM=-5P+snNBJPCo=&ptype=recruit"],
  ["Jacksonville State University","AL","D1","Men","Track & Field","https://questionnaires.armssoftware.com/70dc285dcde1"],
  ["James Madison University","VA","D1","Women","Track & Field","https://questionnaires.armssoftware.com/e0b8fce34d7c"],
  ["Kansas State University","KS","D1","Both","Track & Field","https://questionnaires.armssoftware.com/192d07a6fea3"],
  ["Kentucky Wesleyan College","KY","D2","Both","Track & Field","https://questionnaires.armssoftware.com/ec66a53fb746"],
  ["Kentucky Wesleyan College","KY","D2","Men","Football","https://questionnaires.armssoftware.com/a8d24220ab02"],
  ["Lane Community College","OR","JUCO","Both","Track & Field","https://www.lanetitans.com/sports/track/2018-19/questionnaire"],
  ["Lewis & Clark College","OR","D3","Both","Track & Field","https://apply.lclark.edu/register/recruit"],
  ["Long Beach State University","CA","D1","Both","Track & Field","https://questionnaires.armssoftware.com/553c4c75be91"],
  ["Louisiana State University","LA","D1","Both","Track & Field","https://questionnaires.armssoftware.com/0ac546a5bf3f"],
  ["Louisiana Tech University","LA","D1","Both","Track & Field","https://latechsports.com/sb_output.aspx?form=56"],
  ["Lyon College","AR","NAIA","Men","Track & Field","https://lyonscots.com/sb_output.aspx?form=3"],
  ["Lyon College","AR","NAIA","Women","Track & Field","https://lyonscots.com/sb_output.aspx?form=3"],
  ["Manhattan University","NY","D1","Both","Track & Field","https://questionnaires.armssoftware.com/40b154c9e780"],
  ["Marist University","NY","D1","Men","Track & Field","https://questionnaires.armssoftware.com/96d09e229516"],
  ["Marist University","NY","D1","Women","Track & Field","https://questionnaires.armssoftware.com/fd487ce27986"],
  ["Marist University","NY","D1","Men","Football","https://questionnaires.armssoftware.com/fd0489e9b5c6"],
  ["Marquette University","WI","D1","Both","Track & Field","https://gomarquette.com/form/11"],
  ["Marshall University","WV","D1","Men","Track & Field","https://questionnaires.armssoftware.com/f7ca198e0f03"],
  ["Marshall University","WV","D1","Women","Track & Field","https://questionnaires.armssoftware.com/49c8be8e2539"],
  ["McDaniel College","MD","D3","Men","Track & Field","https://mcdanielathletics.com/sb_output.aspx?form=3"],
  ["McDaniel College","MD","D3","Women","Track & Field","https://mcdanielathletics.com/sb_output.aspx?form=3"],
  ["McNeese State University","LA","D1","Both","Track & Field","https://mcneesesports.com/sb_output.aspx?form=3&tab=prospectiveathleteform"],
  ["Merrimack College","MA","D1","Men","Track & Field","https://questionnaires.armssoftware.com/8f98206cf23a"],
  ["Merrimack College","MA","D1","Women","Track & Field","https://questionnaires.armssoftware.com/34ca2074a9f5"],
  ["Miami University","OH","D1","Both","Track & Field","https://questionnaires.armssoftware.com/2c862c011c39"],
  ["Michigan State University","MI","D1","Both","Track & Field","https://questionnaires.armssoftware.com/2c487b8fa2ee"],
  ["Michigan Technological University","MI","D2","Both","Track & Field","https://questionnaires.armssoftware.com/dd1ca7e09899"],
  ["Michigan Technological University","MI","D2","Men","Football","https://questionnaires.armssoftware.com/5104c69f22b4"],
  ["Mississippi State University","MS","D1","Both","Track & Field","https://hailstate.com/sb_output.aspx?form=2045"],
  ["Mississippi Valley State University","MS","D1","Men","Track & Field","https://mvsusports.com/sb_output.aspx?form=3"],
  ["Mississippi Valley State University","MS","D1","Women","Track & Field","https://mvsusports.com/sb_output.aspx?form=3"],
  ["Montana State University","MT","D1","Both","Track & Field","https://questionnaires.armssoftware.com/e2590a91021c"],
  ["Montana Technological University","MT","NAIA","Men","Track & Field","https://godiggers.com/sb_output.aspx?form=3"],
  ["Montana Technological University","MT","NAIA","Women","Track & Field","https://godiggers.com/sb_output.aspx?form=3"],
  ["Monterey Peninsula College","CA","JUCO","Both","Track & Field","https://docs.google.com/forms/d/e/1FAIpQLSfg3vofN1BkkIpjmmNguFn3whsk0IhXG3FNLq9Ky0iPNwzk9Q/viewform"],
  ["Morgan State University","MD","D1","Men","Track & Field","https://morganstatebears.com/sb_output.aspx?form=3"],
  ["Morgan State University","MD","D1","Women","Track & Field","https://morganstatebears.com/sb_output.aspx?form=3"],
  ["Mount St. Mary's University","MD","D1","Men","Track & Field","https://questionnaires.armssoftware.com/1327500cd87c"],
  ["Mount St. Mary's University","MD","D1","Women","Track & Field","https://questionnaires.armssoftware.com/8f13b023db0f"],
  ["New Jersey Institute of Technology","NJ","D1","Both","Track & Field","https://questionnaires.armssoftware.com/ed12eb516a9c"],
  ["New York University","NY","D3","Both","Track & Field","https://questionnaires.armssoftware.com/72c321886bd1"],
  ["Niagara University","NY","D1","Men","Track & Field","https://purpleeagles.com/sb_output.aspx?form=3"],
  ["Niagara University","NY","D1","Women","Track & Field","https://purpleeagles.com/sb_output.aspx?form=3"],
  ["Norfolk State University","VA","D1","Both","Track & Field","https://questionnaires.armssoftware.com/be7256258ba3"],
  ["North Carolina State University","NC","D1","Both","Track & Field","https://questionnaires.armssoftware.com/3ce2f22f298a"],
  ["Northwest University","WA","NAIA","Both","Track & Field","https://nueagles.com/sb_output.aspx?form=3"],
  ["Northwestern State University","LA","D1","Both","Track & Field","https://nsudemons.com/sb_output.aspx?form=6"],
  ["Norwich University","VT","D3","Both","Track & Field","https://norwichathletics.com/sb_output.aspx?form=3"],
  ["Oregon Institute of Technology","OR","NAIA","Both","Track & Field","https://oregontechowls.com/sb_output.aspx?form=3"],
  ["Oregon State University","OR","D1","Both","Track & Field","https://osubeavers.com/form/3"],
  ["Ottawa University Arizona","AZ","NAIA","Both","Track & Field","https://ouazspirit.com/sb_output.aspx?form=35"],
  ["Ouachita Baptist University","AR","D2","Men","Track & Field","https://obutigers.com/sb_output.aspx?form=3"],
  ["Ouachita Baptist University","AR","D2","Women","Track & Field","https://obutigers.com/sb_output.aspx?form=3"],
  ["Pepperdine University","CA","D1","Men","Track & Field","https://questionnaires.armssoftware.com/40d56bfda097"],
  ["Pepperdine University","CA","D1","Women","Track & Field","https://questionnaires.armssoftware.com/f1745ea28a5a"],
  ["Portland State University","OR","D1","Both","Track & Field","https://goviks.com/sb_output.aspx?form=3"],
  ["Providence College","RI","D1","Both","Track & Field","https://questionnaires.armssoftware.com/ab28e683f02b"],
  ["Quinnipiac University","CT","D1","Men","Track & Field","https://questionnaires.armssoftware.com/f5feb48935c6"],
  ["Quinnipiac University","CT","D1","Women","Track & Field","https://questionnaires.armssoftware.com/62371315b3d0"],
  ["Rocky Mountain College","MT","NAIA","Both","Track & Field","https://forms.gle/5HNmveF5yffYWbrT7"],
  ["Rowan University","NJ","D3","Men","Track & Field","https://questionnaires.armssoftware.com/cd4d8b214b39"],
  ["Rowan University","NJ","D3","Women","Track & Field","https://questionnaires.armssoftware.com/a08c0a2eb3da"],
  ["Sacred Heart University","CT","D1","Men","Track & Field","https://questionnaires.armssoftware.com/60dac62a1132"],
  ["Sacred Heart University","CT","D1","Women","Track & Field","https://questionnaires.armssoftware.com/164a10b18fda"],
  ["Saint Anselm College","NH","D2","Both","Track & Field","https://questionnaires.armssoftware.com/c4516dfb8099"],
  ["Saint Martin's University","WA","D2","Both","Track & Field","https://admissions.stmartin.edu/register/athletic_inquiry"],
  ["Saint Peter's University","NJ","D1","Both","Track & Field","https://saintpeterspeacocks.com/sb_output.aspx?form=3"],
  ["San Jose State University","CA","D1","Both","Track & Field","https://sjsuspartans.com/track-and-field-prospective-student-athlete-questionnaire"],
  ["Seattle Pacific University","WA","D2","Men","Track & Field","https://app.winwontech.com/questionnaire/seattlepacific/outdoortrackfield-m/X58t9DjfmvSgHoQ6EgDI"],
  ["South Dakota State University","SD","D1","Men","Track & Field","https://questionnaires.armssoftware.com/7808852cca9b"],
  ["South Dakota State University","SD","D1","Women","Track & Field","https://questionnaires.armssoftware.com/145ad377ffe1"],
  ["Southern Connecticut State University","CT","D2","Men","Track & Field","https://questionnaires.armssoftware.com/bfd16dee13f9"],
  ["Southern Nazarene University","OK","D2","Both","Track & Field","https://questionnaires.armssoftware.com/7a1e5977d57e"],
  ["Southern New Hampshire University","NH","D2","Men","Track & Field","https://questionnaires.armssoftware.com/07bfce68eae2"],
  ["Southern New Hampshire University","NH","D2","Women","Track & Field","https://questionnaires.armssoftware.com/5a3e9ca9301c"],
  ["Southern University","LA","D1","Both","Track & Field","https://gojagsports.com/sb_output.aspx?form=3"],
  ["Southwest Minnesota State University","MN","D2","Both","Track & Field","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjMxODY=-fAOOVF01UDI=&ptype=recruit"],
  ["Spring Hill College","AL","D2","Men","Track & Field","https://college.jumpforward.com/questionnaire.aspx?iid=519&sportid=56"],
  ["Spring Hill College","AL","D2","Women","Track & Field","https://college.jumpforward.com/questionnaire.aspx?iid=519&sportid=58"],
  ["St. Edward's University","TX","D2","Men","Track & Field","https://questionnaires.armssoftware.com/5980d6a1c8b8"],
  ["Stephen F. Austin State University","TX","D1","Men","Track & Field","https://questionnaires.armssoftware.com/e78dbda22b60"],
  ["Stephen F. Austin State University","TX","D1","Women","Track & Field","https://questionnaires.armssoftware.com/4440563afde5"],
  ["Stevenson University","MD","D3","Both","Track & Field","https://gomustangsports.com/sb_output.aspx?form=6"],
  ["Syracuse University","NY","D1","Both","Track & Field","https://cuse.com/form/129"],
  ["Texas A&M University","TX","D1","Both","Track & Field","https://questionnaires.armssoftware.com/621894d23cdb"],
  ["The College of New Jersey","NJ","D3","Both","Track & Field","https://forms.arirecruiting.com/tcnj_xctf/recruits"],
  ["Towson University","MD","D1","Women","Track & Field","https://questionnaires.armssoftware.com/35f184ddb74f"],
  ["Troy University","AL","D1","Both","Track & Field","https://troytrojans.com/sb_output.aspx?form=3"],
  ["Tulane University","LA","D1","Both","Track & Field","https://questionnaires.armssoftware.com/7ce3d53ce7ba"],
  ["United States Air Force Academy","CO","D1","Both","Track & Field","https://questionnaires.armssoftware.com/e2d3c3e4022c"],
  ["University of Akron","OH","D1","Men","Track & Field","https://questionnaires.armssoftware.com/8805a5172d02"],
  ["University of Akron","OH","D1","Women","Track & Field","https://questionnaires.armssoftware.com/9d889bb07c85"],
  ["University of Alabama","AL","D1","Men","Track & Field","https://questionnaires.armssoftware.com/8192839bdf27"],
  ["University of Alaska Anchorage","AK","D2","Both","Track & Field","https://goseawolves.com/sb_output.aspx?form=9"],
  ["University of Alaska Fairbanks","AK","D2","Both","Track & Field","https://alaskananooks.com/sb_output.aspx?form=35"],
  ["University of Arkansas at Pine Bluff","AR","D1","Both","Track & Field","https://uapblionsroar.com/sb_output.aspx?form=6"],
  ["University of California, Davis","CA","D1","Both","Track & Field","https://questionnaires.armssoftware.com/1b3b48051717"],
  ["University of California, Los Angeles","CA","D1","Both","Track & Field","https://questionnaires.armssoftware.com/10dfbc77815b"],
  ["University of Central Arkansas","AR","D1","Men","Track & Field","https://ucasports.com/sb_output.aspx?form=3"],
  ["University of Central Arkansas","AR","D1","Women","Track & Field","https://ucasports.com/sb_output.aspx?form=3"],
  ["University of Central Arkansas","AR","D1","Both","Track & Field","https://questionnaires.armssoftware.com/945dc2639b44"],
  ["University of Central Florida","FL","D1","Both","Track & Field","https://questionnaires.armssoftware.com/97004c5e17c2"],
  ["University of Central Florida","FL","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=382&sportid=54"],
  ["University of Charleston","WV","D2","Men","Track & Field","https://ucgoldeneagles.com/sb_output.aspx?form=3"],
  ["University of Charleston","WV","D2","Women","Track & Field","https://ucgoldeneagles.com/sb_output.aspx?form=3"],
  ["University of Colorado","CO","D1","Men","Track & Field","https://college.jumpforward.com/questionnaire.aspx?iid=1684&sportid=56"],
  ["University of Colorado","CO","D1","Women","Track & Field","https://college.jumpforward.com/questionnaire.aspx?iid=1684&sportid=58"],
  ["University of Delaware","DE","D1","Women","Track & Field","https://questionnaires.armssoftware.com/66172e4afb25"],
  ["University of Florida","FL","D1","Men","Track & Field","https://questionnaires.armssoftware.com/39dfd9fd53ac"],
  ["University of Florida","FL","D1","Women","Track & Field","https://questionnaires.armssoftware.com/303fc1f4c17b"],
  ["University of Georgia","GA","D1","Both","Track & Field","https://questionnaires.armssoftware.com/efb958a7e4ce"],
  ["University of Hawai'i at Mānoa","HI","D1","Women","Track & Field","https://questionnaires.armssoftware.com/0cf03dc86e50"],
  ["University of Houston","TX","D1","Both","Track & Field","https://secure.assistantcoach.net/colleges/questionnaire.asp?QID=137&oid=49&sid=4700"],
  ["University of Houston","TX","D1","Men","Football","https://questionnaires.armssoftware.com/9ff8090d45d9"],
  ["University of Illinois","IL","D1","Both","Track & Field","https://questionnaires.armssoftware.com/ee94b0b650db"],
  ["University of Iowa","IA","D1","Both","Track & Field","https://questionnaires.armssoftware.com/d49080741b3e"],
  ["University of Kansas","KS","D1","Both","Track & Field","https://kuathletics.wufoo.com/forms/kansas-track-questionnaire/"],
  ["University of Kansas","KS","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=332&sportid=18"],
  ["University of Louisiana Monroe","LA","D1","Both","Track & Field","https://questionnaires.armssoftware.com/3a636d7a7c16"],
  ["University of Lynchburg","VA","D3","Both","Track & Field","https://forms.arirecruiting.com/lynchburg_xctf.m.w/2024_25"],
  ["University of Maine","ME","D1","Both","Track & Field","https://questionnaires.armssoftware.com/04e08503c551"],
  ["University of Maryland Baltimore County","MD","D1","Men","Track & Field","https://umbcretrievers.com/sb_output.aspx?form=3"],
  ["University of Maryland Baltimore County","MD","D1","Women","Track & Field","https://umbcretrievers.com/sb_output.aspx?form=3"],
  ["University of Maryland, College Park","MD","D1","Men","Track & Field","https://questionnaires.armssoftware.com/0f23c8c67469"],
  ["University of Maryland, College Park","MD","D1","Women","Track & Field","https://questionnaires.armssoftware.com/36d3c6fe1c9a"],
  ["University of Massachusetts Amherst","MA","D1","Women","Track & Field","https://questionnaires.armssoftware.com/9512b1740211"],
  ["University of Massachusetts Amherst","MA","D1","Men","Football","https://questionnaires.armssoftware.com/f2df0deb984d"],
  ["University of Miami","FL","D1","Men","Track & Field","https://questionnaires.armssoftware.com/474c1e06dfb3"],
  ["University of Miami","FL","D1","Women","Track & Field","https://questionnaires.armssoftware.com/c3d6606a2b1b"],
  ["University of Michigan","MI","D1","Both","Track & Field","https://questionnaires.armssoftware.com/ddd3c1e8109a"],
  ["University of Minnesota","MN","D1","Both","Track & Field","https://questionnaires.armssoftware.com/82ec9d2859b2"],
  ["University of Mississippi","MS","D1","Both","Track & Field","https://questionnaires.armssoftware.com/a0a22806e53a"],
  ["University of Mississippi","MS","D1","Men","Football","https://questionnaire.acsathletics.com/Questionnaire/Questionnaire.aspx?q=2625&s=3960&o=133"],
  ["University of Missouri","MO","D1","Both","Track & Field","https://questionnaires.armssoftware.com/5df5af304de1"],
  ["University of Missouri","MO","D1","Men","Track & Field","https://college.jumpforward.com/questionnaire.aspx?iid=341&sportid=56"],
  ["University of Missouri","MO","D1","Women","Track & Field","https://college.jumpforward.com/questionnaire.aspx?iid=341&sportid=58"],
  ["University of Montana","MT","D1","Women","Track & Field","https://questionnaires.armssoftware.com/cdf78c1ea015"],
  ["University of Montana Western","MT","NAIA","Both","Track & Field","https://umwbulldogs.com/sb_output.aspx?form=3"],
  ["University of Nebraska","NE","D1","Both","Track & Field","https://questionnaires.armssoftware.com/169514552f06"],
  ["University of Nevada, Las Vegas","NV","D1","Women","Track & Field","https://questionnaires.armssoftware.com/ed7cd3d17320"],
  ["University of New Hampshire","NH","D1","Men","Track & Field","https://questionnaires.armssoftware.com/67a950c3bcb6"],
  ["University of New Hampshire","NH","D1","Women","Track & Field","https://questionnaires.armssoftware.com/eb017cd55142"],
  ["University of New Mexico","NM","D1","Both","Track & Field","https://questionnaires.armssoftware.com/7ac9224d71ba"],
  ["University of North Carolina at Chapel Hill","NC","D1","Both","Track & Field","https://questionnaires.armssoftware.com/7c623b73606a"],
  ["University of North Dakota","ND","D1","Both","Track & Field","https://questionnaires.armssoftware.com/c5ee17d79c8c"],
  ["University of Northern Iowa","IA","D1","Both","Track & Field","https://college.jumpforward.com/questionnaire.aspx?iid=537&sportid=56"],
  ["University of Oklahoma","OK","D1","Both","Track & Field","https://questionnaires.armssoftware.com/5d5fb3ed47b1"],
  ["University of Oregon","OR","D1","Women","Track & Field","https://goducks.com/form/17"],
  ["University of Oregon","OR","D1","Men","Track & Field","https://goducks.com/form/12"],
  ["University of Pennsylvania","PA","D1","Women","Track & Field","https://questionnaires.armssoftware.com/7bc46175accb?path=wtrack"],
  ["University of Portland","OR","D1","Both","Track & Field","https://portlandpilots.com/sb_output.aspx?form=35"],
  ["University of Rhode Island","RI","D1","Men","Track & Field","https://questionnaires.armssoftware.com/3676576a64e5"],
  ["University of Rhode Island","RI","D1","Women","Track & Field","https://questionnaires.armssoftware.com/33b8965aa1e3"],
  ["University of Rochester","NY","D3","Men","Track & Field","https://questionnaires.armssoftware.com/fc084d2024b2"],
  ["University of Rochester","NY","D3","Women","Track & Field","https://questionnaires.armssoftware.com/ff67c7fa58aa"],
  ["University of San Francisco","CA","D1","Men","Track & Field","https://questionnaires.armssoftware.com/df268ea62be7"],
  ["University of San Francisco","CA","D1","Women","Track & Field","https://questionnaires.armssoftware.com/b013db5c011b"],
  ["University of South Carolina","SC","D1","Both","Track & Field","https://questionnaires.armssoftware.com/84bc1d9bbb6d"],
  ["University of South Carolina Upstate","SC","D1","Men","Track & Field","https://questionnaires.armssoftware.com/a912296d59c9"],
  ["University of South Carolina Upstate","SC","D1","Women","Track & Field","https://questionnaires.armssoftware.com/0986dbe2cb3c"],
  ["University of Southern California","CA","D1","Men","Track & Field","https://questionnaires.armssoftware.com/9ca188361802"],
  ["University of Southern California","CA","D1","Women","Track & Field","https://questionnaires.armssoftware.com/150ba54d0f20"],
  ["University of Southern Maine","ME","D3","Men","Track & Field","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=3849&ptype=recruit"],
  ["University of Southern Maine","ME","D3","Women","Track & Field","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=1516&ptype=recruit"],
  ["University of Southern Mississippi","MS","D1","Both","Track & Field","https://questionnaires.armssoftware.com/6e82e787f6fe"],
  ["University of Tennessee","TN","D1","Men","Track & Field","https://questionnaires.armssoftware.com/10ac6d718dca"],
  ["University of Tennessee","TN","D1","Women","Track & Field","https://questionnaires.armssoftware.com/34f825715f45"],
  ["University of Tennessee at Chattanooga","TN","D1","Women","Track & Field","https://questionnaires.armssoftware.com/39047f1620c3"],
  ["University of Texas at Austin","TX","D1","Both","Track & Field","https://questionnaires.armssoftware.com/f36d3fe17d38"],
  ["University of Texas at Dallas","TX","D3","Men","Track & Field","https://questionnaires.armssoftware.com/fcacb5a7b591"],
  ["University of Texas at Dallas","TX","D3","Women","Track & Field","https://questionnaires.armssoftware.com/a67c237a0570"],
  ["University of Texas at El Paso","TX","D1","Men","Track & Field","https://college.jumpforward.com/questionnaire.aspx?iid=396&sportid=56"],
  ["University of Texas at El Paso","TX","D1","Women","Track & Field","https://college.jumpforward.com/questionnaire.aspx?iid=396&sportid=58"],
  ["University of Utah","UT","D1","Women","Track & Field","https://questionnaires.armssoftware.com/56a6b87d340b"],
  ["University of Vermont","VT","D1","Women","Track & Field","https://questionnaires.armssoftware.com/d0227476be07"],
  ["University of Washington","WA","D1","Both","Track & Field","https://questionnaires.armssoftware.com/d2b30412ba60"],
  ["University of Washington","WA","D1","Men","Football","https://washington.collegewarroom.com/Questionnaire/Form/1"],
  ["University of Wisconsin","WI","D1","Both","Track & Field","https://questionnaires.armssoftware.com/ff7e7f3c2d84"],
  ["University of Wyoming","WY","D1","Women","Track & Field","https://questionnaires.armssoftware.com/b86b97822b05"],
  ["Virginia Tech","VA","D1","Both","Track & Field","https://questionnaires.armssoftware.com/74c75b5593fc"],
  ["Wake Forest University","NC","D1","Men","Track & Field","https://questionnaires.armssoftware.com/a8276f0d9d9c"],
  ["Wake Forest University","NC","D1","Women","Track & Field","https://questionnaires.armssoftware.com/c506c6d6f1e2"],
  ["Weber State University","UT","D1","Women","Track & Field","https://questionnaires.armssoftware.com/01cd59371ca1"],
  ["Wesleyan University","CT","D3","Both","Track & Field","https://questionnaires.armssoftware.com/4921e8a9b2f3"],
  ["West Liberty University","WV","D2","Men","Track & Field","https://hilltoppersports.com/sb_output.aspx?form=3"],
  ["West Liberty University","WV","D2","Women","Track & Field","https://hilltoppersports.com/sb_output.aspx?form=3"],
  ["West Virginia State University","WV","D2","Both","Track & Field","https://wvsuyellowjackets.com/sb_output.aspx?form=33"],
  ["West Virginia State University","WV","D2","Men","Football","https://docs.google.com/forms/d/e/1FAIpQLSfpDAKY8eerOUUS2so3BGjcOtevjnLq4eP0OjKletSvRZ9slA/viewform"],
  ["Western Oregon University","OR","D2","Both","Track & Field","https://wouwolves.com/sb_output.aspx?form=64"],
  ["Whitworth University","WA","D3","Women","Track & Field","https://questionnaires.armssoftware.com/8238c2e0227e?path=track"],
  ["Whitworth University","WA","D3","Men","Track & Field","https://questionnaires.armssoftware.com/b4d5a2a28cac"],
  ["Xavier University","OH","D1","Both","Track & Field","https://questionnaires.armssoftware.com/5f6b53be3278"],
  ["Academy of Art University","CA","D2","Women","Volleyball","https://college.jumpforward.com/questionnaire.aspx?iid=1748&sportid=13"],
  ["Alcorn State University","MS","D1","Women","Volleyball","https://alcornsports.com/sb_output.aspx?form=3"],
  ["Arizona State University","AZ","D1","Women","Volleyball","https://questionnaires.armssoftware.com/9f8ef8296f71"],
  ["Arkansas Tech University","AR","D2","Women","Volleyball","https://arkansastechsports.com/sb_output.aspx?form=3"],
  ["Ashland University","OH","D2","Women","Volleyball","https://questionnaires.armssoftware.com/602172d61756"],
  ["Auburn University","AL","D1","Women","Volleyball","https://questionnaires.armssoftware.com/6c8a7e7b1c0d"],
  ["Ball State University","IN","D1","Women","Volleyball","https://questionnaires.armssoftware.com/5e0f87f577c5"],
  ["Baylor University","TX","D1","Women","Volleyball","https://questionnaires.armssoftware.com/3605f78e3995"],
  ["Bentley University","MA","D2","Women","Volleyball","https://questionnaires.armssoftware.com/ca599aa7e093"],
  ["Berry College","GA","D3","Women","Volleyball","https://questionnaires.armssoftware.com/91fcba33a90f"],
  ["Berry College","GA","D3","Men","Football","https://questionnaires.armssoftware.com/565d72c1b63e"],
  ["Bethel University","MN","D3","Women","Volleyball","https://athletics.bethel.edu/sports/2023/9/14/recruits.aspx?path=wvball"],
  ["Boston College","MA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/16442c2389b9"],
  ["Bowling Green State University","OH","D1","Women","Volleyball","https://questionnaires.armssoftware.com/6cf8cf84fec3"],
  ["Brown University","RI","D1","Women","Volleyball","https://questionnaires.armssoftware.com/781cea1b08ef"],
  ["Bryant University","RI","D1","Women","Volleyball","https://questionnaires.armssoftware.com/52daeedcf556"],
  ["Bryant University","RI","D1","Men","Football","https://questionnaires.armssoftware.com/b2a334c37cf8"],
  ["Bushnell University","OR","NAIA","Women","Volleyball","https://bushnellbeacons.com/sb_output.aspx?form=1"],
  ["California Polytechnic State University","CA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/0023b4455c5d"],
  ["California State University, Northridge","CA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/271e702adf0b"],
  ["Carnegie Mellon University","PA","D3","Women","Volleyball","https://questionnaires.armssoftware.com/239a59024c4e"],
  ["Central Michigan University","MI","D1","Women","Volleyball","https://questionnaires.armssoftware.com/47ff4881b2f2"],
  ["Central Washington University","WA","D2","Women","Volleyball","https://wildcatsports.com/sb_output.aspx?form=3"],
  ["Clark College","WA","JUCO","Women","Volleyball","https://clarkpenguins.com/sb_output.aspx?form=3"],
  ["Coastal Bend College","TX","JUCO","Women","Volleyball","https://www.cbcathletics.com/sports/wvball/recruit"],
  ["Colorado College","CO","D3","Women","Volleyball","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjExNg==-F4N8n9iOxv0=&ptype=recruit"],
  ["Colorado Mesa University","CO","D2","Women","Volleyball","https://questionnaires.armssoftware.com/5699288f8ae1"],
  ["Colorado School of Mines","CO","D2","Women","Volleyball","https://questionnaires.armssoftware.com/4ab1d5ffba29"],
  ["Colorado State University","CO","D1","Women","Volleyball","https://college.jumpforward.com/questionnaire.aspx?iid=1606&sportid=13"],
  ["Columbia Basin College","WA","JUCO","Women","Volleyball","https://cbchawks.com/sb_output.aspx?form=1022"],
  ["Columbia University","NY","D1","Women","Volleyball","https://questionnaires.armssoftware.com/01d345c1bd98"],
  ["Concordia University Wisconsin","WI","D3","Women","Volleyball","https://cuwfalcons.com/sports/2025/7/3/womens-volleyball-recruit-me.aspx"],
  ["Coppin State University","MD","D1","Women","Volleyball","https://coppinstatesports.com/sb_output.aspx?form=3"],
  ["Corban University","OR","NAIA","Women","Volleyball","https://corbanwarriors.com/sb_output.aspx?form=3&tab=prospectivestudent-athletequestionnaire"],
  ["Dartmouth College","NH","D1","Women","Volleyball","https://questionnaires.armssoftware.com/409a499ae714"],
  ["Davidson College","NC","D1","Women","Volleyball","https://questionnaires.armssoftware.com/3a0213fe90c6"],
  ["Delaware State University","DE","D1","Women","Volleyball","https://questionnaires.armssoftware.com/f8b21dddf370?path=vb"],
  ["Dickinson State University","ND","NAIA","Women","Volleyball","https://dsubluehawks.com/sb_output.aspx?form=3"],
  ["Duke University","NC","D1","Women","Volleyball","https://questionnaires.armssoftware.com/cce9abe5e236"],
  ["Duke University","NC","D1","Men","Football","https://duke.collegewarroom.com/Questionnaire/Form/1"],
  ["East Carolina University","NC","D1","Women","Volleyball","https://questionnaires.armssoftware.com/b59f77c19e9d"],
  ["East Texas A&M University","TX","D1","Women","Volleyball","https://questionnaires.armssoftware.com/c11a04e9e8ed"],
  ["Eastern Michigan University","MI","D1","Women","Volleyball","https://questionnaires.armssoftware.com/4acc7ac87853"],
  ["Edmonds College","WA","JUCO","Women","Volleyball","https://www.edmonds.edu/campus-life/triton-athletics/prosp-athlete-form.html"],
  ["Emory University","GA","D3","Women","Volleyball","https://questionnaires.armssoftware.com/100bd0cebf1a"],
  ["Everett Community College","WA","JUCO","Women","Volleyball","https://athletics.everettcc.edu/Recruits/Recruiting_Form_-_Volleyball"],
  ["Fairleigh Dickinson University","NJ","D1","Men","Volleyball","https://college.jumpforward.com/questionnaire.aspx?iid=475&sportid=24"],
  ["Fairmont State University","WV","D2","Women","Volleyball","https://fightingfalcons.com/sb_output.aspx?form=18"],
  ["Florida State University","FL","D1","Women","Volleyball","https://questionnaires.armssoftware.com/7bc7febf0520"],
  ["Franklin & Marshall College","PA","D3","Women","Volleyball","https://questionnaires.armssoftware.com/428700a0fec1"],
  ["Fresno State University","CA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/5dfab59b994b"],
  ["Gardner-Webb University","NC","D1","Women","Volleyball","https://questionnaires.armssoftware.com/34ffa73487c5"],
  ["George Fox University","OR","D3","Women","Volleyball","https://athletics.georgefox.edu/sb_output.aspx?form=3"],
  ["George Washington University","DC","D1","Women","Volleyball","https://questionnaires.armssoftware.com/575b69ed31fd"],
  ["Georgetown University","DC","D1","Women","Volleyball","https://questionnaires.armssoftware.com/fbaaf822d556"],
  ["Georgia Southern University","GA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/c336723e7da2"],
  ["Gonzaga University","WA","D1","Women","Volleyball","https://gozags.com/sb_output.aspx?form=3"],
  ["Grambling State University","LA","D1","Women","Volleyball","https://gsutigers.com/sb_output.aspx?form=3"],
  ["Grand Canyon University","AZ","D1","Women","Volleyball","https://gculopes.com/form/94"],
  ["Hawai'i Pacific University","HI","D2","Women","Volleyball","https://questionnaires.armssoftware.com/24da4a8a1956"],
  ["Highline College","WA","JUCO","Women","Volleyball","https://highlineathletics.com/sb_output.aspx?form=3"],
  ["Indiana University Bloomington","IN","D1","Women","Volleyball","https://questionnaires.armssoftware.com/77bc0adb3ddd"],
  ["Iona University","NY","D1","Women","Volleyball","https://questionnaires.armssoftware.com/602a8be57c74"],
  ["Ithaca College","NY","D3","Women","Volleyball","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjIxMTQ=-0/14b2gKjM4=&ptype=recruit"],
  ["Ithaca College","NY","D3","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjIwOTM=-SU+/fD3O9R8=&ptype=recruit"],
  ["Jacksonville State University","AL","D1","Women","Volleyball","https://questionnaires.armssoftware.com/8d79438d5cd8"],
  ["Kent State University","OH","D1","Women","Volleyball","https://college.jumpforward.com/questionnaire.aspx?iid=339&sportid=13"],
  ["Kent State University","OH","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=339&sportid=18"],
  ["Kutztown University","PA","D2","Women","Volleyball","https://questionnaires.armssoftware.com/0abb24e64a0a"],
  ["Lewis & Clark College","OR","D3","Women","Volleyball","https://apply.lclark.edu/register/recruit"],
  ["Long Beach State University","CA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/afaa9365a2a8"],
  ["Long Island University","NY","D1","Men","Volleyball","https://questionnaires.armssoftware.com/5ec729e94de9"],
  ["Long Island University","NY","D1","Men","Football","https://questionnaires.armssoftware.com/c27887340f20"],
  ["Louisiana Tech University","LA","D1","Women","Volleyball","https://latechsports.com/sb_output.aspx?form=54"],
  ["Lower Columbia College","WA","JUCO","Women","Volleyball","https://lccreddevils.com/sb_output.aspx?form=3"],
  ["Lyon College","AR","NAIA","Women","Volleyball","https://lyonscots.com/sb_output.aspx?form=3"],
  ["Macalester College","MN","D3","Women","Volleyball","https://forms.arirecruiting.com/forms/macalestercollege_w.volleyball/form"],
  ["Macalester College","MN","D3","Men","Football","https://forms.arirecruiting.com/macalestercollege_m.football/football"],
  ["Manhattan University","NY","D1","Men","Volleyball","https://questionnaires.armssoftware.com/b8fc854b5f02"],
  ["Manhattan University","NY","D1","Women","Volleyball","https://questionnaires.armssoftware.com/0980d5eab966"],
  ["Marquette University","WI","D1","Women","Volleyball","https://gomarquette.com/form/6"],
  ["McDaniel College","MD","D3","Women","Volleyball","https://mcdanielathletics.com/sb_output.aspx?form=3"],
  ["McNeese State University","LA","D1","Women","Volleyball","https://mcneesesports.com/sb_output.aspx?form=3&tab=prospectiveathleteform"],
  ["Mercer University","GA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/058cd0cfb4c5"],
  ["Mercyhurst University","PA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/bb378294c88f"],
  ["Merrimack College","MA","D1","Men","Volleyball","https://questionnaires.armssoftware.com/29cf147abf5f"],
  ["Merrimack College","MA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/1b0423f129c5"],
  ["Miami University","OH","D1","Women","Volleyball","https://questionnaires.armssoftware.com/3cf5d1feb827"],
  ["Michigan State University","MI","D1","Women","Volleyball","https://questionnaires.armssoftware.com/66c785ec802a"],
  ["Millersville University","PA","D2","Women","Volleyball","https://questionnaires.armssoftware.com/d8cbf6cbfbe4"],
  ["Mississippi State University","MS","D1","Women","Volleyball","https://hailstate.com/form/18"],
  ["Mississippi State University","MS","D1","Men","Football","https://tickets.formstack.com/forms/mississippi_state_football_questionnaire"],
  ["Mississippi Valley State University","MS","D1","Women","Volleyball","https://mvsusports.com/sb_output.aspx?form=3"],
  ["Missouri State University","MO","D1","Women","Volleyball","https://questionnaires.armssoftware.com/a0a9d431d103"],
  ["Montana State University","MT","D1","Women","Volleyball","https://questionnaires.armssoftware.com/a933c13f64c5"],
  ["Montana Technological University","MT","NAIA","Women","Volleyball","https://godiggers.com/sb_output.aspx?form=3"],
  ["Monterey Peninsula College","CA","JUCO","Women","Volleyball","https://docs.google.com/forms/d/e/1FAIpQLSch_6PVe2U697-zTJpqe9EuKPUL3t4TRtTMQnSyJ61pJk9AfQ/viewform"],
  ["Morgan State University","MD","D1","Women","Volleyball","https://questionnaires.armssoftware.com/6adad92fdb0a"],
  ["Navarro College","TX","JUCO","Women","Volleyball","https://navarrobulldogs.com/sb_output.aspx?form=3"],
  ["New Jersey Institute of Technology","NJ","D1","Women","Volleyball","https://questionnaires.armssoftware.com/7f9bbf8367f1"],
  ["Norfolk State University","VA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/687aaa63b6a4"],
  ["North Dakota State University","ND","D1","Women","Volleyball","https://questionnaires.armssoftware.com/f3ae860c5e84"],
  ["Northern Arizona University","AZ","D1","Women","Volleyball","https://questionnaires.armssoftware.com/3226e13fe1e4"],
  ["Northern Illinois University","IL","D1","Women","Volleyball","https://questionnaires.armssoftware.com/14207409138f"],
  ["Northern Illinois University","IL","D1","Men","Football","https://questionnaires.armssoftware.com/b09a8d2fd723"],
  ["Northern State University","SD","D2","Women","Volleyball","https://nsuwolves.com/sb_output.aspx?form=3"],
  ["Northwest University","WA","NAIA","Women","Volleyball","https://nueagles.com/sb_output.aspx?form=3"],
  ["Norwich University","VT","D3","Women","Volleyball","https://norwichathletics.com/sb_output.aspx?form=3"],
  ["Occidental College","CA","D3","Women","Volleyball","https://questionnaires.armssoftware.com/e8020874fb1d"],
  ["Ohio State University","OH","D1","Women","Volleyball","https://ohiostatebuckeyes.com/form/37"],
  ["Ohio University","OH","D1","Women","Volleyball","https://college.jumpforward.com/questionnaire.aspx?iid=401&sportid=13"],
  ["Oklahoma Baptist University","OK","D2","Women","Volleyball","https://questionnaires.armssoftware.com/73da7a2406db"],
  ["Oklahoma Baptist University","OK","D2","Men","Football","https://questionnaires.armssoftware.com/9abd093a59d1"],
  ["Olympic College","WA","JUCO","Women","Volleyball","https://olympicrangers.com/landing/recruit_form"],
  ["Oregon Institute of Technology","OR","NAIA","Women","Volleyball","https://oregontechowls.com/sb_output.aspx?form=3"],
  ["Oregon State University","OR","D1","Women","Volleyball","https://osubeavers.com/form/3"],
  ["Ouachita Baptist University","AR","D2","Women","Volleyball","https://obutigers.com/sb_output.aspx?form=3"],
  ["Pacific Lutheran University","WA","D3","Women","Volleyball","https://questionnaires.armssoftware.com/82c1671b519d"],
  ["Pennsylvania State University","PA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/17a7533d4fce"],
  ["Pennsylvania State University","PA","D1","Women","Basketball","https://questionnaires.armssoftware.com/9bc837da3293"],
  ["Pennsylvania State University","PA","D1","Men","Tennis","https://questionnaires.armssoftware.com/f790f05f0375"],
  ["Pennsylvania State University","PA","D1","Women","Tennis","https://questionnaires.armssoftware.com/3a495085ac1b"],
  ["Pennsylvania State University","PA","D1","Men","Volleyball","https://questionnaires.armssoftware.com/8cac4166a2ae"],
  ["Pennsylvania State University","PA","D1","Men","Track & Field","https://questionnaires.armssoftware.com/01402500f859"],
  ["Pennsylvania State University","PA","D1","Women","Track & Field","https://questionnaires.armssoftware.com/01402500f859"],
  ["Pepperdine University","CA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/eeb4e9e113fa"],
  ["Pierce College","WA","JUCO","Women","Volleyball","https://pierceraiders.com/general/2026Prospective_Athlete_Form"],
  ["Portland State University","OR","D1","Women","Volleyball","https://goviks.com/sb_output.aspx?form=3"],
  ["Providence College","RI","D1","Women","Volleyball","https://questionnaires.armssoftware.com/b86879bd2c84"],
  ["Quinnipiac University","CT","D1","Women","Volleyball","https://questionnaires.armssoftware.com/d66b5b99f85e"],
  ["Rice University","TX","D1","Women","Volleyball","https://questionnaires.armssoftware.com/97bd3cfcd62e"],
  ["Rocky Mountain College","MT","NAIA","Women","Volleyball","https://forms.gle/juWHUSS1ZxoGD2ev5"],
  ["Rowan University","NJ","D3","Women","Volleyball","https://questionnaires.armssoftware.com/7b8664e0e46d"],
  ["Rutgers University","NJ","D1","Women","Volleyball","https://questionnaires.armssoftware.com/90ad6e7d48bf"],
  ["Rutgers University","NJ","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=426&sportid=18"],
  ["Sacred Heart University","CT","D1","Men","Volleyball","https://questionnaires.armssoftware.com/ba8941935a69"],
  ["Sacred Heart University","CT","D1","Women","Volleyball","https://questionnaires.armssoftware.com/77579b282ecb"],
  ["Saint Anselm College","NH","D2","Women","Volleyball","https://questionnaires.armssoftware.com/0ff8293d2801"],
  ["Saint Francis University","PA","D1","Women","Volleyball","https://college.jumpforward.com/questionnaire.aspx?iid=363&sportid=13"],
  ["Saint Francis University","PA","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=363&sportid=54"],
  ["Saint Martin's University","WA","D2","Women","Volleyball","https://admissions.stmartin.edu/register/athletic_inquiry"],
  ["Saint Mary's College of California","CA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/4095473ae0da"],
  ["Saint Peter's University","NJ","D1","Women","Volleyball","https://saintpeterspeacocks.com/sb_output.aspx?form=3"],
  ["Sam Houston State University","TX","D1","Women","Volleyball","https://questionnaires.armssoftware.com/2853f4aad64f"],
  ["Samford University","AL","D1","Women","Volleyball","https://samfordsports.com/sb_output.aspx?form=25"],
  ["San Jose State University","CA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/97b983c7f032"],
  ["Seattle Pacific University","WA","D2","Women","Volleyball","https://app.winwontech.com/questionnaire/seattlepacific/volleyball-w/6uUDsAJfKgKEZSn4Nikk"],
  ["Seton Hall University","NJ","D1","Women","Volleyball","https://questionnaires.armssoftware.com/5d826127178c"],
  ["Sewanee: The University of the South","TN","D3","Women","Volleyball","https://questionnaires.armssoftware.com/b7a0a4f54402"],
  ["South Dakota State University","SD","D1","Women","Volleyball","https://questionnaires.armssoftware.com/308d0714fa28"],
  ["South Dakota State University","SD","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=483&sportid=54"],
  ["South Puget Sound Community College","WA","JUCO","Women","Volleyball","https://spsccathletics.com/recruiting/Prospective_Athlete"],
  ["Southern Illinois University","IL","D1","Women","Volleyball","https://questionnaires.armssoftware.com/93ee29b219d3"],
  ["Southern New Hampshire University","NH","D2","Women","Volleyball","https://questionnaires.armssoftware.com/5f30fcfb8f82"],
  ["Southern University","LA","D1","Women","Volleyball","https://gojagsports.com/sb_output.aspx?form=3"],
  ["Southwestern Oregon Community College","OR","JUCO","Women","Volleyball","https://swoccathletics.com/sb_output.aspx?form=31"],
  ["Spring Hill College","AL","D2","Women","Volleyball","https://college.jumpforward.com/questionnaire.aspx?iid=519&sportid=13"],
  ["St. John's University","NY","D1","Women","Volleyball","https://redstormsports.com/documents/2018/6/22/volleyball_prospective_student_athlete_questionnaire.pdf"],
  ["Stanford University","CA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/11bb656dfe5e"],
  ["Stanford University","CA","D1","Men","Football","https://questionnaires.armssoftware.com/a1565868bdbf"],
  ["Stephen F. Austin State University","TX","D1","Women","Volleyball","https://questionnaires.armssoftware.com/8c5ec4fb1b6a"],
  ["Syracuse University","NY","D1","Women","Volleyball","https://questionnaires.armssoftware.com/c74abc99bbfd"],
  ["Tacoma Community College","WA","JUCO","Women","Volleyball","https://tacomatitans.com/information/recruiting-form"],
  ["Temple University","PA","D1","Women","Volleyball","https://college.jumpforward.com/questionnaire.aspx?iid=1723&sportid=13"],
  ["Texas Tech University","TX","D1","Women","Volleyball","https://questionnaires.armssoftware.com/37c17ff2d4c4"],
  ["Texas Woman's University","TX","D2","Women","Volleyball","https://questionnaires.armssoftware.com/49effe170371"],
  ["Troy University","AL","D1","Women","Volleyball","https://troytrojans.com/sb_output.aspx?form=3"],
  ["United States Air Force Academy","CO","D1","Women","Volleyball","https://questionnaires.armssoftware.com/e4e706dc641e"],
  ["United States Military Academy","NY","D1","Women","Volleyball","https://questionnaires.armssoftware.com/d92bdafc0a65"],
  ["United States Naval Academy","MD","D1","Women","Volleyball","https://questionnaires.armssoftware.com/bbcbc279204a"],
  ["University at Buffalo","NY","D1","Women","Volleyball","https://questionnaires.armssoftware.com/f861e985364d"],
  ["University of Akron","OH","D1","Women","Volleyball","https://questionnaires.armssoftware.com/1949ce46c044"],
  ["University of Alabama","AL","D1","Women","Volleyball","https://questionnaires.armssoftware.com/e7339f20092f"],
  ["University of Alaska Anchorage","AK","D2","Women","Volleyball","https://questionnaires.armssoftware.com/bbdc7f6b0534"],
  ["University of Alaska Fairbanks","AK","D2","Women","Volleyball","https://alaskananooks.com/sb_output.aspx?form=33"],
  ["University of California, Davis","CA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/c9f1bcdd603c"],
  ["University of California, Irvine","CA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/8d901196a4a0"],
  ["University of California, Riverside","CA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/824745a488a5"],
  ["University of Central Arkansas","AR","D1","Women","Volleyball","https://ucasports.com/sb_output.aspx?form=3"],
  ["University of Charleston","WV","D2","Men","Volleyball","https://ucgoldeneagles.com/sb_output.aspx?form=3"],
  ["University of Charleston","WV","D2","Women","Volleyball","https://ucgoldeneagles.com/sb_output.aspx?form=3"],
  ["University of Connecticut","CT","D1","Women","Volleyball","https://questionnaires.armssoftware.com/4495d447fffd"],
  ["University of Georgia","GA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/640e100cba06"],
  ["University of Idaho","ID","D1","Women","Volleyball","https://college.jumpforward.com/questionnaire.aspx?iid=441&sportid=13"],
  ["University of Illinois","IL","D1","Women","Volleyball","https://college.jumpforward.com/questionnaire.aspx?iid=403&sportid=13"],
  ["University of Iowa","IA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/fc28693fb7b3"],
  ["University of Iowa","IA","D1","Men","Football","https://questionnaire.acsathletics.com/Questionnaire/Questionnaire.aspx?q=1828&s=9365&o=93"],
  ["University of Louisiana at Lafayette","LA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/dc1f22966316"],
  ["University of Lynchburg","VA","D3","Women","Volleyball","https://forms.arirecruiting.com/lynchburg_w.volleyball/2024_25"],
  ["University of Maine at Augusta","ME","USCAA","Women","Volleyball","https://www.umamoose.com/information/Recruiting_questionaire/women-s_volleyball_questionnaire"],
  ["University of Maryland Baltimore County","MD","D1","Women","Volleyball","https://umbcretrievers.com/sb_output.aspx?form=3"],
  ["University of Maryland, College Park","MD","D1","Women","Volleyball","https://questionnaires.armssoftware.com/446e562694ee"],
  ["University of Memphis","TN","D1","Women","Volleyball","https://docs.google.com/forms/d/e/1FAIpQLSeH1lRTg84DdNk_jbxM_i76ddGOKW3CaGenC5qAKOagBzZS6w/viewform"],
  ["University of Memphis","TN","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=569&sportid=54"],
  ["University of Minnesota","MN","D1","Women","Volleyball","https://questionnaires.armssoftware.com/c41edd44b1dd"],
  ["University of Missouri","MO","D1","Women","Volleyball","https://questionnaires.armssoftware.com/bb4ee00b7e2c"],
  ["University of Montana Western","MT","NAIA","Women","Volleyball","https://umwbulldogs.com/sb_output.aspx?form=3"],
  ["University of Mount Olive","NC","D2","Women","Volleyball","https://questionnaires.armssoftware.com/fa032910bbf3"],
  ["University of Nebraska Omaha","NE","D1","Women","Volleyball","https://questionnaires.armssoftware.com/b37e0eab1ed3"],
  ["University of Nevada, Las Vegas","NV","D1","Women","Volleyball","https://questionnaires.armssoftware.com/6e2bcdc9412d"],
  ["University of New Hampshire","NH","D1","Women","Volleyball","https://questionnaires.armssoftware.com/d204dd0f198e"],
  ["University of New Mexico","NM","D1","Women","Volleyball","https://questionnaires.armssoftware.com/fbeb2eb5d4dd"],
  ["University of North Alabama","AL","D1","Women","Volleyball","https://roarlions.com/sb_output.aspx?form=3"],
  ["University of North Carolina at Chapel Hill","NC","D1","Women","Volleyball","https://docs.google.com/forms/d/e/1FAIpQLSeIqJAKEgCdQEHIdHZGF1R3rw4ekHcipxbI4J2TvrtNa1IkJg/viewform"],
  ["University of North Carolina Greensboro","NC","D1","Women","Volleyball","https://questionnaires.armssoftware.com/620417e24325"],
  ["University of Northern Iowa","IA","D1","Women","Volleyball","https://college.jumpforward.com/questionnaire.aspx?iid=537&sportid=13"],
  ["University of Oregon","OR","D1","Women","Volleyball","https://goducks.com/form/3"],
  ["University of Rhode Island","RI","D1","Women","Volleyball","https://questionnaires.armssoftware.com/f258cf469b3f"],
  ["University of Rochester","NY","D3","Women","Volleyball","https://questionnaires.armssoftware.com/4fad39a53f0b"],
  ["University of South Carolina","SC","D1","Women","Volleyball","https://questionnaires.armssoftware.com/299212cabf5e"],
  ["University of South Carolina Upstate","SC","D1","Women","Volleyball","https://questionnaires.armssoftware.com/a56568244914"],
  ["University of South Florida","FL","D1","Women","Volleyball","https://questionnaires.armssoftware.com/7fbbec0c6bd5"],
  ["University of Southern California","CA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/3af8f01739bb"],
  ["University of Southern Maine","ME","D3","Women","Volleyball","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=3975&ptype=recruit"],
  ["University of Southern Mississippi","MS","D1","Women","Volleyball","https://questionnaires.armssoftware.com/2b3c0ca81352"],
  ["University of Tennessee at Chattanooga","TN","D1","Women","Volleyball","https://questionnaires.armssoftware.com/4b19be345d0a"],
  ["University of Texas at Dallas","TX","D3","Women","Volleyball","https://questionnaires.armssoftware.com/d49076faad79"],
  ["University of Texas at El Paso","TX","D1","Women","Volleyball","https://college.jumpforward.com/questionnaire.aspx?iid=396&sportid=13"],
  ["University of Texas at Tyler","TX","D2","Women","Volleyball","https://questionnaires.armssoftware.com/8e352fd84c8f"],
  ["University of Toledo","OH","D1","Women","Volleyball","https://questionnaires.armssoftware.com/6274400088e6"],
  ["University of Tulsa","OK","D1","Women","Volleyball","https://questionnaires.armssoftware.com/877d2cc48b82"],
  ["University of West Florida","FL","D2","Women","Volleyball","https://goargos.com/sb_output.aspx?form=3"],
  ["University of Wisconsin-Parkside","WI","D2","Women","Volleyball","https://questionnaires.armssoftware.com/ec427e1b4476"],
  ["University of Wisconsin-Whitewater","WI","D3","Women","Volleyball","https://college.jumpforward.com/questionnaire.aspx?iid=1616&sportid=13"],
  ["University of Wisconsin-Whitewater","WI","D3","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=1616&sportid=54"],
  ["Villanova University","PA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/5544c4adc938"],
  ["Villanova University","PA","D1","Men","Football","https://questionnaires.armssoftware.com/66dc8064db9f"],
  ["Virginia Tech","VA","D1","Women","Volleyball","https://questionnaires.armssoftware.com/3492b8cbe52b"],
  ["Walla Walla Community College","WA","JUCO","Women","Volleyball","https://slate.wwcc.edu/register/athletic-recruits"],
  ["Weber State University","UT","D1","Women","Volleyball","https://questionnaires.armssoftware.com/08415b94f751"],
  ["Wesleyan University","CT","D3","Women","Volleyball","https://questionnaires.armssoftware.com/d1674fd848da"],
  ["West Liberty University","WV","D2","Women","Volleyball","https://hilltoppersports.com/sb_output.aspx?form=3"],
  ["West Virginia University","WV","D1","Women","Volleyball","https://questionnaires.armssoftware.com/7d50073a7dd2"],
  ["Western Kentucky University","KY","D1","Women","Volleyball","https://college.jumpforward.com/questionnaire.aspx?iid=370&sportid=13"],
  ["Western Oregon University","OR","D2","Women","Volleyball","https://wouwolves.com/sb_output.aspx?form=50"],
  ["Whitman College","WA","D3","Women","Volleyball","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=NjExNg==-ucjGFEDdJhY=&ptype=recruit"],
  ["Whitworth University","WA","D3","Women","Volleyball","https://questionnaires.armssoftware.com/8b4d9268ec46"],
  ["Wichita State University","KS","D1","Women","Volleyball","https://questionnaires.armssoftware.com/533a969373d8"],
  ["Winston-Salem State University","NC","D2","Women","Volleyball","https://questionnaires.armssoftware.com/06abbcb776d3"],
  ["Winthrop University","SC","D1","Women","Volleyball","https://questionnaires.armssoftware.com/726229f2fd53"],
  ["Wright State University","OH","D1","Women","Volleyball","https://questionnaires.armssoftware.com/e5cbc52bb1fb"],
  ["Xavier University","OH","D1","Women","Volleyball","https://questionnaires.armssoftware.com/98b9b28abfd4"],
  ["Yakima Valley College","WA","JUCO","Women","Volleyball","https://goyaks.com/sb_output.aspx?form=3"],
  ["California State University, Sacramento","CA","D1","Men","Football","https://questionnaires.armssoftware.com/68860cd2b5d6"],
  ["San Diego State University","CA","D1","Men","Football","https://questionnaires.armssoftware.com/16c63dea081e"],
  ["University of California, Berkeley","CA","D1","Men","Football","https://cal.collegewarroom.com/Questionnaire/Form/Football"],
  ["Stetson University","FL","D1","Men","Football","https://questionnaires.armssoftware.com/ef9cda564a8b"],
  ["Eastern Illinois University","IL","D1","Men","Football","https://questionnaires.armssoftware.com/b793bb41ab3f"],
  ["Morehead State University","KY","D1","Men","Football","https://questionnaires.armssoftware.com/622b3bc684e7"],
  ["College of the Holy Cross","MA","D1","Men","Football","https://questionnaires.armssoftware.com/5028e3d4d7dc?path=fb"],
  ["Stonehill College","MA","D1","Men","Football","https://questionnaires.armssoftware.com/9aedf68ee0b2"],
  ["Western Michigan University","MI","D1","Men","Football","https://questionnaires.armssoftware.com/11c75ff2f307"],
  ["Appalachian State University","NC","D1","Men","Football","https://questionnaires.armssoftware.com/a6373a93722b"],
  ["Colgate University","NY","D1","Men","Football","https://questionnaires.armssoftware.com/71b59d70989d"],
  ["Cornell University","NY","D1","Men","Football","https://questionnaires.armssoftware.com/1a8aec04b91c?path=football"],
  ["Stony Brook University","NY","D1","Men","Football","https://questionnaires.armssoftware.com/c5f0b465d619"],
  ["University of Dayton","OH","D1","Men","Football","https://questionnaires.armssoftware.com/81f3191225eb"],
  ["Lafayette College","PA","D1","Men","Football","https://questionnaires.armssoftware.com/9414dc4e629a"],
  ["Robert Morris University","PA","D1","Men","Football","https://questionnaires.armssoftware.com/6d5d8efe7873"],
  ["Furman University","SC","D1","Men","Football","https://questionnaires.armssoftware.com/be5d157f9dfd"],
  ["Wofford College","SC","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=356&sportid=54"],
  ["Middle Tennessee State University","TN","D1","Men","Football","https://questionnaires.armssoftware.com/3cbdaac68e8e"],
  ["Lamar University","TX","D1","Men","Football","https://questionnaires.armssoftware.com/665cfb24fc92"],
  ["Tarleton State University","TX","D1","Men","Football","https://questionnaires.armssoftware.com/76605571e12e"],
  ["Utah State University","UT","D1","Men","Football","https://questionnaires.armssoftware.com/6c5f86740feb"],
  ["Virginia Military Institute","VA","D1","Men","Football","https://questionnaires.armssoftware.com/271a6340d276?path=football"],
  ["Eastern Washington University","WA","D1","Men","Football","https://questionnaires.armssoftware.com/db76d9b577f3"],
  ["Adams State University","CO","D2","Men","Football","https://questionnaires.armssoftware.com/0600ab064d24"],
  ["Western Colorado University","CO","D2","Men","Football","https://questionnaires.armssoftware.com/9cb22f20110b?path=football"],
  ["Post University","CT","D2","Men","Football","https://questionnaires.armssoftware.com/6ba93b70577e"],
  ["University of New Haven","CT","D2","Men","Football","https://questionnaires.armssoftware.com/b1e2db406055"],
  ["Shorter University","GA","D2","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=1734&sportid=18"],
  ["Upper Iowa University","IA","D2","Men","Football","https://docs.google.com/forms/d/e/1FAIpQLSfT0x1ZzMqMrqj4l6ZGClgDpyU1TL-jd1BDz0m8b9UoBh119w/viewform"],
  ["McKendree University","IL","D2","Men","Football","https://questionnaires.armssoftware.com/7e5d8b9084df"],
  ["University of Indianapolis","IN","D2","Men","Football","https://questionnaires.armssoftware.com/571c394ab65d?path=football"],
  ["Emporia State University","KS","D2","Men","Football","https://questionnaires.armssoftware.com/ef1d80bc2212"],
  ["Fort Hays State University","KS","D2","Men","Football","https://questionnaires.armssoftware.com/b935cea1ff7f"],
  ["Thomas More University","KY","D2","Men","Football","https://questionnaires.armssoftware.com/eeff89b47200"],
  ["American International College","MA","D2","Men","Football","https://questionnaires.armssoftware.com/a3e03c079bb4"],
  ["Davenport University","MI","D2","Men","Football","https://questionnaires.armssoftware.com/b8262114ecdf"],
  ["Saginaw Valley State University","MI","D2","Men","Football","https://questionnaires.armssoftware.com/7b1f6a7aa9bc"],
  ["Concordia University-Saint Paul","MN","D2","Men","Football","https://forms.gle/JNcL9FtZzFox4QDy7"],
  ["Missouri Western State University","MO","D2","Men","Football","https://questionnaires.armssoftware.com/ed8ddabe798b"],
  ["Southwest Baptist University","MO","D2","Men","Football","https://docs.google.com/forms/d/e/1FAIpQLSf8EfkXZk8R7Xt-9UpRG8eZwx-EZQdwDktaW5FsQFGEdhktTw/viewform"],
  ["William Jewell College","MO","D2","Men","Football","https://questionnaires.armssoftware.com/00d4ac0b07e8"],
  ["Lenoir-Rhyne University","NC","D2","Men","Football","https://questionnaires.armssoftware.com/9f87b60990a3"],
  ["Wingate University","NC","D2","Men","Football","https://questionnaires.armssoftware.com/32fa944328f7"],
  ["Minot State University","ND","D2","Men","Football","https://questionnaires.armssoftware.com/5fddbdd685d5"],
  ["Chadron State College","NE","D2","Men","Football","https://questionnaires.armssoftware.com/c171cc344985"],
  ["Franklin Pierce University","NH","D2","Men","Football","https://questionnaires.armssoftware.com/7ceb526a27b9"],
  ["Pace University","NY","D2","Men","Football","https://questionnaires.armssoftware.com/a347f4725a3f"],
  ["Lake Erie College","OH","D2","Men","Football","https://questionnaires.armssoftware.com/ade8956ae640"],
  ["Tiffin University","OH","D2","Men","Football","https://questionnaires.armssoftware.com/4850cce650f7"],
  ["Walsh University","OH","D2","Men","Football","https://questionnaires.armssoftware.com/c56f642dcb23"],
  ["Northeastern State University","OK","D2","Men","Football","https://questionnaires.armssoftware.com/57e2a0e4edc3"],
  ["Northwestern Oklahoma State University","OK","D2","Men","Football","https://questionnaires.armssoftware.com/0cf702b36e56"],
  ["East Stroudsburg University of Pennsylvania","PA","D2","Men","Football","https://questionnaires.armssoftware.com/c096c4aa54b2"],
  ["Gannon University","PA","D2","Men","Football","https://questionnaires.armssoftware.com/a548a8143ff9"],
  ["Slippery Rock University of Pennsylvania","PA","D2","Men","Football","https://questionnaires.armssoftware.com/2ff1d7f558a8"],
  ["West Chester University of Pennsylvania","PA","D2","Men","Football","https://questionnaires.armssoftware.com/023ce109bb90"],
  ["Allen University","SC","D2","Men","Football","https://questionnaires.armssoftware.com/42c2b39d84c9?path=au"],
  ["Benedict College","SC","D2","Men","Football","https://benedicttigers.com/sports/2022/3/25/football-recruiting-questionnaire.aspx"],
  ["North Greenville University","SC","D2","Men","Football","https://questionnaires.armssoftware.com/04fe0133db94"],
  ["Black Hills State University","SD","D2","Men","Football","https://questionnaires.armssoftware.com/aafd298bc1c3"],
  ["South Dakota School of Mines and Technology","SD","D2","Men","Football","https://questionnaires.armssoftware.com/9e6e56c53cc9"],
  ["Midwestern State University","TX","D2","Men","Football","https://questionnaires.armssoftware.com/64c85deac8bb"],
  ["Sul Ross State University","TX","D2","Men","Football","https://questionnaires.armssoftware.com/541779241e8d"],
  ["University of Texas Permian Basin","TX","D2","Men","Football","https://questionnaires.armssoftware.com/d77d8c6322a0"],
  ["West Texas A & M University","TX","D2","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=418&sportid=54"],
  ["University of Virginia's College at Wise","VA","D2","Men","Football","https://questionnaires.armssoftware.com/eec45aac8ae5"],
  ["Hendrix College","AR","D3","Men","Football","https://forms.arirecruiting.com/forms/hendrixcollege.football/form"],
  ["California Lutheran University","CA","D3","Men","Football","https://forms.arirecruiting.com/californialutheranuniversity_football/form"],
  ["University of La Verne","CA","D3","Men","Football","https://questionnaires.armssoftware.com/95b07506f5b7"],
  ["Coe College","IA","D3","Men","Football","https://kohawkathletics.com/sports/2019/7/8/coe-football-recruiting-questionnaire?id=368"],
  ["Grinnell College","IA","D3","Men","Football","https://questionnaires.armssoftware.com/d99b1f1c1d35?path=football"],
  ["Loras College","IA","D3","Men","Football","https://app.arirecruiting.com/forms/Loras.Football/form"],
  ["University of Chicago","IL","D3","Men","Football","https://questionnaires.armssoftware.com/016abe800298"],
  ["Amherst College","MA","D3","Men","Football","https://questionnaires.armssoftware.com/35156960911d"],
  ["University of Massachusetts-Dartmouth","MA","D3","Men","Football","https://questionnaires.armssoftware.com/0a7abc0a81e8"],
  ["Western New England University","MA","D3","Men","Football","https://questionnaires.armssoftware.com/05931f86daa3"],
  ["Salisbury University","MD","D3","Men","Football","https://questionnaires.armssoftware.com/d89de0126880"],
  ["Bowdoin College","ME","D3","Men","Football","https://questionnaires.armssoftware.com/7e48f2f75c8a"],
  ["Husson University","ME","D3","Men","Football","https://docs.google.com/forms/d/e/1FAIpQLSdZpMDByJ52iR1sLiyIJB0a3-_jxZqSHjyyP_l1cIjNkp7bsw/viewform"],
  ["Kalamazoo College","MI","D3","Men","Football","https://questionnaires.armssoftware.com/43d5d2d2b980"],
  ["Gustavus Adolphus College","MN","D3","Men","Football","https://questionnaires.armssoftware.com/75353ec4eeeb"],
  ["Greensboro College","NC","D3","Men","Football","https://questionnaires.armssoftware.com/6d097f82982f"],
  ["Nebraska Wesleyan University","NE","D3","Men","Football","https://forms.arirecruiting.com/nwu_football/recruitquestionnaire"],
  ["Hilbert College","NY","D3","Men","Football","https://hilberthawks.com/sports/2022/7/19/questionnaire-forms-page.aspx"],
  ["Rensselaer Polytechnic Institute","NY","D3","Men","Football","https://questionnaires.armssoftware.com/e23cea564fb8?path=football"],
  ["St Lawrence University","NY","D3","Men","Football","https://questionnaires.armssoftware.com/1e3459dfa85b"],
  ["St. John Fisher University","NY","D3","Men","Football","https://questionnaires.armssoftware.com/c76435dfd40a"],
  ["Utica University","NY","D3","Men","Football","https://questionnaires.armssoftware.com/6546ab4f2ab6"],
  ["Capital University","OH","D3","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=1796&sportid=18"],
  ["Denison University","OH","D3","Men","Football","https://app.spry.so/recruiting/denison-university/football/questionnaire"],
  ["Hiram College","OH","D3","Men","Football","https://hiramterriers.com/sports/2021/2/5/football-recruit-questionnaire.aspx"],
  ["Kenyon College","OH","D3","Men","Football","https://athletics.kenyon.edu/sports/2026/9/16/football-recruit-questionnaire.aspx"],
  ["Oberlin College","OH","D3","Men","Football","https://questionnaires.armssoftware.com/e69fe473c327"],
  ["University of Mount Union","OH","D3","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=1729&sportid=18"],
  ["Alvernia University","PA","D3","Men","Football","https://questionnaires.armssoftware.com/c3331460dfd8"],
  ["Dickinson College","PA","D3","Men","Football","https://dickinsonathletics.com/sports/2022/8/2/football-recruit-questionnaire.aspx"],
  ["Keystone College","PA","D3","Men","Football","https://docs.google.com/forms/d/e/1FAIpQLScedN8N5LTlDBddaIIRvr6fRHfp2-5duNval4126lKJS_pc3w/viewform"],
  ["Lebanon Valley College","PA","D3","Men","Football","https://questionnaires.armssoftware.com/161261360190?path=football"],
  ["Muhlenberg College","PA","D3","Men","Football","https://questionnaires.armssoftware.com/ee1e2fc84d1b"],
  ["Susquehanna University","PA","D3","Men","Football","https://questionnaires.armssoftware.com/827fda2cdafa"],
  ["Thiel College","PA","D3","Men","Football","https://forms.arirecruiting.com/thielcollege_football/form"],
  ["Widener University","PA","D3","Men","Football","https://docs.google.com/forms/d/e/1FAIpQLSfU6rF5jlQfZkE1WjO6cmRoXUNEgfWSHPBCxk_sNC0FvXowNw/viewform"],
  ["Wilkes University","PA","D3","Men","Football","https://questionnaires.armssoftware.com/75cc734a2252?path=football"],
  ["East Texas Baptist University","TX","D3","Men","Football","https://forms.arirecruiting.com/forms/ETBU_Football/form"],
  ["McMurry University","TX","D3","Men","Football","https://questionnaires.armssoftware.com/546ba7960324"],
  ["Ferrum College","VA","D3","Men","Football","https://questionnaires.armssoftware.com/7334096e69cb"],
  ["Southern Virginia University","VA","D3","Men","Football","https://questionnaires.armssoftware.com/d667618859a2"],
  ["Carthage College","WI","D3","Men","Football","https://forms.arirecruiting.com/forms/Carthage.College_Football/form"],
  ["Lawrence University","WI","D3","Men","Football","https://forms.arirecruiting.com/forms/lawrenceuniversity.football/form"],
  ["Ripon College","WI","D3","Men","Football","https://forms.arirecruiting.com/Ripon.College.Football/Questionnaire"],
  ["University of Wisconsin-Oshkosh","WI","D3","Men","Football","https://docs.google.com/forms/d/e/1FAIpQLSf7XpAkx81j6iLwpiwvDzBqYLqhVdPuTPhzVED-wP39q0Frww/viewform?usp=dialog"],
  ["University of Wisconsin-Platteville","WI","D3","Men","Football","https://letsgopioneers.com/sports/2025/6/5/uw-platteville-football-recruit-questionnaire.aspx"],
  ["Lackawanna College","PA","JUCO","Men","Football","https://questionnaires.armssoftware.com/a40690d1ad45"],
  ["Benedictine College","KS","NAIA","Men","Football","https://questionnaires.armssoftware.com/c2e6343460b7"],
  ["Bethel College-North Newton","KS","NAIA","Men","Football","https://forms.arirecruiting.com/Bethel.College/form"],
  ["Friends University","KS","NAIA","Men","Football","https://forms.arirecruiting.com/Friends.University_Football/form"],
  ["McPherson College","KS","NAIA","Men","Football","https://questionnaires.armssoftware.com/55d5ed09f679"],
  ["Lawrence Technological University","MI","NAIA","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=1787&sportid=18"],
  ["Carroll College","MT","NAIA","Men","Football","https://docs.google.com/forms/d/e/1FAIpQLSf6lzgkFT9swI07S6J4PilUdyCsnwH0flF5XcAK_XDtxtQI7w/viewform"],
  ["Waynesburg University","PA","NCCAA","Men","Football","https://forms.arirecruiting.com/waynesburguniversity_football/recruitquestionniare"],
  ["Florida International University","FL","D1","Men","Football","https://college.jumpforward.com/questionnaire.aspx?iid=376&sportid=54"],
  ["Johns Hopkins University","MD","D1","Men","Football","https://questionnaires.armssoftware.com/f0c7092fb543"],
  ["Catawba College","NC","D2","Men","Football","https://questionnaires.armssoftware.com/f33ac69c2efe"],
  ["College of Saint Scholastica","MN","D3","Men","Football","https://csssaints.com/sports/2020/10/27/interested-athlete-questionnaire.aspx"],
  ["Geneva College","PA","D3","Men","Football","https://apply.geneva.edu/register/athletic_questionnaire?sys:sport:sport=bdc1e"],
  ["Grand View University","IA","NAIA","Men","Football","https://gvvikings.com/sports/2023/5/26/recruiting-questionnaire.aspx"],
  ["Bluefield University","VA","NAIA","Men","Football","https://www.bluefield.edu/athletic-recruitment-questionnaire/"],
  ["Otterbein University","OH","D3","Men","Football","https://otterbeincardinals.com/sports/2019/8/23/recruit-questionnaires.aspx"],
  ["Tennessee State University","TN","D1","Men","Football","https://questionnaires.armssoftware.com/283579d44bc3"],
  ["Liberty University","VA","D1","Men","Football","https://questionnaires.armssoftware.com/cf28aabb578c"],
  ["Quincy University","IL","D2","Men","Football","https://questionnaires.armssoftware.com/f11fc95e941e"],
  ["Northwest Missouri State University","MO","D2","Men","Football","https://questionnaires.armssoftware.com/ba199dbde026"],
  ["Vanderbilt University","TN","D1","Men","Football","https://vanderbilt.collegewarroom.com/Questionnaire/Form/1"],
  ["Winona State University","MN","D2","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=NDQyNQ==-296ZWBhLBuo=&ptype=recruit"],
  ["University of Jamestown","ND","D2","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=OTQ2MA==-8eR5eqjXx/Q=&ptype=Recruit"],
  ["Wheeling University","WV","D2","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MTQ2MTI=-Jz2JxYd8w70=&ptype=recruit"],
  ["LaGrange College","GA","D3","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjMwNg==-1uPOAUCFoCI=&ptype=recruit"],
  ["Millikin University","IL","D3","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=NzY5NA==-CQRBXCQ9Yl0=&ptype=recruit"],
  ["Centre College","KY","D3","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=4418&ptype=recruit"],
  ["Calvin University","MI","D3","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjI1Nzc=-gepAxDUL5GY=&ptype=recruit"],
  ["University of Minnesota Morris","MN","D3","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjA3NzQ=-5wKMXgoXHSY=&ptype=recruit"],
  ["Guilford College","NC","D3","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjA3MTQ=-ZJ5KUyFZauY=&ptype=recruit"],
  ["North Carolina Wesleyan University","NC","D3","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=Njk3NA==-XtTI5ugWXz0=&ptype=recruit"],
  ["Hamilton College","NY","D3","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=ODg0OQ==-4jUbzA2+L1s=&ptype=recruit"],
  ["Albright College","PA","D3","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MTMzNjY=-BjIqwRbsEzs=&ptype=recruit"],
  ["Saint Vincent College","PA","D3","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjM2MDc=-AheMedAXeME=&ptype=recruit"],
  ["Ursinus College","PA","D3","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MTE2Nzc=-QVSswpzoAIc=&ptype=recruit"],
  ["Rhodes College","TN","D3","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjI2MjI=-xJcyd3/Hoqk=&ptype=Recruit"],
  ["Hardin-Simmons University","TX","D3","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjMzNzY=-rdmXAsUr1zc=&ptype=recruit"],
  ["Shenandoah University","VA","D3","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=6100&ptype=recruit"],
  ["College of DuPage","IL","JUCO","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjI5ODY=-Cu1eWql9bJw=&ptype=recruit"],
  ["Blinn College District","TX","JUCO","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=Nzk3Nw==-F1ZF2mp7/ZI=&ptype=recruit"],
  ["Webber International University","FL","NAIA","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=NTE1Mw==-qZnt+DLq7y8=&ptype=recruit&path=football"],
  ["Thomas University","GA","NAIA","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjM5OTc=-ZLmx8qw8duE=&ptype=recruit"],
  ["Carroll University","WI","D3","Men","Football","https://apply.carrollu.edu/register/recruit_me"],
  ["Pacific University","OR","D3","Men","Football","https://questionnaires.armssoftware.com/e5672efd104f"],
  ["Southwestern University","TX","D3","Men","Football","https://forms.arirecruiting.com/forms/Southwestern.University.Football/form"],
  ["Fordham University","NY","D1","Men","Football","https://questionnaires.armssoftware.com/f8b363467a11"],
  ["Kentucky State University","KY","D2","Men","Football","https://ksuthorobreds.com/sb_output.aspx?form=3"],
  ["McMaster University","ON","USPORTS","Men","Football","https://marauders.ca/sb_output.aspx?form=4"],
  ["University of Calgary","AB","USPORTS","Men","Football","https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjMzMTg=-EP7pYdj5B0g=&ptype=recruit"],
  ["University of Manitoba","MB","USPORTS","Men","Football","https://gobisons.ca/sb_output.aspx?form=4"],
  ["University of Saskatchewan","SK","USPORTS","Men","Football","https://huskies.usask.ca/sb_output.aspx?form=10"],
  ["University of Waterloo","ON","USPORTS","Men","Football","https://athletics.uwaterloo.ca/sb_output.aspx?form=4"],
  ["University of Windsor","ON","USPORTS","Men","Football","https://golancers.ca/sb_output.aspx?form=3"],
  ["Western University","ON","USPORTS","Men","Football","https://westernmustangs.ca/sb_output.aspx?form=3&tab=athletecoachinformation"],
  ["York University","ON","USPORTS","Men","Football","https://yorkulions.ca/sb_output.aspx?form=3"],
  ["Simon Fraser University","BC","USPORTS","Women","Basketball","https://athletics.sfu.ca/sb_output.aspx?form=11"],
  ["Simon Fraser University","BC","USPORTS","Women","Volleyball","https://athletics.sfu.ca/sb_output.aspx?form=5"],
  ["Simon Fraser University","BC","USPORTS","Men","Wrestling","https://athletics.sfu.ca/sb_output.aspx?form=7"],
  ["Queen's University","ON","USPORTS","Men","Baseball","https://gogaelsgo.com/sb_output.aspx?form=5"],
  ["Queen's University","ON","USPORTS","Women","Softball","https://gogaelsgo.com/sb_output.aspx?form=5"],
  ["McMaster University","ON","USPORTS","Both","Tennis","https://marauders.ca/sb_output.aspx?form=4"],
  ["McMaster University","ON","USPORTS","Both","Wrestling","https://marauders.ca/sb_output.aspx?form=4"],
  ["McMaster University","ON","USPORTS","Men","Baseball","https://marauders.ca/sb_output.aspx?form=4"],
  ["McMaster University","ON","USPORTS","Men","Basketball","https://marauders.ca/sb_output.aspx?form=4"],
  ["McMaster University","ON","USPORTS","Men","Soccer","https://marauders.ca/sb_output.aspx?form=4"],
  ["McMaster University","ON","USPORTS","Men","Volleyball","https://marauders.ca/sb_output.aspx?form=4"],
  ["McMaster University","ON","USPORTS","Women","Basketball","https://marauders.ca/sb_output.aspx?form=4"],
  ["McMaster University","ON","USPORTS","Women","Football","https://marauders.ca/sb_output.aspx?form=4"],
  ["McMaster University","ON","USPORTS","Women","Soccer","https://marauders.ca/sb_output.aspx?form=4"],
  ["McMaster University","ON","USPORTS","Women","Volleyball","https://marauders.ca/sb_output.aspx?form=4"],
  ["University of British Columbia","BC","USPORTS","Both","Track & Field","https://gothunderbirds.ca/sb_output.aspx?form=3"],
  ["University of British Columbia","BC","USPORTS","Men","Baseball","https://gothunderbirds.ca/sb_output.aspx?form=3"],
  ["University of British Columbia","BC","USPORTS","Men","Basketball","https://gothunderbirds.ca/sb_output.aspx?form=3"],
  ["University of British Columbia","BC","USPORTS","Men","Soccer","https://gothunderbirds.ca/sb_output.aspx?form=3"],
  ["University of British Columbia","BC","USPORTS","Men","Volleyball","https://gothunderbirds.ca/sb_output.aspx?form=3"],
  ["University of British Columbia","BC","USPORTS","Women","Basketball","https://gothunderbirds.ca/sb_output.aspx?form=3"],
  ["University of British Columbia","BC","USPORTS","Women","Soccer","https://gothunderbirds.ca/sb_output.aspx?form=3"],
  ["University of British Columbia","BC","USPORTS","Women","Softball","https://gothunderbirds.ca/sb_output.aspx?form=3"],
  ["University of British Columbia","BC","USPORTS","Women","Volleyball","https://gothunderbirds.ca/sb_output.aspx?form=3"],
  ["University of Calgary","AB","USPORTS","Both","Track & Field","https://godinos.com/sb_output.aspx?form=1"],
  ["University of Calgary","AB","USPORTS","Both","Wrestling","https://godinos.com/sb_output.aspx?form=1"],
  ["University of Calgary","AB","USPORTS","Men","Basketball","https://godinos.com/sb_output.aspx?form=1"],
  ["University of Calgary","AB","USPORTS","Men","Soccer","https://godinos.com/sb_output.aspx?form=1"],
  ["University of Calgary","AB","USPORTS","Men","Volleyball","https://godinos.com/sb_output.aspx?form=1"],
  ["University of Calgary","AB","USPORTS","Women","Basketball","https://godinos.com/sb_output.aspx?form=1"],
  ["University of Calgary","AB","USPORTS","Women","Soccer","https://godinos.com/sb_output.aspx?form=1"],
  ["University of Calgary","AB","USPORTS","Women","Volleyball","https://godinos.com/sb_output.aspx?form=1"],
  ["University of Guelph","ON","USPORTS","Men","Baseball","https://gryphons.ca/sb_output.aspx?form=7"],
  ["University of Guelph","ON","USPORTS","Men","Basketball","https://gryphons.ca/sb_output.aspx?form=6"],
  ["University of Guelph","ON","USPORTS","Women","Basketball","https://gryphons.ca/sb_output.aspx?form=9"],
  ["University of Manitoba","MB","USPORTS","Both","Track & Field","https://gobisons.ca/sb_output.aspx?form=4"],
  ["University of Manitoba","MB","USPORTS","Men","Basketball","https://gobisons.ca/sb_output.aspx?form=4"],
  ["University of Manitoba","MB","USPORTS","Men","Volleyball","https://gobisons.ca/sb_output.aspx?form=4"],
  ["University of Manitoba","MB","USPORTS","Women","Basketball","https://gobisons.ca/sb_output.aspx?form=4"],
  ["University of Manitoba","MB","USPORTS","Women","Soccer","https://gobisons.ca/sb_output.aspx?form=4"],
  ["University of Manitoba","MB","USPORTS","Women","Volleyball","https://gobisons.ca/sb_output.aspx?form=4"],
  ["University of Regina","SK","USPORTS","Both","Track & Field","https://www.reginacougars.com/sb_output.aspx?form=9"],
  ["University of Regina","SK","USPORTS","Men","Basketball","https://www.reginacougars.com/sb_output.aspx?form=3"],
  ["University of Regina","SK","USPORTS","Men","Football","https://www.reginacougars.com/sb_output.aspx?form=3"],
  ["University of Regina","SK","USPORTS","Women","Basketball","https://www.reginacougars.com/sb_output.aspx?form=3"],
  ["University of Regina","SK","USPORTS","Women","Soccer","https://www.reginacougars.com/sb_output.aspx?form=3"],
  ["University of Regina","SK","USPORTS","Women","Volleyball","https://www.reginacougars.com/sb_output.aspx?form=5"],
  ["University of Toronto","ON","USPORTS","Both","Track & Field","https://varsityblues.ca/sb_output.aspx?form=3"],
  ["University of Toronto","ON","USPORTS","Both","Wrestling","https://varsityblues.ca/sb_output.aspx?form=3"],
  ["University of Toronto","ON","USPORTS","Men","Baseball","https://varsityblues.ca/sb_output.aspx?form=3"],
  ["University of Toronto","ON","USPORTS","Men","Basketball","https://varsityblues.ca/sb_output.aspx?form=3"],
  ["University of Toronto","ON","USPORTS","Men","Soccer","https://varsityblues.ca/sb_output.aspx?form=3"],
  ["University of Toronto","ON","USPORTS","Men","Tennis","https://varsityblues.ca/sb_output.aspx?form=3"],
  ["University of Toronto","ON","USPORTS","Men","Volleyball","https://varsityblues.ca/sb_output.aspx?form=3"],
  ["University of Toronto","ON","USPORTS","Women","Basketball","https://varsityblues.ca/sb_output.aspx?form=3"],
  ["University of Toronto","ON","USPORTS","Women","Soccer","https://varsityblues.ca/sb_output.aspx?form=3"],
  ["University of Toronto","ON","USPORTS","Women","Softball","https://varsityblues.ca/sb_output.aspx?form=3"],
  ["University of Toronto","ON","USPORTS","Women","Tennis","https://varsityblues.ca/sb_output.aspx?form=3"],
  ["University of Toronto","ON","USPORTS","Women","Volleyball","https://varsityblues.ca/sb_output.aspx?form=3"],
  ["University of Waterloo","ON","USPORTS","Both","Track & Field","https://athletics.uwaterloo.ca/sb_output.aspx?form=4"],
  ["University of Waterloo","ON","USPORTS","Men","Baseball","https://athletics.uwaterloo.ca/sb_output.aspx?form=4"],
  ["University of Waterloo","ON","USPORTS","Men","Basketball","https://athletics.uwaterloo.ca/sb_output.aspx?form=4"],
  ["University of Waterloo","ON","USPORTS","Men","Soccer","https://athletics.uwaterloo.ca/sb_output.aspx?form=4"],
  ["University of Waterloo","ON","USPORTS","Men","Tennis","https://athletics.uwaterloo.ca/sb_output.aspx?form=4"],
  ["University of Waterloo","ON","USPORTS","Men","Volleyball","https://athletics.uwaterloo.ca/sb_output.aspx?form=4"],
  ["University of Waterloo","ON","USPORTS","Women","Basketball","https://athletics.uwaterloo.ca/sb_output.aspx?form=4"],
  ["University of Waterloo","ON","USPORTS","Women","Soccer","https://athletics.uwaterloo.ca/sb_output.aspx?form=4"],
  ["University of Waterloo","ON","USPORTS","Women","Tennis","https://athletics.uwaterloo.ca/sb_output.aspx?form=4"],
  ["University of Waterloo","ON","USPORTS","Women","Volleyball","https://athletics.uwaterloo.ca/sb_output.aspx?form=4"],
  ["University of Windsor","ON","USPORTS","Both","Track & Field","https://golancers.ca/sb_output.aspx?form=3"],
  ["University of Windsor","ON","USPORTS","Men","Baseball","https://golancers.ca/sb_output.aspx?form=3"],
  ["University of Windsor","ON","USPORTS","Men","Basketball","https://golancers.ca/sb_output.aspx?form=3"],
  ["University of Windsor","ON","USPORTS","Men","Soccer","https://golancers.ca/sb_output.aspx?form=8"],
  ["University of Windsor","ON","USPORTS","Men","Volleyball","https://golancers.ca/sb_output.aspx?form=3"],
  ["University of Windsor","ON","USPORTS","Women","Basketball","https://golancers.ca/sb_output.aspx?form=3"],
  ["University of Windsor","ON","USPORTS","Women","Soccer","https://golancers.ca/sb_output.aspx?form=8"],
  ["University of Windsor","ON","USPORTS","Women","Softball","https://golancers.ca/sb_output.aspx?form=3"],
  ["University of Windsor","ON","USPORTS","Women","Volleyball","https://golancers.ca/sb_output.aspx?form=3"],
  ["Western University","ON","USPORTS","Both","Track & Field","https://westernmustangs.ca/sb_output.aspx?form=3"],
  ["Western University","ON","USPORTS","Both","Wrestling","https://westernmustangs.ca/sb_output.aspx?form=3"],
  ["Western University","ON","USPORTS","Men","Baseball","https://westernmustangs.ca/sb_output.aspx?form=3"],
  ["Western University","ON","USPORTS","Men","Basketball","https://westernmustangs.ca/sb_output.aspx?form=3"],
  ["Western University","ON","USPORTS","Men","Soccer","https://westernmustangs.ca/sb_output.aspx?form=3"],
  ["Western University","ON","USPORTS","Men","Tennis","https://westernmustangs.ca/sb_output.aspx?form=3"],
  ["Western University","ON","USPORTS","Men","Volleyball","https://westernmustangs.ca/sb_output.aspx?form=3"],
  ["Western University","ON","USPORTS","Women","Basketball","https://westernmustangs.ca/sb_output.aspx?form=3"],
  ["Western University","ON","USPORTS","Women","Soccer","https://westernmustangs.ca/sb_output.aspx?form=3"],
  ["Western University","ON","USPORTS","Women","Softball","https://westernmustangs.ca/sb_output.aspx?form=3"],
  ["Western University","ON","USPORTS","Women","Tennis","https://westernmustangs.ca/sb_output.aspx?form=3"],
  ["Western University","ON","USPORTS","Women","Volleyball","https://westernmustangs.ca/sb_output.aspx?form=3"],
  ["York University","ON","USPORTS","Both","Tennis","https://yorkulions.ca/sb_output.aspx?form=3"],
  ["York University","ON","USPORTS","Both","Track & Field","https://yorkulions.ca/sb_output.aspx?form=3"],
  ["York University","ON","USPORTS","Both","Wrestling","https://yorkulions.ca/sb_output.aspx?form=3"],
  ["York University","ON","USPORTS","Men","Basketball","https://yorkulions.ca/sb_output.aspx?form=3"],
  ["York University","ON","USPORTS","Men","Soccer","https://yorkulions.ca/sb_output.aspx?form=3"],
  ["York University","ON","USPORTS","Men","Volleyball","https://yorkulions.ca/sb_output.aspx?form=3"],
  ["York University","ON","USPORTS","Women","Basketball","https://yorkulions.ca/sb_output.aspx?form=3"],
  ["York University","ON","USPORTS","Women","Soccer","https://yorkulions.ca/sb_output.aspx?form=3"],
  ["York University","ON","USPORTS","Women","Volleyball","https://yorkulions.ca/sb_output.aspx?form=3"],
  ["University of British Columbia","BC","USPORTS","Men","Hockey","https://gothunderbirds.ca/sb_output.aspx?form=3"],
  ["University of British Columbia","BC","USPORTS","Women","Hockey","https://gothunderbirds.ca/sb_output.aspx?form=3"],
  ["University of Calgary","AB","USPORTS","Men","Hockey","https://godinos.com/sb_output.aspx?form=1"],
  ["University of Calgary","AB","USPORTS","Women","Hockey","https://godinos.com/sb_output.aspx?form=1"],
  ["University of Manitoba","MB","USPORTS","Women","Hockey","https://gobisons.ca/sb_output.aspx?form=4"],
  ["University of Regina","SK","USPORTS","Men","Hockey","https://www.reginacougars.com/sb_output.aspx?form=3"],
  ["University of Regina","SK","USPORTS","Women","Hockey","https://www.reginacougars.com/sb_output.aspx?form=7"],
  ["University of Toronto","ON","USPORTS","Men","Hockey","https://varsityblues.ca/sb_output.aspx?form=3"],
  ["University of Toronto","ON","USPORTS","Women","Hockey","https://varsityblues.ca/sb_output.aspx?form=3"],
  ["University of Waterloo","ON","USPORTS","Men","Hockey","https://athletics.uwaterloo.ca/sb_output.aspx?form=4"],
  ["University of Waterloo","ON","USPORTS","Women","Hockey","https://athletics.uwaterloo.ca/sb_output.aspx?form=4"],
  ["University of Windsor","ON","USPORTS","Men","Hockey","https://golancers.ca/sb_output.aspx?form=3"],
  ["University of Windsor","ON","USPORTS","Women","Hockey","https://golancers.ca/sb_output.aspx?form=3"],
  ["Western University","ON","USPORTS","Men","Hockey","https://westernmustangs.ca/sb_output.aspx?form=3"],
  ["Western University","ON","USPORTS","Women","Hockey","https://westernmustangs.ca/sb_output.aspx?form=3"],
  ["York University","ON","USPORTS","Men","Hockey","https://yorkulions.ca/sb_output.aspx?form=3"],
  ["York University","ON","USPORTS","Women","Hockey","https://yorkulions.ca/sb_output.aspx?form=3"],
  ["University of Guelph","ON","USPORTS","Women","Volleyball","https://gryphons.ca/sb_output.aspx?form=26"],
  ["University of Guelph","ON","USPORTS","Men","Volleyball","https://gryphons.ca/sb_output.aspx?form=25"],
  ["University of Guelph","ON","USPORTS","Men","Hockey","https://gryphons.ca/sb_output.aspx?form=13"],
  ["University of Guelph","ON","USPORTS","Men","Soccer","https://gryphons.ca/sb_output.aspx?form=21"],
  ["University of Guelph","ON","USPORTS","Women","Soccer","https://gryphons.ca/sb_output.aspx?form=22"],
  ["University of Guelph","ON","USPORTS","Both","Track & Field","https://gryphons.ca/sb_output.aspx?form=24"],
  ["University of Guelph","ON","USPORTS","Both","Wrestling","https://gryphons.ca/sb_output.aspx?form=27"],
  ["Queen's University","ON","USPORTS","Men","Hockey","https://gogaelsgo.com/sb_output.aspx?form=21"],
  ["St. Francis Xavier University","NS","USPORTS","Men","Football","https://goxgo.prestosports.com/student_athlete/recruitment_form"],
  ["St. Francis Xavier University","NS","USPORTS","Men","Basketball","https://goxgo.prestosports.com/student_athlete/recruitment_form"],
  ["St. Francis Xavier University","NS","USPORTS","Women","Basketball","https://goxgo.prestosports.com/student_athlete/recruitment_form"],
  ["St. Francis Xavier University","NS","USPORTS","Men","Hockey","https://goxgo.prestosports.com/student_athlete/recruitment_form"],
  ["St. Francis Xavier University","NS","USPORTS","Women","Hockey","https://goxgo.prestosports.com/student_athlete/recruitment_form"],
  ["St. Francis Xavier University","NS","USPORTS","Men","Soccer","https://goxgo.prestosports.com/student_athlete/recruitment_form"],
  ["St. Francis Xavier University","NS","USPORTS","Women","Soccer","https://goxgo.prestosports.com/student_athlete/recruitment_form"],
  ["St. Francis Xavier University","NS","USPORTS","Men","Track & Field","https://goxgo.prestosports.com/student_athlete/recruitment_form"],
  ["St. Francis Xavier University","NS","USPORTS","Women","Track & Field","https://goxgo.prestosports.com/student_athlete/recruitment_form"],

  // Football push, 2026-12-02. The five states whose football pages get the
  // most visits (Texas, Michigan, North Carolina, Alabama, Georgia). Every row
  // was rendered and read: either the form's own heading names the school and
  // football, or it is the school's general prospect form and its own sport
  // field lists Football (field-32 on Sidearm, not the scoreboard decoy).
  // Rejected on the way: Hope's "Coaches Referral Form", Winston-Salem State's
  // form for CURRENT students, Mary Hardin-Baylor's women's flag football form,
  // Brevard's football Google form (sign-in wall). Texas Southern links an ACS
  // form that cannot be reached from this machine, so it waits for a check.
  ["Faulkner University", "AL", "NAIA", "Men", "Football", "https://faulknereagles.com/sb_output.aspx?form=10"],
  ["Andrew College", "GA", "JUCO", "Men", "Football", "https://forms.gle/MbhU58P4JsiESYen7"],
  ["Albany State University", "GA", "D2", "Men", "Football", "https://my.armssoftware.com/arms/public/questionnaire/9bbfdfffb19c"],
  ["Clark Atlanta University", "GA", "D2", "Men", "Football", "https://clarkatlantasports.com/sb_output.aspx?form=3"],
  ["Fort Valley State University", "GA", "D2", "Men", "Football", "https://fvsusports.com/sb_output.aspx?form=3"],
  ["Kennesaw State University", "GA", "D1", "Men", "Football", "https://college.jumpforward.com/questionnaire.aspx?iid=394&sportid=54"],
  ["Savannah State University", "GA", "D2", "Men", "Football", "https://ssuathletics.com/sb_output.aspx?form=14"],
  ["Adrian College", "MI", "D3", "Men", "Football", "https://adrianbulldogs.com/sb_output.aspx?form=29"],
  ["Albion College", "MI", "D3", "Men", "Football", "https://apply.albion.edu/register/?id=dd3dfea7-168c-476f-a7e4-8d92303b408b"],
  ["Northern Michigan University", "MI", "D2", "Men", "Football", "https://questionnaires.armssoftware.com/2b11e532b55b"],
  ["Northwood University", "MI", "D2", "Men", "Football", "https://application.northwood.edu/register/SAProspectForm"],
  ["University of Olivet", "MI", "D3", "Men", "Football", "https://apply.uolivet.edu/register/footballSRF"],
  ["Wayne State University", "MI", "D2", "Men", "Football", "http://my.armssoftware.com/arms/public/questionnaire/6f5e29c77b3c"],
  ["Chowan University", "NC", "D2", "Men", "Football", "https://gocuhawks.com/sb_output.aspx?form=3"],
  ["East Carolina University", "NC", "D1", "Men", "Football", "https://questionnaires.armssoftware.com/54e0439b932b"],
  ["Elon University", "NC", "D1", "Men", "Football", "https://elonphoenix.com/FootballRecruit"],
  ["Fayetteville State University", "NC", "D2", "Men", "Football", "https://fsubroncos.com/sb_output.aspx?form=12"],
  ["Johnson C. Smith University", "NC", "D2", "Men", "Football", "https://goldenbullsports.com/sb_output.aspx?form=3"],
  ["Livingstone College", "NC", "D2", "Men", "Football", "https://bluebearathletics.com/sb_output.aspx?form=3"],
  ["Angelo State University", "TX", "D2", "Men", "Football", "https://angelosports.com/sb_output.aspx?form=3"],
  ["Houston Christian University", "TX", "D1", "Men", "Football", "https://hcuhuskies.com/sb_output.aspx?form=3"],
  ["Texas A&M University-Kingsville", "TX", "D2", "Men", "Football", "https://javelinaathletics.com/sb_output.aspx?form=32"],
  ["Texas Lutheran University", "TX", "D3", "Men", "Football", "https://apply.tlu.edu/register/prospectiveathleteinquiry"],
  ["University of Mary Hardin-Baylor", "TX", "D3", "Men", "Football", "https://cruathletics.com/sb_output.aspx?form=3"],
  ["Trinity University", "TX", "D3", "Men", "Football", "https://questionnaires.armssoftware.com/bd68efb9af43"],

  // Football push, part two, 2026-12-02: every other state with a known
  // athletics site (202 programs searched, 78 added). Same rule as part one:
  // the form's own heading names the school and football, or it is linked
  // from the football page, or it is the school's general form and its own
  // sport field lists Football. Several Sidearm pages embed a Front Rush or
  // ARMS form in an iframe under a football heading; the page URL is used.
  // Left out: Chestnut Hill (sprint football, a different sport), Evangel
  // ("Recruit Gameday Form"), Eastern Oregon (its Front Rush football link
  // says "no longer available"), Western Connecticut and Martin Luther
  // (general forms with no football option), Duquesne and Hampton (sport
  // field did not render to check), Georgetown College KY (the staff
  // directory pointed at Georgetown University). Fresno State, Illinois,
  // Kutztown and Millersville were already here under shorter names.
  ["Georgetown University", "DC", "D1", "Men", "Football", "https://questionnaires.armssoftware.com/7d5107e1a07d"],
  ["Drake University", "IA", "D1", "Men", "Football", "https://my.armssoftware.com/arms/public/questionnaire/3647a664e7e2"],
  ["University at Albany", "NY", "D1", "Men", "Football", "https://my.armssoftware.com/arms/public/questionnaire/ce2ee88e7302"],
  ["Bucknell University", "PA", "D1", "Men", "Football", "https://my.armssoftware.com/arms/public/questionnaire/8463cb4b53b7"],
  ["Lehigh University", "PA", "D1", "Men", "Football", "https://my.armssoftware.com/arms/public/questionnaire/572c23813563"],
  ["Tennessee Technological University", "TN", "D1", "Men", "Football", "https://my.armssoftware.com/arms/public/questionnaire/06b491eb33e7"],
  ["Presbyterian College", "SC", "D1", "Men", "Football", "https://my.armssoftware.com/arms/public/questionnaire/5c3fdd452d5d"],
  ["William & Mary", "VA", "D1", "Men", "Football", "https://college.jumpforward.com/questionnaire.aspx?iid=1702&sportid=18"],
  ["Butler University", "IN", "D1", "Men", "Football", "https://forms.office.com/pages/responsepage.aspx?id=PnO_9IQjYkmWnwNmQ55irH-fbFQfOHBFrnBSPJ0KwV9UQVc2TkVPSVU3WldMTElaT04wMVY4VllYSiQlQCN0PWcu"],
  ["Bethune-Cookman University", "FL", "D1", "Men", "Football", "https://bcuathletics.com/sb_output.aspx?form=18"],
  ["Assumption University", "MA", "D2", "Men", "Football", "https://questionnaires.armssoftware.com/b100ccaa730a"],
  ["Washburn University", "KS", "D2", "Men", "Football", "https://questionnaires.armssoftware.com/b5e330a389ab"],
  ["Frostburg State University", "MD", "D2", "Men", "Football", "https://questionnaires.armssoftware.com/210375186406"],
  ["University of Central Missouri", "MO", "D2", "Men", "Football", "https://questionnaires.armssoftware.com/759a9193936b"],
  ["Eastern New Mexico University", "NM", "D2", "Men", "Football", "https://questionnaires.armssoftware.com/4b093df9ac45"],
  ["Ashland University", "OH", "D2", "Men", "Football", "https://questionnaires.armssoftware.com/fb779b50b416"],
  // Same name as Shippensburg's basketball rows and its coach page (2026-12-04).
  ["Shippensburg University of Pennsylvania", "PA", "D2", "Men", "Football", "https://questionnaires.armssoftware.com/ac510ffd1962"],
  ["Shepherd University", "WV", "D2", "Men", "Football", "https://questionnaires.armssoftware.com/1df2f096dcf5"],
  ["Emory & Henry University", "VA", "D2", "Men", "Football", "https://my.armssoftware.com/arms/public/questionnaire/c878e030ab9a"],
  ["Southern Connecticut State University", "CT", "D2", "Men", "Football", "https://airtable.com/appdLVGpy1erlEOnj/shr7p71YjmzXYcGQn"],
  ["Erskine College", "SC", "D2", "Men", "Football", "https://forms.office.com/pages/responsepage.aspx?id=cbtxkK7DA0mXiiSDC3BIUiJfQyNSQiZGl5ocWduBAuFUMEFUVU8yWlRNSkZLTExTSFYxT1lFSDFCUC4u"],
  ["Roosevelt University", "IL", "D2", "Men", "Football", "https://rooseveltlakers.com/sb_output.aspx?form=3"],
  ["Minnesota State University Moorhead", "MN", "D2", "Men", "Football", "https://www.msumdragons.com/sb_output.aspx?form=24"],
  ["Truman State University", "MO", "D2", "Men", "Football", "https://connect.truman.edu/register/AthleticProspectQuestionnaire"],
  ["Southwestern Oklahoma State University", "OK", "D2", "Men", "Football", "https://swosuathletics.com/sb_output.aspx?form=4"],
  ["Virginia Union University", "VA", "D2", "Men", "Football", "https://vuusports.com/sb_output.aspx?form=3"],
  ["Bluefield State University", "WV", "D2", "Men", "Football", "https://gobstate.com/sb_output.aspx?form=3"],
  ["University of Redlands", "CA", "D3", "Men", "Football", "https://questionnaires.armssoftware.com/77e0fdcc7e6a"],
  ["Endicott College", "MA", "D3", "Men", "Football", "https://questionnaires.armssoftware.com/d08dc36b08a8"],
  ["Whitworth University", "WA", "D3", "Men", "Football", "https://questionnaires.armssoftware.com/7785b0d40b2a"],
  ["North Central College", "IL", "D3", "Men", "Football", "https://northcentralcardinals.com/sb_output.aspx?form=12"],
  ["North Park University", "IL", "D3", "Men", "Football", "https://npu.wufoo.com/forms/z1kg4z4r1ahuuiq/"],
  ["John Carroll University", "OH", "D3", "Men", "Football", "https://admission.jcu.edu/register/?id=645ec1ea-84e4-4435-a94a-45fca721e70e"],
  ["Case Western Reserve University", "OH", "D3", "Men", "Football", "https://athletics.case.edu/sports/2023/6/12/football-recruit-form.aspx"],
  ["Allegheny College", "PA", "D3", "Men", "Football", "https://alleghenygators.com/sports/2023/7/5/football-recruit-questionnaire.aspx"],
  ["Rose-Hulman Institute of Technology", "IN", "D3", "Men", "Football", "https://athletics.rose-hulman.edu/sports/2020/6/18/football-recruiting-form"],
  ["Middlebury College", "VT", "D3", "Men", "Football", "https://questionnaires.armssoftware.com/cacaccfbd9d5"],
  ["Trine University", "IN", "D3", "Men", "Football", "https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MTA3ODE=-7ybVgGzkB1E=&ptype=recruit"],
  ["Heidelberg University", "OH", "D3", "Men", "Football", "https://bergathletics.com/sports/2019/8/13/football-recruiting.aspx"],
  ["Salve Regina University", "RI", "D3", "Men", "Football", "https://salveathletics.com/sports/2024/7/19/salve-regina-university-prospect-form-football.aspx"],
  ["Gettysburg College", "PA", "D3", "Men", "Football", "https://questionnaires.armssoftware.com/b36edefb8d1d"],
  ["College of Wooster", "OH", "D3", "Men", "Football", "https://woosterathletics.com/sports/2025/6/25/football-prospective-scot-recruiting-form.aspx"],
  ["Aurora University", "IL", "D3", "Men", "Football", "https://athletics.aurora.edu/sb_output.aspx?frform=6&path=football"],
  ["Augsburg University", "MN", "D3", "Men", "Football", "https://athletics.augsburg.edu/sb_output.aspx?frform=5&path=football"],
  ["Hamline University", "MN", "D3", "Men", "Football", "https://hamlineathletics.com/sb_output.aspx?frform=3"],
  ["Marietta College", "OH", "D3", "Men", "Football", "https://pioneers.marietta.edu/sb_output.aspx?frform=1"],
  ["Washington & Jefferson College", "PA", "D3", "Men", "Football", "https://gopresidents.com/sb_output.aspx?frform=7&path=football"],
  ["Bluffton University", "OH", "D3", "Men", "Football", "https://blufftonbeavers.com/sports/fball/recruit-form-new"],
  ["Buena Vista University", "IA", "D3", "Men", "Football", "https://bvu.tfaforms.net/f/bvu-athletic-recruiting-form"],
  ["Concordia University Chicago", "IL", "D3", "Men", "Football", "https://engage.cuchicago.edu/register/?id=9122ea40-1851-4839-b01e-eda2f6fdfdbc"],
  ["Hanover College", "IN", "D3", "Men", "Football", "https://www.hanover.edu/athletics/men/football/recruitmentform"],
  ["Lycoming College", "PA", "D3", "Men", "Football", "https://gowarriors.lycoming.edu/register/football"],
  ["Gallaudet University", "DC", "D3", "Men", "Football", "https://apply.gallaudet.edu/register/UG_Athletics_Inquiry"],
  ["Wartburg College", "IA", "D3", "Men", "Football", "https://knights.wartburg.edu/register/?id=efb82c60-29b8-4352-9464-cde3341f4362"],
  ["Greenville University", "IL", "D3", "Men", "Football", "https://apply.greenville.edu/register/?id=1ac37d1e-dc35-e91a-b762-634021a0918b"],
  ["Franklin College", "IN", "D3", "Men", "Football", "https://pursue.franklincollege.edu/register/?id=f4371d1e-bdd6-4dae-9b75-25d378dd575c"],
  ["Averett University", "VA", "D3", "Men", "Football", "https://averettcougars.com/sb_output.aspx?form=3"],
  ["Beloit College", "WI", "D3", "Men", "Football", "https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MzM2Mg==-dYnIo7zUJzE=&ptype=recruit"],
  ["Wisconsin Lutheran College", "WI", "D3", "Men", "Football", "https://admissions.wlc.edu/register/athlete"],
  ["Valley City State University", "ND", "NAIA", "Men", "Football", "https://vcsuvikings.com/sports/2023/1/26/8893_133192469594697361.aspx"],
  ["Indiana Wesleyan University", "IN", "NAIA", "Men", "Football", "https://forms.office.com/r/EXNq4dYvwZ"],
  ["Dodge City Community College", "KS", "JUCO", "Men", "Football", "https://goconqs.com/sb_output.aspx?form=22"],
  ["Highland Community College", "KS", "JUCO", "Men", "Football", "https://scottieathletics.com/sb_output.aspx?form=3"],
  ["Coahoma Community College", "MS", "JUCO", "Men", "Football", "https://coahomasports.com/sb_output.aspx?form=3"],
  ["Hinds Community College", "MS", "JUCO", "Men", "Football", "https://sports.hindscc.edu/sb_output.aspx?form=27"],
  ["Jones College", "MS", "JUCO", "Men", "Football", "https://jcbobcats.com/sb_output.aspx?form=3"],
  ["Northwest Mississippi Community College", "MS", "JUCO", "Men", "Football", "https://nwccrangers.com/sb_output.aspx?form=3"],
  ["Nassau Community College", "NY", "JUCO", "Men", "Football", "https://nassaulions.com/sb_output.aspx?form=3"],
  ["Snow College", "UT", "JUCO", "Men", "Football", "https://snowbadgers.com/sb_output.aspx?form=3"],
  ["Florida Memorial University", "FL", "NAIA", "Men", "Football", "https://athletics.fmu.edu/sb_output.aspx?form=3"],
  ["Warner University", "FL", "NAIA", "Men", "Football", "https://apply.warner.edu/register/?id=cc449ecf-bd41-4c15-8f07-73316e150e76"],
  ["Marian University", "IN", "NAIA", "Men", "Football", "https://muknights.com/sb_output.aspx?form=3"],
  ["University of Pikeville", "KY", "NAIA", "Men", "Football", "https://upikebears.com/sb_output.aspx?form=3"],
  ["University of Saint Mary", "KS", "NAIA", "Men", "Football", "https://next.stmary.edu/register/recruits"],
  ["William Woods University", "MO", "NAIA", "Men", "Football", "https://wwuowls.com/sb_output.aspx?form=3"],
  ["University of the Cumberlands", "KY", "NAIA", "Men", "Football", "https://cumberlandspatriots.com/sb_output.aspx?form=3"],
  ["Cumberland University", "TN", "NAIA", "Men", "Football", "https://gocumberlandathletics.com/sb_output.aspx?form=3"],
  ["Mount Marty University", "SD", "NAIA", "Men", "Football", "https://admission.mountmarty.edu/register/?id=ecaa4a15-2ef7-4fb6-9c8b-04a5945361d8"],

  // Football push, part three, 2026-12-02: junior colleges. Their sites were
  // missing from the staff directory, so each athletics site was found by web
  // search and confirmed by its own site name before searching it (103 sites).
  // Same reading rule as parts one and two. California notes: CCCAA colleges
  // may only recruit inside their own area, so Sacramento City's "Form C" (the
  // out-of-area contact record) was left out as not a questionnaire. Santa
  // Ana's two football Google forms are deleted or closed, Bakersfield, Ventura
  // and Modesto general forms offer no football choice, and 13 colleges on
  // *.prestosports.com sit behind a bot check that blocks reading them.
  ["Ellsworth Community College", "IA", "JUCO", "Men", "Football", "https://eccathletics.com/recruits/football__questionnaire"],
  ["Iowa Central Community College", "IA", "JUCO", "Men", "Football", "https://questionnaires.armssoftware.com/02bff358ed8d"],
  ["Iowa Western Community College", "IA", "JUCO", "Men", "Football", "https://college.jumpforward.com/questionnaire.aspx?iid=428&sportid=54"],
  ["Butler Community College", "KS", "JUCO", "Men", "Football", "https://college.jumpforward.com/questionnaire.aspx?iid=517&sportid=54"],
  ["Coffeyville Community College", "KS", "JUCO", "Men", "Football", "https://cccredravens.wufoo.com/forms/z1q0snbi1t7ztgy/"],
  ["Garden City Community College", "KS", "JUCO", "Men", "Football", "https://gobroncbusters.com/information/Football-recruit"],
  ["Rochester Community and Technical College", "MN", "JUCO", "Men", "Football", "https://forms.office.com/r/N49NjWjtEm"],
  ["Holmes Community College", "MS", "JUCO", "Men", "Football", "https://www.holmesathletics.com/athletics/recruiting/football/recruiting_form"],
  ["Itawamba Community College", "MS", "JUCO", "Men", "Football", "https://www.letsgoicc.com/recruits/footballquestionnaire"],
  ["Northeast Mississippi Community College", "MS", "JUCO", "Men", "Football", "https://www.nemccathletics.com/athletics/footballform"],
  ["Sussex County Community College", "NJ", "JUCO", "Men", "Football", "https://www.sussexskylanders.com/information/Get_Recruited_form_football"],
  ["New Mexico Military Institute", "NM", "JUCO", "Men", "Football", "https://www.nmmiathletics.com/sports/fball/recruits-football"],
  ["Hudson Valley Community College", "NY", "JUCO", "Men", "Football", "https://hvccathletics.com/sports/fball/Football_Recruiting_Form"],
  ["Cisco College", "TX", "JUCO", "Men", "Football", "https://wranglersports.net/Football_Recruit_Questionnaire"],
  ["Allan Hancock College", "CA", "JUCO", "Men", "Football", "https://athletics.hancockcollege.edu/recruits/first_contact_form"],
  ["Antelope Valley College", "CA", "JUCO", "Men", "Football", "https://www.avc.edu/academics/hs/athleterecruitment"],
  ["Cerritos College", "CA", "JUCO", "Men", "Football", "https://cerritosfalcons.com/sports/fball/Football_Questionnaire"],
  ["Citrus College", "CA", "JUCO", "Men", "Football", "https://citrusowls.com/recruits/recruitmentform"],
  ["Coalinga College", "CA", "JUCO", "Men", "Football", "https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MTUxODY=-zxmtGVQel5I=&ptype=recruit"],
  ["College of San Mateo", "CA", "JUCO", "Men", "Football", "https://sanmateo.collegewarroom.com/Recruit/Me/JCFootball/Questionnaire"],
  ["College of the Sequoias", "CA", "JUCO", "Men", "Football", "https://cosgiants.com/recruits/Prospective_Student_Athletic"],
  ["College of the Siskiyous", "CA", "JUCO", "Men", "Football", "https://forms.office.com/r/YHCp5kGckS"],
  ["Compton College", "CA", "JUCO", "Men", "Football", "https://comptoncollegeathletics.com/recruits/Prospective_SA-s"],
  ["Feather River College", "CA", "JUCO", "Men", "Football", "https://athletics.frc.edu/general/Recruiting_Questionnaire"],
  ["Foothill College", "CA", "JUCO", "Men", "Football", "https://foothillowls.com/information/Recruiting_Questionnaire"],
  ["Long Beach City College", "CA", "JUCO", "Men", "Football", "https://questionnaires.armssoftware.com/397fa098d8bc"],
  ["Los Angeles Southwest College", "CA", "JUCO", "Men", "Football", "https://athletics.lasc.edu/sports/fball/recruit_form"],
  ["Pasadena City College", "CA", "JUCO", "Men", "Football", "https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MjMyNDU=-CefKHDIq9OA=&ptype=recruit"],
  ["Reedley College", "CA", "JUCO", "Men", "Football", "https://www.rctigers.com/recruits/football"],
  ["San Diego Mesa College", "CA", "JUCO", "Men", "Football", "https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MTE0NjQ=-k6X2pLI+mOI=&ptype=recruit"],
  ["San Jose City College", "CA", "JUCO", "Men", "Football", "https://sjccjaguars.com/information/Recruiting/Football"],
  ["Santa Barbara City College", "CA", "JUCO", "Men", "Football", "https://sbccvaqueros.com/sports/fball/football_recruit_form"],
  ["Yuba College", "CA", "JUCO", "Men", "Football", "http://college.captainu.com/yuba-community-college-men-s-football/mens/football/questionnaire"],

  // Football push, part four, 2026-12-02: the California junior colleges whose
  // athletics sites are hosted at *.prestosports.com behind a Cloudflare check
  // that headless Chrome cannot pass. Read in the desktop browser pane, which
  // can; each site's own domain came from its og:url and is used where it
  // renders (Mt. San Jacinto has none). Mt. SAC and City College of San
  // Francisco route football recruits to FieldLevel profiles only, so they have
  // no public questionnaire to list.
  ["Butte College", "CA", "JUCO", "Men", "Football", "https://www.frontrush.com/FR_Web_App/Player/PlayerSubmit.aspx?sid=MTkwNjg=-uCX/zKhr05M=&ptype=recruit"],
  ["De Anza College", "CA", "JUCO", "Men", "Football", "https://deanzasports.com/sports/recruiting_form_football"],
  ["Fresno City College", "CA", "JUCO", "Men", "Football", "https://fccrams.com/information/recruits/forms/Mens_Football_Prospective_Athletes_Form"],
  ["Gavilan College", "CA", "JUCO", "Men", "Football", "https://www.gavilanrams.com/recruits/prospective_sa_form"],
  ["Glendale Community College", "CA", "JUCO", "Men", "Football", "https://www.gccathletics.com/sports/fball/GCC_Football_Recruiting_Form"],
  ["Grossmont College", "CA", "JUCO", "Men", "Football", "https://www.grossmontgriffins.com/information/Recruiting-Form"],
  ["Los Angeles Pierce College", "CA", "JUCO", "Men", "Football", "https://www.lapcbrahmas.com/sports/recruits"],
  ["Mt. San Jacinto College", "CA", "JUCO", "Men", "Football", "https://msjc.prestosports.com/sports/fball/Recruit_Me"],
  ["Palomar College", "CA", "JUCO", "Men", "Football", "https://palomarathletics.com/information/join-the-palomar-team"],
  ["San Bernardino Valley College", "CA", "JUCO", "Men", "Football", "https://sbvcathletics.com/sports/fball/Football_Recruit_Forms"],
  ["West Los Angeles College", "CA", "JUCO", "Men", "Football", "https://www.westlacollegeathletics.com/information/sa_interest"],
  // Basketball push, part one, 2026-12-02: Division I programs missing a men's
  // or women's basketball form, found by searching each athletics site. Kept:
  // forms whose own heading names the school and team, JumpForward forms
  // (sport 15 is men's basketball and 3 is women's, read from each form's own
  // welcome line) and general prospect forms whose own sport menu lists the
  // team. Rejected: alumni questionnaires (Dayton, West Georgia), prospectus
  // documents (Louisville, St. John's), a sports information bio form (Green
  // Bay), pages with no form (Bradley, North Texas) and three wrong-school
  // matches from the staff directory: Cornell University, Northwestern
  // University and Murray State University had picked up Cornell College,
  // Northwestern College and Murray State College.
  ["Alabama A&M University", "AL", "D1", "Both", "Basketball", "https://aamusports.com/sb_output.aspx?form=3"],
  ["University of Alabama at Birmingham", "AL", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=1683&sportid=3"],
  ["University of North Alabama", "AL", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/b8a21bf3f539"],
  ["University of South Alabama", "AL", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/c32b2a39080e"],
  ["California Baptist University", "CA", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/78b2645079c5"],
  ["California State University, Sacramento", "CA", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/57f3d01b275d"],
  ["California State University, Sacramento", "CA", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/d099974a50b1"],
  ["San Diego State University", "CA", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/a7f7d63d5b2c"],
  ["San Diego State University", "CA", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/c15d3315956f"],
  ["Stanford University", "CA", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/dcfec4a5a96e"],
  ["University of California, Los Angeles", "CA", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/0289c7c3460d"],
  ["University of California, Los Angeles", "CA", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/9cae51093a2a"],
  ["University of California, Riverside", "CA", "D1", "Women", "Basketball", "https://gohighlanders.com/sb_output.aspx?form=9"],
  ["University of California, San Diego", "CA", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/2cfbe5a5decc"],
  ["University of California, San Diego", "CA", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/25"],
  ["University of California, Santa Barbara", "CA", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/a56189a1cc1f"],
  ["University of the Pacific", "CA", "D1", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/5464a00b1be9"],
  ["University of the Pacific", "CA", "D1", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/899900c5465d"],
  ["Central Connecticut State University", "CT", "D1", "Women", "Basketball", "http://college.jumpforward.com/questionnaire.aspx?iid=1569&sportid=3"],
  ["Fairfield University", "CT", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/6b49da0f883e"],
  ["American University", "DC", "D1", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=1674&sportid=15"],
  ["American University", "DC", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=1674&sportid=3"],
  ["George Washington University", "DC", "D1", "Women", "Basketball", "https://dashboard.motionsports.io/rf?id=26250077-5388-4b2b-8209-588ff7d532be"],
  ["Howard University", "DC", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/16fdea278b01"],
  ["Bethune-Cookman University", "FL", "D1", "Both", "Basketball", "https://bcuathletics.com/sb_output.aspx?form=18"],
  ["Florida Gulf Coast University", "FL", "D1", "Women", "Basketball", "https://fgcuathletics.com/sb_output.aspx?form=10"],
  ["Stetson University", "FL", "D1", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/3f376ff3cedb"],
  ["Stetson University", "FL", "D1", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/96914faac25d"],
  ["Georgia Southern University", "GA", "D1", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/58ce4acdb997"],
  ["Kennesaw State University", "GA", "D1", "Women", "Basketball", "http://college.jumpforward.com/questionnaire.aspx?iid=394&sportid=3"],
  ["University of West Georgia", "GA", "D1", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/c755e388869d"],
  ["University of Hawaii at Manoa", "HI", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/7665b7418cc7"],
  ["University of Hawaii at Manoa", "HI", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/087736cc3705"],
  ["Drake University", "IA", "D1", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/e08795b402ea"],
  ["Chicago State University", "IL", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/0b28850adc0d"],
  ["Chicago State University", "IL", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/91634c8b7f9e"],
  ["Illinois State University", "IL", "D1", "Men", "Basketball", "http://college.jumpforward.com/questionnaire.aspx?iid=354&sportid=15"],
  ["Northern Illinois University", "IL", "D1", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/27347a68532a"],
  ["Southern Illinois University Edwardsville", "IL", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/e8008e14924d"],
  ["Southern Illinois University Edwardsville", "IL", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/b5a0a6c1ca4f"],
  ["University of Illinois Chicago", "IL", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/150e63e893c0"],
  ["Butler University", "IN", "D1", "Both", "Basketball", "https://adm.butler.edu/register/athleticinterest"],
  ["Indiana State University", "IN", "D1", "Women", "Basketball", "https://gosycamores.com/sb_output.aspx?form=7"],
  ["IU Indianapolis", "IN", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/8b560ac9e905"],
  ["Valparaiso University", "IN", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/e55ebd418d0f"],
  ["Valparaiso University", "IN", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/6d70f9ed6ac0"],
  ["Kansas State University", "KS", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=419&sportid=3"],
  ["Bellarmine University", "KY", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/b89e00e19767"],
  ["Bellarmine University", "KY", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/bcbbf00e1e3f"],
  ["Morehead State University", "KY", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/770c49dc9edb"],
  ["Morehead State University", "KY", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/a4c9429eaa4d"],
  ["Southeastern Louisiana University", "LA", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/475b42e8cbfc"],
  ["College of the Holy Cross", "MA", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/238f5e8c271c"],
  ["College of the Holy Cross", "MA", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/283fd9fb9cd9"],
  ["Northeastern University", "MA", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/f831c45c2495"],
  ["Northeastern University", "MA", "D1", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/5fac65a1c5c2"],
  ["Stonehill College", "MA", "D1", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/4bc112631328"],
  ["University of Massachusetts Lowell", "MA", "D1", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/80105286d75f"],
  ["Loyola University Maryland", "MD", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/4bb215d23e3b"],
  ["Towson University", "MD", "D1", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/f67d2c888de5"],
  ["University of Maryland Eastern Shore", "MD", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/c9e1f67d9b95"],
  ["Central Michigan University", "MI", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/9b1cd6a9e460"],
  ["Central Michigan University", "MI", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/4c2ce9a091cf"],
  ["Oakland University", "MI", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/9b89d03b092e"],
  ["Western Michigan University", "MI", "D1", "Women", "Basketball", "http://college.jumpforward.com/questionnaire.aspx?iid=1696&sportid=3"],
  ["Saint Louis University", "MO", "D1", "Women", "Basketball", "http://college.jumpforward.com/questionnaire.aspx?iid=1740&sportid=3"],
  ["Southeast Missouri State University", "MO", "D1", "Women", "Basketball", "http://college.jumpforward.com/questionnaire.aspx?iid=315&sportid=3"],
  ["Jackson State University", "MS", "D1", "Both", "Basketball", "https://gojsutigers.com/sb_output.aspx?form=3"],
  ["University of Montana", "MT", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/164bc7e58672"],
  ["Appalachian State University", "NC", "D1", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/c2fb31344243"],
  ["Campbell University", "NC", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/c1c1093110e5"],
  ["Campbell University", "NC", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/dea4ea484dec"],
  ["East Carolina University", "NC", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/d6746ead16d9"],
  ["East Carolina University", "NC", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/837b0795063e"],
  ["High Point University", "NC", "D1", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/096c83463a7e"],
  ["High Point University", "NC", "D1", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/f3ccaf8d2d75"],
  ["North Carolina A&T State University", "NC", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/2c1c71479ea5"],
  ["North Carolina A&T State University", "NC", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/3fbdf63fc311"],
  ["North Carolina Central University", "NC", "D1", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/3daca0a776a0"],
  ["North Carolina Central University", "NC", "D1", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/e4184bf4d553"],
  ["Queens University of Charlotte", "NC", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/920eb41085e8"],
  ["University of North Carolina Asheville", "NC", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/4b96889d4472"],
  ["Western Carolina University", "NC", "D1", "Both", "Basketball", "https://catamountsports.com/sb_output.aspx?form=5"],
  ["Fairleigh Dickinson University", "NJ", "D1", "Women", "Basketball", "http://college.jumpforward.com/questionnaire.aspx?iid=475&sportid=3"],
  ["Monmouth University", "NJ", "D1", "Men", "Basketball", "https://monmouthhawks.com/sb_output.aspx?form=4"],
  ["Monmouth University", "NJ", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=518&sportid=3"],
  ["New Jersey Institute of Technology", "NJ", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/0f9cbeef2d52"],
  ["University of Nevada, Las Vegas", "NV", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/5488423027f5"],
  ["University of Nevada, Las Vegas", "NV", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/4c478c4176a7"],
  ["Binghamton University", "NY", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/b5bcd10d401a"],
  ["Colgate University", "NY", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/6bb788711003"],
  ["Fordham University", "NY", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/ad15e1c43488"],
  ["Fordham University", "NY", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/fb1bd31cc189"],
  ["Hofstra University", "NY", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/b1450bdb2147"],
  ["Hofstra University", "NY", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/3151da7d3ec5"],
  ["Iona University", "NY", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/5ccadcd97f89"],
  ["Iona University", "NY", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/7dc3ef6fd123"],
  ["Le Moyne College", "NY", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/271fd5b50d30"],
  ["Le Moyne College", "NY", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/fa1b7143fb9f"],
  ["Long Island University", "NY", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/254c273c8d5e"],
  ["Long Island University", "NY", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/d6e17cc3c4db"],
  ["Marist University", "NY", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/ded2bded22d3?DB_OEM_ID=27700"],
  ["Niagara University", "NY", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/fc8d5a6e6840"],
  ["St. Bonaventure University", "NY", "D1", "Men", "Basketball", "http://college.jumpforward.com/questionnaire.aspx?iid=558&sportid=15"],
  ["Stony Brook University", "NY", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/f4929c7d4c3f"],
  ["Stony Brook University", "NY", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/61d09b826b08"],
  ["Wagner College", "NY", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/65ac9be00e99"],
  ["Bowling Green State University", "OH", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/07f6a3d56097"],
  ["Cleveland State University", "OH", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/e99b1a278261"],
  ["University of Dayton", "OH", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/992fd502903b"],
  ["Wright State University", "OH", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/f4fd18c19c12"],
  ["Youngstown State University", "OH", "D1", "Men", "Basketball", "https://ysusports.com/sb_output.aspx?form=5"],
  ["Youngstown State University", "OH", "D1", "Women", "Basketball", "https://ysusports.com/sb_output.aspx?form=8"],
  ["University of Tulsa", "OK", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/d4c06b0d3bf1"],
  ["University of Tulsa", "OK", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/182839373bf3"],
  ["Bucknell University", "PA", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/4adf7521bf49"],
  ["Bucknell University", "PA", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/e4603f32b333"],
  ["Drexel University", "PA", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/6606a613668a"],
  ["Duquesne University", "PA", "D1", "Both", "Basketball", "https://goduquesne.com/sb_output.aspx?form=3"],
  ["La Salle University", "PA", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/23222da9d293"],
  ["La Salle University", "PA", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/299f20457642"],
  ["Lafayette College", "PA", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/fa5e401072aa"],
  ["Lehigh University", "PA", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/d99554bf436a"],
  ["Lehigh University", "PA", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/5960465f9f5c"],
  ["Saint Francis University", "PA", "D1", "Men", "Basketball", "http://college.jumpforward.com/questionnaire.aspx?iid=363&sportid=15"],
  ["Saint Francis University", "PA", "D1", "Women", "Basketball", "http://college.jumpforward.com/questionnaire.aspx?iid=363&sportid=3"],
  ["Saint Joseph's University", "PA", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/8557b0a1f399?SPID=127360&SPSID=750595"],
  ["Saint Joseph's University", "PA", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/a59d81b7454a?SPID=127361&SPSID=750597"],
  ["University of Pittsburgh", "PA", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/973cd68096af"],
  ["University of Pittsburgh", "PA", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/cfda295016b9"],
  ["Villanova University", "PA", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/6c2ff9756d52"],
  ["Bryant University", "RI", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/a25852755bb2"],
  ["Bryant University", "RI", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/0313bd56390b"],
  ["Furman University", "SC", "D1", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/8f07d0312bba"],
  ["Furman University", "SC", "D1", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/68815c4f2be1"],
  ["Wofford College", "SC", "D1", "Men", "Basketball", "http://college.jumpforward.com/questionnaire.aspx?iid=356&sportid=15"],
  ["Wofford College", "SC", "D1", "Women", "Basketball", "http://college.jumpforward.com/questionnaire.aspx?iid=356&sportid=3"],
  ["University of South Dakota", "SD", "D1", "Women", "Basketball", "http://college.jumpforward.com/questionnaire.aspx?iid=453&sportid=3"],
  ["Austin Peay State University", "TN", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/9b5e8fcb8fd8"],
  ["Middle Tennessee State University", "TN", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/2f8414c1ff61"],
  ["University of Tennessee at Martin", "TN", "D1", "Both", "Basketball", "https://utmsports.com/sb_output.aspx?form=3"],
  ["Lamar University", "TX", "D1", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/26ccaf09f4c6"],
  ["Lamar University", "TX", "D1", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/1249e2fa7007"],
  ["Prairie View A&M University", "TX", "D1", "Men", "Basketball", "https://pvpanthers.com/sb_output.aspx?form=91"],
  ["Prairie View A&M University", "TX", "D1", "Women", "Basketball", "https://pvpanthers.com/sb_output.aspx?form=92"],
  ["Sam Houston State University", "TX", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/d3fb0a3f1b25"],
  ["Southern Methodist University", "TX", "D1", "Men", "Basketball", "http://college.jumpforward.com/questionnaire.aspx?iid=327&sportid=15"],
  ["Tarleton State University", "TX", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/dcdd3e20f324"],
  ["Tarleton State University", "TX", "D1", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/c6b805f91614"],
  ["University of Houston", "TX", "D1", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/056c8cb9eecd"],
  ["University of Houston", "TX", "D1", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/b462967215d0"],
  ["University of Texas at Arlington", "TX", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=551&sportid=3"],
  ["University of Texas Rio Grande Valley", "TX", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/9558be31932b"],
  ["University of Texas Rio Grande Valley", "TX", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/d5c499c15aff"],
  ["University of the Incarnate Word", "TX", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/9644d77dfd96"],
  ["University of Utah", "UT", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/f03930ae078c"],
  ["University of Utah", "UT", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/227c566c871d"],
  ["Utah Tech University", "UT", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/f6ab1c1c0c55"],
  ["Utah Tech University", "UT", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/a2c489fd7896"],
  ["George Mason University", "VA", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/ecbe3d2febd2?DB_OEM_ID=25200"],
  ["George Mason University", "VA", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/4411b8c3d7ca?DB_OEM_ID=25200"],
  ["Hampton University", "VA", "D1", "Both", "Basketball", "https://hamptonpirates.com/sb_output.aspx?form=3"],
  ["James Madison University", "VA", "D1", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/4b2564298aff"],
  ["James Madison University", "VA", "D1", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/588d8e11b882"],
  ["Liberty University", "VA", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/5b37adf7ea00"],
  ["Liberty University", "VA", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/afb5178158d9"],
  ["Longwood University", "VA", "D1", "Men", "Basketball", "https://longwoodlancers.com/sb_output.aspx?form=3"],
  ["Longwood University", "VA", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/79b66828c554"],
  ["Radford University", "VA", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/30e5835889d0"],
  ["Radford University", "VA", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/385c790dc9f7"],
  ["Virginia Military Institute", "VA", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/0ccc1214b0e9"],
  ["University of Vermont", "VT", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/a57f1b8169f2"],
  ["Eastern Washington University", "WA", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/4780aa495744"],
  ["Eastern Washington University", "WA", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/05c49c935a84"],
  ["Seattle University", "WA", "D1", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=1735&sportid=15"],
  ["Seattle University", "WA", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=1735&sportid=3"],
  ["Marquette University", "WI", "D1", "Women", "Basketball", "https://gomarquette.com/sb_output.aspx?form=1044"],
  ["University of Wisconsin", "WI", "D1", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/2d7e434a0abd"],
  ["University of Wisconsin", "WI", "D1", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/9e300e2fc5d8"],
  ["University of Wisconsin-Green Bay", "WI", "D1", "Women", "Basketball", "http://college.jumpforward.com/questionnaire.aspx?iid=546&sportid=3"],
  // Basketball push, part two, 2026-12-03. Division I follow-ups: colleges whose
  // first search used the wrong site (Cornell, Murray State) or found nothing, now
  // searched on their own athletics sites, plus forms found by hand (Florida A&M,
  // The Citadel). Kept only forms whose heading names the school and the team;
  // Northwestern State's "Demon Basketball" form is the men's team (the women are
  // the Lady Demons). Also JumpForward forms at colleges that already list other
  // sports on JumpForward, kept only where the form's welcome line names men's
  // (sport 15) or women's (sport 3) basketball. Left out: Long Beach State and
  // Columbia (already listed under their short names), Michigan men's, Rhode
  // Island men's and Florida A&M women's (no form found).
  ["Samford University", "AL", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=1582&sportid=3"],
  ["University of Alabama at Birmingham", "AL", "D1", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=1683&sportid=15"],
  ["University of Arizona", "AZ", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=375&sportid=3"],
  ["San Jose State University", "CA", "D1", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=533&sportid=15"],
  ["Florida A&M University", "FL", "D1", "Men", "Basketball", "https://famuathletics.com/sb_output.aspx?form=7"],
  ["Florida International University", "FL", "D1", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=376&sportid=15"],
  ["Florida International University", "FL", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=376&sportid=3"],
  ["University of Central Florida", "FL", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=382&sportid=3"],
  ["Kennesaw State University", "GA", "D1", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=394&sportid=15"],
  ["Mercer University", "GA", "D1", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=500&sportid=15"],
  ["University of Northern Iowa", "IA", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=537&sportid=3"],
  ["University of Idaho", "ID", "D1", "Men", "Basketball", "https://govandals.com/sb_output.aspx?form=4"],
  ["University of Idaho", "ID", "D1", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=441&sportid=15"],
  ["University of Idaho", "ID", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=441&sportid=3"],
  ["Indiana University Bloomington", "IN", "D1", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=436&sportid=15"],
  ["Purdue University", "IN", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=1670&sportid=3"],
  ["Kansas State University", "KS", "D1", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=419&sportid=15"],
  ["Eastern Kentucky University", "KY", "D1", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=1637&sportid=15"],
  ["Eastern Kentucky University", "KY", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=1637&sportid=3"],
  ["Murray State University", "KY", "D1", "Men", "Basketball", "https://goracers.com/sb_output.aspx?form=16"],
  ["Murray State University", "KY", "D1", "Women", "Basketball", "https://goracers.com/sb_output.aspx?form=9"],
  ["Northwestern State University", "LA", "D1", "Men", "Basketball", "https://nsudemons.com/sb_output.aspx?form=186"],
  ["Ferris State University", "MI", "D2", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=1771&sportid=15"],
  ["University of Missouri", "MO", "D1", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=341&sportid=15"],
  ["University of Missouri", "MO", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=341&sportid=3"],
  ["Fairleigh Dickinson University", "NJ", "D1", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=475&sportid=15"],
  ["University of New Mexico", "NM", "D1", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=425&sportid=15"],
  ["University of New Mexico", "NM", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=425&sportid=3"],
  ["Cornell University", "NY", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/94187b83a4a2"],
  ["Cornell University", "NY", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/02b023a37961"],
  ["St. Bonaventure University", "NY", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=558&sportid=3"],
  ["St. John's University", "NY", "D1", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=413&sportid=15"],
  ["St. John's University", "NY", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=413&sportid=3"],
  ["University at Buffalo", "NY", "D1", "Men", "Basketball", "https://questionnaires.armssoftware.com/a1a7566f4a17"],
  ["University at Buffalo", "NY", "D1", "Women", "Basketball", "https://questionnaires.armssoftware.com/2317da0b2406"],
  ["Ohio University", "OH", "D1", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=401&sportid=15"],
  ["Ohio University", "OH", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=401&sportid=3"],
  ["University of Cincinnati", "OH", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=379&sportid=3"],
  ["The Citadel", "SC", "D1", "Men", "Basketball", "https://citadelsports.com/sb_output.aspx?form=212"],
  ["University of Memphis", "TN", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=569&sportid=3"],
  ["Southern Methodist University", "TX", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=327&sportid=3"],
  ["Texas Christian University", "TX", "D1", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=1677&sportid=15"],
  ["West Texas A & M University", "TX", "D2", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=418&sportid=15"],
  ["West Texas A & M University", "TX", "D2", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=418&sportid=3"],
  ["University of Wisconsin-Whitewater", "WI", "D3", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=1616&sportid=3"],
  ["West Virginia University", "WV", "D1", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=1599&sportid=15"],
  ["University of Wyoming", "WY", "D1", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=556&sportid=3"],
  // Basketball push, part three, 2026-12-03: junior colleges, searched on the
  // athletics sites listed in the NJCAA directory. This block holds only forms
  // whose own heading names the college and the men's or women's team (South
  // Plains "Texan" and Roane State "Raiders" are the men; "Lady Texan" and "Lady
  // Raiders" the women). Rejected: an Adobe Spark info page (Allan Hancock), a
  // facilities page (Weatherford), pages with no real form (Scottsdale, Western
  // Nebraska men's), forms that do not say men's or women's (College of DuPage,
  // Bryant & Stratton Virginia) and colleges whose search used another college's
  // site (Florida State College at Jacksonville, Howard College, Davidson-Davie).
  // General prospect forms that list many sports wait for a separate check.
  ["Chandler-Gilbert Community College", "AZ", "JUCO", "Women", "Basketball", "https://cgccathletics.com/sports/mbkb/Recruitment_Form"],
  ["Mesa Community College", "AZ", "JUCO", "Men", "Basketball", "https://mesatbirdsports.com/sports/mbkb/recruit"],
  ["Mesa Community College", "AZ", "JUCO", "Women", "Basketball", "https://mesatbirdsports.com/sports/wbkb/recruit"],
  ["Phoenix College", "AZ", "JUCO", "Men", "Basketball", "https://pcbearsathletics.com/sports/mbkb/recruitment"],
  ["Phoenix College", "AZ", "JUCO", "Women", "Basketball", "https://pcbearsathletics.com/sports/wbkb/recruitment"],
  ["Cerritos College", "CA", "JUCO", "Men", "Basketball", "https://cerritosfalcons.com/sports/mbkb/Men-s_Basketball_Questionnaire"],
  ["Cerritos College", "CA", "JUCO", "Women", "Basketball", "https://cerritosfalcons.com/sports/wbkb/Women-s_Basketball_Questionnaire"],
  ["Foothill College", "CA", "JUCO", "Men", "Basketball", "https://foothillowls.com/sports/mbkb/Recruiting_Questionnaire"],
  ["Los Angeles Southwest College", "CA", "JUCO", "Men", "Basketball", "https://athletics.lasc.edu/sports/mbkb/recruit_form"],
  ["Los Angeles Southwest College", "CA", "JUCO", "Women", "Basketball", "https://athletics.lasc.edu/sports/wbkb/recruit_form"],
  ["San Jose City College", "CA", "JUCO", "Men", "Basketball", "https://sjccjaguars.com/information/Recruiting/MBB"],
  ["San Jose City College", "CA", "JUCO", "Women", "Basketball", "https://sjccjaguars.com/information/Recruiting/WBB"],
  ["Santa Barbara City College", "CA", "JUCO", "Men", "Basketball", "https://sbccvaqueros.com/sports/mbkb/men_bkb_recruit_form_4_11_2015"],
  ["Santa Barbara City College", "CA", "JUCO", "Women", "Basketball", "https://sbccvaqueros.com/sports/wbkb/women_bkb_recruit_form"],
  ["Northeastern Junior College", "CO", "JUCO", "Men", "Basketball", "http://www.gonjc.com/x/rh6et"],
  ["Northeastern Junior College", "CO", "JUCO", "Women", "Basketball", "http://www.gonjc.com/x/ojrz8"],
  ["Otero College", "CO", "JUCO", "Men", "Basketball", "https://www.oterorattlers.com/sports/mbkb/prospective_athlete"],
  ["Otero College", "CO", "JUCO", "Women", "Basketball", "https://www.oterorattlers.com/sports/wbkb/prospective_athlete"],
  ["Florida SouthWestern State College", "FL", "JUCO", "Women", "Basketball", "https://www.fswbucs.com/sports/wbkb/Women-s_Basketball_Recruit_Form"],
  ["Des Moines Area Community College", "IA", "JUCO", "Men", "Basketball", "https://www.dmaccbears.com/information/MBB_Recruit"],
  ["Des Moines Area Community College", "IA", "JUCO", "Women", "Basketball", "https://www.dmaccbears.com/information/WBB_Recruit"],
  ["Kirkwood Community College", "IA", "JUCO", "Men", "Basketball", "https://www.kirkwoodeagles.com/information/men-s_basketball_recruiting_questionnaire#"],
  ["Kirkwood Community College", "IA", "JUCO", "Women", "Basketball", "https://www.kirkwoodeagles.com/information/women-s_basketball_recruiting_questionnaire#"],
  ["Southwestern Community College", "IA", "JUCO", "Men", "Basketball", "https://www.southwesternspartans.com/sports/mbkb/recruit-me"],
  ["Southwestern Community College", "IA", "JUCO", "Women", "Basketball", "https://www.southwesternspartans.com/sports/wbkb/recruit-me"],
  ["Black Hawk College", "IL", "JUCO", "Men", "Basketball", "https://bhc.edu/athletics/mens-basketball/mens-basketball-recruitment-form/"],
  ["Black Hawk College", "IL", "JUCO", "Women", "Basketball", "https://bhc.edu/athletics/womens-basketball/womens-basketball-recruitment-form/"],
  ["Elgin Community College", "IL", "JUCO", "Men", "Basketball", "https://elginspartans.com/information/Men-s_Basketball_Recruiting_Form"],
  ["Highland Community College", "IL", "JUCO", "Men", "Basketball", "https://scottieathletics.com/sb_output.aspx?form=4"],
  ["Highland Community College", "IL", "JUCO", "Women", "Basketball", "https://scottieathletics.com/sb_output.aspx?form=7"],
  ["Kankakee Community College", "IL", "JUCO", "Men", "Basketball", "https://form.jotform.com/72495899814982"],
  ["Kankakee Community College", "IL", "JUCO", "Women", "Basketball", "https://form.jotform.com/72536200679963"],
  ["Kaskaskia College", "IL", "JUCO", "Men", "Basketball", "https://kaskaskiaathletics.com/recruits/Men-s_Basketball_Questionnaire"],
  ["Kaskaskia College", "IL", "JUCO", "Women", "Basketball", "https://kaskaskiaathletics.com/recruits/Women-s_Basketball_Questionnaire"],
  ["Kishwaukee College", "IL", "JUCO", "Men", "Basketball", "https://www.kishkougars.com/sports/mbkb/recruit_questionnaire-_mbb"],
  ["Kishwaukee College", "IL", "JUCO", "Women", "Basketball", "https://www.kishkougars.com/sports/wbkb/recruit_questionnaire-wbb"],
  ["Lincoln Trail College", "IL", "JUCO", "Men", "Basketball", "https://www.ltcathletics.com/Recruits/MensBasketball"],
  ["Lincoln Trail College", "IL", "JUCO", "Women", "Basketball", "https://www.ltcathletics.com/Recruits/Women-s_Basketball"],
  ["Shawnee Community College", "IL", "JUCO", "Women", "Basketball", "https://shawneecc.edu/athletics/womens-basketball/womens-basketball-recruitment-form/"],
  ["Wabash Valley College", "IL", "JUCO", "Women", "Basketball", "https://wvcwarriorathletics.com/sports/wbkb/Recruit_Questionaire"],
  ["Waubonsee Community College", "IL", "JUCO", "Men", "Basketball", "https://www.gochiefs.com/MBB_Questionnaire_copy"],
  ["Waubonsee Community College", "IL", "JUCO", "Women", "Basketball", "https://www.gochiefs.com/WBB_Questionnaire"],
  ["Allen County Community College", "KS", "JUCO", "Men", "Basketball", "https://www.allenreddevils.com/recruit_me/mbbquestionnaire"],
  ["Allen County Community College", "KS", "JUCO", "Women", "Basketball", "https://www.allenreddevils.com/recruit_me/wbbquestionnaire"],
  ["Barton County Community College", "KS", "JUCO", "Men", "Basketball", "https://www.bartonsports.com/sports/mbkb/mbkbquestionnaire"],
  ["Barton County Community College", "KS", "JUCO", "Women", "Basketball", "https://www.bartonsports.com/sports/wbkb/wbkbquestionnaire"],
  ["Cloud County Community College", "KS", "JUCO", "Men", "Basketball", "https://cloudtbirds.com/sb_output.aspx?form=12"],
  ["Cloud County Community College", "KS", "JUCO", "Women", "Basketball", "https://cloudtbirds.com/sb_output.aspx?form=11"],
  ["Colby Community College", "KS", "JUCO", "Women", "Basketball", "https://www.colbytrojans.com/sports/wbkb/Recruitment_Form"],
  ["Cowley County Community College", "KS", "JUCO", "Men", "Basketball", "https://cowleytigers.com/sports/mbkb/recruiting_form"],
  ["Cowley County Community College", "KS", "JUCO", "Women", "Basketball", "https://cowleytigers.com/sports/wbkb/recruiting_form"],
  ["Fort Scott Community College", "KS", "JUCO", "Men", "Basketball", "https://www.fsgreyhounds.com/sports/mbkb/questionnaire"],
  ["Fort Scott Community College", "KS", "JUCO", "Women", "Basketball", "https://www.fsgreyhounds.com/sports/wbkb/questionnaire"],
  ["Garden City Community College", "KS", "JUCO", "Women", "Basketball", "https://gobroncbusters.com/information/wball-recruiting"],
  ["Kansas City Kansas Community College", "KS", "JUCO", "Women", "Basketball", "https://bluedevils.kckcc.edu/sports/wbkb/recruiting_questionnaire"],
  ["Prince George's Community College", "MD", "JUCO", "Men", "Basketball", "https://www.pgccowls.com/athletics/recruit/Men_Basketball_Recruitment"],
  ["Prince George's Community College", "MD", "JUCO", "Women", "Basketball", "https://www.pgccowls.com/athletics/recruit/Women_Basketball_Recruitment"],
  ["Gogebic Community College", "MI", "JUCO", "Women", "Basketball", "https://gogebicsamsons.com/Women-s_Basketball_Recruit_Questionnaire"],
  ["Grand Rapids Community College", "MI", "JUCO", "Women", "Basketball", "https://grccraiders.com/sb_output.aspx?form=22"],
  ["Kellogg Community College", "MI", "JUCO", "Men", "Basketball", "https://kelloggbruins.com/Prospect_Forms/MBB"],
  ["Kellogg Community College", "MI", "JUCO", "Women", "Basketball", "https://kelloggbruins.com/Prospect_Forms/WBB"],
  ["Lansing Community College", "MI", "JUCO", "Men", "Basketball", "https://www.lccstars.com/sports/mbkb/Basketball_recruitment_form"],
  ["Montcalm Community College", "MI", "JUCO", "Men", "Basketball", "https://montcalmcenturions.com/landing/recruit_questionnaire/mbasketball_recruit"],
  ["Montcalm Community College", "MI", "JUCO", "Women", "Basketball", "https://montcalmcenturions.com/landing/recruit_questionnaire/wbasketball_recruit"],
  ["Anoka-Ramsey Community College", "MN", "JUCO", "Men", "Basketball", "https://www.arccgoldenrams.com/recruits/Men-s_Basketball"],
  ["Anoka-Ramsey Community College", "MN", "JUCO", "Women", "Basketball", "https://www.arccgoldenrams.com/recruits/Women-s_Basketball"],
  ["Northland Community and Technical College", "MN", "JUCO", "Men", "Basketball", "https://northlandpioneers.com/sb_output.aspx?form=8"],
  ["Northland Community and Technical College", "MN", "JUCO", "Women", "Basketball", "https://northlandpioneers.com/sb_output.aspx?form=7"],
  ["Crowder College", "MO", "JUCO", "Women", "Basketball", "https://forms.office.com/pages/responsepage.aspx?id=1B7wf1z2yEavzXpCUOQ40By1XUgi8XZMqGAMPVdJaFBUNUNBWEFEVE1aTUk1SE40TTNOVU9RVDY3Ty4u"],
  ["Holmes Community College", "MS", "JUCO", "Men", "Basketball", "https://www.holmesathletics.com/athletics/recruiting/m_basketball/recruiting_form"],
  ["Itawamba Community College", "MS", "JUCO", "Men", "Basketball", "https://letsgoicc.com/recruits/mensbballquestionnaire"],
  ["Itawamba Community College", "MS", "JUCO", "Women", "Basketball", "https://letsgoicc.com/recruits/womensbballquestionnaire"],
  ["Northeast Mississippi Community College", "MS", "JUCO", "Women", "Basketball", "https://www.nemccathletics.com/athletics/womensbasketballform"],
  ["Pearl River Community College", "MS", "JUCO", "Men", "Basketball", "https://www.prccathletics.com/sports/mbkb/Recruit_Questionnaire"],
  ["Pearl River Community College", "MS", "JUCO", "Women", "Basketball", "https://www.prccathletics.com/sports/wbkb/Recruit_Questionnaire"],
  ["Southwest Mississippi Community College", "MS", "JUCO", "Men", "Basketball", "https://southwestbearathletics.com/sb_output.aspx?form=14"],
  ["Southwest Mississippi Community College", "MS", "JUCO", "Women", "Basketball", "https://southwestbearathletics.com/sb_output.aspx?form=15"],
  ["Dawson Community College", "MT", "JUCO", "Men", "Basketball", "https://dawsonbucs.com/sports/mbkb/Men-s_Basketball_Prospects"],
  ["Dawson Community College", "MT", "JUCO", "Women", "Basketball", "https://dawsonbucs.com/sports/wbkb/Women-s_Basketball_Prospects"],
  ["Pitt Community College", "NC", "JUCO", "Men", "Basketball", "https://www.pccbulldogathletics.com/sports/mbkb/questionnaire"],
  ["Dakota College at Bottineau", "ND", "JUCO", "Men", "Basketball", "https://dcbjacks.com/sports/mbkb/recruit_form"],
  ["Dakota College at Bottineau", "ND", "JUCO", "Women", "Basketball", "https://dcbjacks.com/sports/wbkb/recruit_form"],
  ["Northeast Community College", "NE", "JUCO", "Men", "Basketball", "https://www.northeasthawks.com/sports/mbkb/Recruitment_Form"],
  ["Northeast Community College", "NE", "JUCO", "Women", "Basketball", "https://www.northeasthawks.com/sports/wbkb/Recruitment_Form"],
  ["Western Nebraska Community College", "NE", "JUCO", "Women", "Basketball", "https://wnccathletics.com/sports/wbkb/Women-s_Basketball_Recruiting"],
  ["Brookdale Community College", "NJ", "JUCO", "Men", "Basketball", "https://www.brookdaleathletics.com/sports/mbkb/men-s__basketbal_recruit_mel"],
  ["Brookdale Community College", "NJ", "JUCO", "Women", "Basketball", "https://www.brookdaleathletics.com/sports/wbkb/womens_basketball_recruit_me"],
  ["Union College of Union County (UCNJ)", "NJ", "JUCO", "Men", "Basketball", "https://www.unionowls.com/sports/mbkb/Men-s_Basketball_Recruitment"],
  ["Union College of Union County (UCNJ)", "NJ", "JUCO", "Women", "Basketball", "https://www.unionowls.com/sports/wbkb/Women-s_Basketball_Recruitment"],
  ["New Mexico Military Institute", "NM", "JUCO", "Men", "Basketball", "https://www.nmmiathletics.com/sports/mbkb/recruits-basketball"],
  ["Clinton Community College", "NY", "JUCO", "Men", "Basketball", "https://www.clintoncougarsathletics.com/sports/mbkb/Men-s_Basketball_Recruiting_Form"],
  ["Genesee Community College", "NY", "JUCO", "Men", "Basketball", "https://www.geneseeathletics.com/recruits/mbbrecruitform"],
  ["Genesee Community College", "NY", "JUCO", "Women", "Basketball", "https://www.geneseeathletics.com/recruits/wbbrecruitform"],
  ["Herkimer County Community College", "NY", "JUCO", "Men", "Basketball", "https://herkimergenerals.com/sports/mbkb/Recruits"],
  ["Herkimer County Community College", "NY", "JUCO", "Women", "Basketball", "https://herkimergenerals.com/sports/wbkb/Recruits"],
  ["Seminole State College", "OK", "JUCO", "Men", "Basketball", "https://sscathletics.com/sports/mbkb/Men-s_Basketball_Recruiting_Questionnaire"],
  ["Seminole State College", "OK", "JUCO", "Women", "Basketball", "https://sscathletics.com/sports/wbkb/Women-s_Basketball_Recruiting_Questionnaire"],
  ["Western Oklahoma State College", "OK", "JUCO", "Women", "Basketball", "https://pioneers.wosc.edu/sports/wbkb/recruiting_form"],
  ["Umpqua Community College", "OR", "JUCO", "Men", "Basketball", "https://uccriverhawks.com/recruits/Recruit_Form-MBB"],
  ["Umpqua Community College", "OR", "JUCO", "Women", "Basketball", "https://uccriverhawks.com/recruits/Recruit_Form-WBB"],
  ["Roane State Community College", "TN", "JUCO", "Men", "Basketball", "https://rsccathletics.com/landing/mbkb_recruitment_form"],
  ["Roane State Community College", "TN", "JUCO", "Women", "Basketball", "https://rsccathletics.com/landing/wbkb_recruitment_form"],
  ["Volunteer State Community College", "TN", "JUCO", "Men", "Basketball", "https://www.volstatepioneers.com/Mens_Basketball_Questionnaire"],
  ["Volunteer State Community College", "TN", "JUCO", "Women", "Basketball", "https://www.volstatepioneers.com/Women-s_Basketball_Questionnaire"],
  ["Angelina College", "TX", "JUCO", "Men", "Basketball", "https://angelinaathletics.com/sports/mbkb/AC_MBB_FORM"],
  ["Odessa College", "TX", "JUCO", "Women", "Basketball", "https://www.wranglersports.com/sports/wbkb/women-s_basketball_questionnaire"],
  ["South Plains College", "TX", "JUCO", "Men", "Basketball", "https://www.spctexans.com/information/forms/men-s_basketball_copy"],
  ["South Plains College", "TX", "JUCO", "Women", "Basketball", "https://www.spctexans.com/information/forms/women-s_basketball"],
  ["Bryant & Stratton College (Wisconsin)", "WI", "JUCO", "Men", "Basketball", "https://wisconsin.bscbobcats.com/Recruitment/Men-s_Basketball"],
  ["Bryant & Stratton College (Wisconsin)", "WI", "JUCO", "Women", "Basketball", "https://wisconsin.bscbobcats.com/Recruitment/Women-s_Basketball"],
  // Basketball push, part four, 2026-12-03: Division II, Division III and NAIA
  // programs missing a men's or women's basketball form, found by searching
  // each athletics site. Kept only forms whose own heading names the school and
  // the men's or women's team, including athletics pages that embed a Front Rush
  // or admissions form (the form loads inside the page). Women's colleges
  // (Alverno, Cedar Crest, St. Catherine, Wellesley) keep a women's row from a
  // "Basketball" heading. Rejected: team home pages, recruiting info pages,
  // virtual visit and video pages, forms that do not say men's or women's
  // (LeTourneau, Loras, UNC Pembroke, Saint Mary's of Minnesota, Mary Washington,
  // Montclair State) and colleges whose search landed on another college's site
  // (Carroll University got Carroll College's, plus every college already on the
  // wrong-site list, such as Pacific University, Thomas University and Union
  // College). General forms that list many sports wait for a separate check.
  ["Faulkner University", "AL", "NAIA", "Men", "Basketball", "https://faulknereagles.com/sb_output.aspx?form=9"],
  ["Faulkner University", "AL", "NAIA", "Women", "Basketball", "https://faulknereagles.com/sb_output.aspx?form=7"],
  ["Hendrix College", "AR", "D3", "Men", "Basketball", "https://hendrixwarriors.com/sports/2022/6/23/mens-basketball-recruiting-form.aspx"],
  ["Hendrix College", "AR", "D3", "Women", "Basketball", "https://hendrixwarriors.com/sports/2022/6/23/womens-basketball-recruiting-form.aspx"],
  ["Azusa Pacific University", "CA", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/543b0ec327d2"],
  ["Biola University", "CA", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/77018c765b9f"],
  ["Biola University", "CA", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/e9fe2a285fde"],
  ["California Lutheran University", "CA", "D3", "Men", "Basketball", "https://forms.arirecruiting.com/californialutheranuniversity_m.basketball/form"],
  ["California Lutheran University", "CA", "D3", "Women", "Basketball", "https://forms.arirecruiting.com/californialutheranuniversity_w.basketball/form"],
  ["California State Polytechnic University, Humboldt", "CA", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/6f2f66a2a817"],
  ["California State Polytechnic University, Humboldt", "CA", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/46c9f1f6553b"],
  ["California State Polytechnic University, Pomona", "CA", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/65b08f55fb01"],
  ["California State Polytechnic University, Pomona", "CA", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/38cd945c90c1"],
  ["California State University, San Bernardino", "CA", "D2", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/0a96188259b6"],
  ["California State University, San Bernardino", "CA", "D2", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/72df1b22520a"],
  ["California State University, San Marcos", "CA", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/4e9cc49df8cf"],
  ["California State University, Stanislaus", "CA", "D2", "Men", "Basketball", "https://warriorathletics.com/sports/2017/9/15/recruiting-questionnaire-mbasketball.aspx"],
  ["California State University, Stanislaus", "CA", "D2", "Women", "Basketball", "https://warriorathletics.com/sports/2017/9/15/recruiting-questionnaire-wbasketball.aspx"],
  ["Dominican University of California", "CA", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/a278cc1af6a1"],
  ["Dominican University of California", "CA", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/dd19105ce6a9"],
  ["Fresno Pacific University", "CA", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/cf0e998ff265"],
  ["Fresno Pacific University", "CA", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/2b7a54269ce7"],
  ["San Francisco State University", "CA", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/c01321a9147a"],
  ["San Francisco State University", "CA", "D2", "Women", "Basketball", "https://sfstategators.com/sb_output.aspx?form=9"],
  ["University of La Verne", "CA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/90031fa29f54"],
  ["University of La Verne", "CA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/d97f98f7ce5e"],
  ["University of Redlands", "CA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/a5c3ad3c96c1"],
  ["University of Redlands", "CA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/71f5fadc14c4"],
  ["Westmont College", "CA", "D2", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/fb4110c9ef9e"],
  ["Westmont College", "CA", "D2", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/8f8541804b77"],
  ["Adams State University", "CO", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/fed4cc5f6394"],
  ["Adams State University", "CO", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/a35b1748a7a6"],
  ["Colorado Christian University", "CO", "D2", "Men", "Basketball", "https://ccucougars.com/sports/2019/7/30/mens-basketball-recruit-form"],
  ["Colorado Christian University", "CO", "D2", "Women", "Basketball", "https://ccucougars.com/sports/2019/7/30/womens-basketball-recuit-form"],
  ["Colorado College", "CO", "D3", "Women", "Basketball", "https://cctigers.com/sb_output.aspx?frform=8"],
  ["Colorado School of Mines", "CO", "D2", "Women", "Basketball", "https://minesathletics.com/sb_output.aspx?form=15"],
  ["Colorado State University Pueblo", "CO", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/48ab98f1aec6"],
  ["Metropolitan State University of Denver", "CO", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/602e36965df9"],
  ["Metropolitan State University of Denver", "CO", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/84f318cb1755"],
  ["University of Colorado Colorado Springs", "CO", "D2", "Women", "Basketball", "https://gomountainlions.com/sb_output.aspx?form=11"],
  ["Western Colorado University", "CO", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/c02ced985056"],
  ["Post University", "CT", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/b5cbc35fefe5"],
  ["Post University", "CT", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/e4d2d0cbad35"],
  ["University of Hartford", "CT", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/03ac596cf67c"],
  ["University of Hartford", "CT", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/c1915bd0bbe3"],
  ["University of New Haven", "CT", "D2", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/42c6a4d0c86c"],
  ["University of New Haven", "CT", "D2", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/fe0e595041bc"],
  ["Goldey Beacom College", "DE", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/13b6f0fcf58e"],
  ["Goldey Beacom College", "DE", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/fd26ac894cfa"],
  ["Barry University", "FL", "D2", "Men", "Basketball", "https://entrylist.wufoo.com/forms/qt58pcg0tf0gtc/"],
  ["Barry University", "FL", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/2b49c3625a83"],
  ["Lynn University", "FL", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/7716ccd29d6b"],
  ["Lynn University", "FL", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/9bd3e03f3e99"],
  ["New College of Florida", "FL", "NAIA", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/b5ecb11f53a1"],
  ["New College of Florida", "FL", "NAIA", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/b04b110f2149"],
  ["Nova Southeastern University", "FL", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/41581c765dd9"],
  ["Palm Beach Atlantic University", "FL", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/db4701a4964b"],
  ["Palm Beach Atlantic University", "FL", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/f20df656f181"],
  ["Saint Leo University", "FL", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/e8c8ff76a003"],
  ["Saint Leo University", "FL", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/fd8681f86acb"],
  ["University of Tampa", "FL", "D2", "Men", "Basketball", "https://tampaspartans.com/information/forms/recruits/mbb"],
  ["Augusta University", "GA", "D2", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/ef09dc572549"],
  ["Augusta University", "GA", "D2", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/4a32b32612b1"],
  ["Berry College", "GA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/87acaf9b6d7d"],
  ["Berry College", "GA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/d461da6c543e"],
  ["Brewton Parker College", "GA", "NAIA", "Men", "Basketball", "https://bpcathletics.com/sb_output.aspx?form=8"],
  ["Brewton Parker College", "GA", "NAIA", "Women", "Basketball", "https://bpcathletics.com/sb_output.aspx?form=10"],
  ["Clark Atlanta University", "GA", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/7f4ba20f5d89"],
  ["Columbus State University", "GA", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/13218e4bc552"],
  ["Covenant College", "GA", "D3", "Men", "Basketball", "https://online.covenant.edu/register/scotsmensbasketball"],
  ["Covenant College", "GA", "D3", "Women", "Basketball", "https://online.covenant.edu/register/scotsbasketballwomens"],
  ["Emory University", "GA", "D3", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/f05b21e68cf6"],
  ["Emory University", "GA", "D3", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/d1a20a6147ed"],
  ["Georgia Southwestern State University", "GA", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/ee22de1d552d"],
  ["Georgia Southwestern State University", "GA", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/017775ad86ff"],
  ["Oglethorpe University", "GA", "D3", "Men", "Basketball", "https://gopetrels.com/sports/2022/1/25/mens-basketball-recruit-questionnaire.aspx"],
  ["Oglethorpe University", "GA", "D3", "Women", "Basketball", "https://gopetrels.com/sports/2022/1/25/womens-basketball-recruit-questionnaire.aspx"],
  ["Savannah State University", "GA", "D2", "Men", "Basketball", "https://ssuathletics.com/sb_output.aspx?form=21"],
  ["Savannah State University", "GA", "D2", "Women", "Basketball", "https://ssuathletics.com/sb_output.aspx?form=17"],
  ["Young Harris College", "GA", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/3eb2565c3bb4"],
  ["Young Harris College", "GA", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/173bbf7f79f5"],
  ["Coe College", "IA", "D3", "Men", "Basketball", "https://kohawkathletics.com/sports/2019/7/8/coe-mens-basketball-recruiting-questionnaire.aspx"],
  ["Coe College", "IA", "D3", "Women", "Basketball", "https://kohawkathletics.com/sports/2019/7/8/coe-womens-basketball-recruiting-questionnaire.aspx"],
  ["Cornell College", "IA", "D3", "Men", "Basketball", "https://cornellrams.com/sports/2021/6/21/9935_132687562356350528.aspx"],
  ["Cornell College", "IA", "D3", "Women", "Basketball", "https://cornellrams.com/sports/2021/6/21/9903_132687562326356710.aspx"],
  ["Grinnell College", "IA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/6a5ad2426b97"],
  ["Grinnell College", "IA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/1c9a6ac5f4f9"],
  ["Northwestern College", "IA", "NAIA", "Men", "Basketball", "https://questionnaires.armssoftware.com/81ce36930b76"],
  ["Northwestern College", "IA", "NAIA", "Women", "Basketball", "https://questionnaires.armssoftware.com/145295723c6a"],
  ["Lewis Clark State College", "ID", "NAIA", "Men", "Basketball", "https://lcwarriors.com/sb_output.aspx?form=15"],
  ["Lewis Clark State College", "ID", "NAIA", "Women", "Basketball", "https://lcwarriors.com/sb_output.aspx?form=17"],
  ["Northwest Nazarene University", "ID", "D2", "Men", "Basketball", "https://nnusports.com/sb_output.aspx?form=55"],
  ["Elmhurst University", "IL", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/35ddc0701409"],
  ["Elmhurst University", "IL", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/80e515358fb8"],
  ["Illinois Wesleyan University", "IL", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/a5d21b753163"],
  ["Lake Forest College", "IL", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/4dffd4606537"],
  ["Lake Forest College", "IL", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/9816bfb9e98e"],
  ["Lewis University", "IL", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/2219e1202d1b"],
  ["Lewis University", "IL", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/e9f37fd5bc6a"],
  ["McKendree University", "IL", "D2", "Women", "Basketball", "https://mckbearcats.com/sb_output.aspx?form=43"],
  ["North Central College", "IL", "D3", "Men", "Basketball", "https://northcentralcardinals.com/sb_output.aspx?form=6"],
  ["North Central College", "IL", "D3", "Women", "Basketball", "https://northcentralcardinals.com/sb_output.aspx?form=7"],
  ["North Park University", "IL", "D3", "Men", "Basketball", "https://npu.wufoo.com/forms/sep238n15ddm9u/"],
  ["Quincy University", "IL", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/9b47d7966d66"],
  ["Quincy University", "IL", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/e241d331516a"],
  ["Roosevelt University", "IL", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/ffc200e284e9"],
  ["University of Chicago", "IL", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/23c349145790"],
  ["Earlham College", "IN", "D3", "Men", "Basketball", "https://goearlham.com/sports/2024/10/10/mens-basketball-recruiting-questionnaire.aspx"],
  ["Indiana Wesleyan University", "IN", "NAIA", "Men", "Basketball", "https://iwuwildcats.com/sb_output.aspx?form=43"],
  ["Rose-Hulman Institute of Technology", "IN", "D3", "Men", "Basketball", "https://athletics.rose-hulman.edu/sports/2020/6/18/mens-basketball-recruiting-form"],
  ["Rose-Hulman Institute of Technology", "IN", "D3", "Women", "Basketball", "https://athletics.rose-hulman.edu/sports/2020/6/18/womens-basketball-recruiting-form"],
  ["University of Indianapolis", "IN", "D2", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/bcf8787091d9"],
  ["University of Indianapolis", "IN", "D2", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/eea5068405e0"],
  ["Central Christian College of Kansas", "KS", "NAIA", "Men", "Basketball", "https://ccctigers.com/sb_output.aspx?form=8"],
  ["Central Christian College of Kansas", "KS", "NAIA", "Women", "Basketball", "https://ccctigers.com/sb_output.aspx?form=9"],
  ["Emporia State University", "KS", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/eb047bdf786a"],
  ["Emporia State University", "KS", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/b2563be998b8"],
  ["Haskell Indian Nations University", "KS", "NAIA", "Men", "Basketball", "https://haskellathletics.com/sb_output.aspx?form=19"],
  ["Haskell Indian Nations University", "KS", "NAIA", "Women", "Basketball", "https://haskellathletics.com/sb_output.aspx?form=20"],
  ["McPherson College", "KS", "NAIA", "Men", "Basketball", "https://questionnaires.armssoftware.com/ff6ef841daa9"],
  ["McPherson College", "KS", "NAIA", "Women", "Basketball", "https://questionnaires.armssoftware.com/36bd2f375b46"],
  ["Southwestern College", "KS", "NAIA", "Men", "Basketball", "https://buildersports.com/sports/2023/3/30/4688_133246547800362861.aspx"],
  ["Southwestern College", "KS", "NAIA", "Women", "Basketball", "https://buildersports.com/sports/2023/3/30/4693_133246547804369824.aspx"],
  ["Tabor College", "KS", "NAIA", "Women", "Basketball", "https://docs.google.com/forms/d/e/1FAIpQLSe3o_LQWfWEFYab8ZecktkDjO0RODCrlo2Hxe7VfbGx23WOYg/viewform?usp=sharing&ouid=102608397583331043786"],
  ["Washburn University", "KS", "D2", "Men", "Basketball", "https://wusports.com/sb_output.aspx?form=5&"],
  ["Washburn University", "KS", "D2", "Women", "Basketball", "https://wusports.com/sb_output.aspx?form=6"],
  ["Berea College", "KY", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/c1abcc452d73"],
  ["Berea College", "KY", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/e1f15f68ed6b"],
  ["Kentucky Wesleyan College", "KY", "D2", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/6c1df8d25e6a"],
  ["Kentucky Wesleyan College", "KY", "D2", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/9851466b92c1"],
  ["Thomas More University", "KY", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/45eae99ebe11"],
  ["Thomas More University", "KY", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/95c68022a212"],
  ["American International College", "MA", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/f0da267fda4d"],
  ["American International College", "MA", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/efd08e5dad1e"],
  ["Amherst College", "MA", "D3", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/e42dbda993d3"],
  ["Amherst College", "MA", "D3", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/f4b0f58741b4"],
  ["Assumption University", "MA", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/fc00a7a9d429"],
  ["Assumption University", "MA", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/b5f5fa0ed9e5"],
  ["Babson College", "MA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/d21258b8853a"],
  ["Babson College", "MA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/b5ba3eb5ec17"],
  ["Brandeis University", "MA", "D3", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/87ad8ebd4c15"],
  ["Endicott College", "MA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/e5cd95aa8604"],
  ["Endicott College", "MA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/c084356fc168"],
  ["Gordon College", "MA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/708aea9a9489"],
  ["Gordon College", "MA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/3a684668877d"],
  ["Massachusetts Institute of Technology", "MA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/9111ae6beac2"],
  ["Nichols College", "MA", "D3", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/1e07f2d9bd08"],
  ["Nichols College", "MA", "D3", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/41976838c881"],
  ["Tufts University", "MA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/a01e51f1f88a"],
  ["Tufts University", "MA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/3df38bcccc77"],
  ["University of Massachusetts Boston", "MA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/b4eefcb546b2"],
  ["University of Massachusetts-Dartmouth", "MA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/92f5b0c373fa"],
  ["University of Massachusetts-Dartmouth", "MA", "D3", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/a3415a800d62"],
  ["Wellesley College", "MA", "D3", "Women", "Basketball", "https://wellesleyblue.com/sports/2024/6/26/basketball-recruiting-form.aspx"],
  ["Western New England University", "MA", "D3", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/b134e85f923b"],
  ["Western New England University", "MA", "D3", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/22c6340b7faf"],
  ["Wheaton College (Massachusetts)", "MA", "D3", "Men", "Basketball", "https://wheatoncollegelyons.com/sports/2023/6/27/mens-basketball-prospective-student-athlete-form.aspx"],
  ["Wheaton College (Massachusetts)", "MA", "D3", "Women", "Basketball", "https://wheatoncollegelyons.com/sports/2023/6/27/womens-basketball-prospective-student-athlete-form.aspx"],
  ["Frostburg State University", "MD", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/9cc54ee07bf7"],
  ["Frostburg State University", "MD", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/6ada19f8ba97"],
  ["Goucher College", "MD", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/30518c8ad702"],
  ["Goucher College", "MD", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/3202e94b33a6"],
  ["Hood College", "MD", "D3", "Men", "Basketball", "https://hoodathletics.com/sports/2019/11/19/mbb-questionnaire.aspx"],
  ["Hood College", "MD", "D3", "Women", "Basketball", "https://hoodathletics.com/sports/2019/11/19/wbb-questionnaire.aspx"],
  ["Salisbury University", "MD", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/4b97668ac4a9"],
  ["Salisbury University", "MD", "D3", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/1fc544d634e0"],
  ["Stevenson University", "MD", "D3", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/8917ee99025d"],
  ["Stevenson University", "MD", "D3", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/21e583920808"],
  ["Maine Maritime Academy", "ME", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/5798e8e22d8c"],
  ["Saint Joseph's College of Maine", "ME", "D3", "Men", "Basketball", "https://gomonks.com/sports/2024/9/12/mens-basketball-recruit.aspx"],
  ["Saint Joseph's College of Maine", "ME", "D3", "Women", "Basketball", "https://gomonks.com/sports/2024/9/12/womens-basketball-recruit.aspx"],
  ["Thomas College", "ME", "D3", "Men", "Basketball", "https://athletics.thomas.edu/sports/2020/6/25/mens-basketball-questionnaire.aspx"],
  ["Thomas College", "ME", "D3", "Women", "Basketball", "https://athletics.thomas.edu/sports/2020/6/25/womens-basketball-questionnaire.aspx"],
  ["University of Maine at Farmington", "ME", "D3", "Women", "Basketball", "https://goumfbeavers.com/sports/2022/5/9/information-forms-recruiting-womens-basketball.aspx"],
  ["Adrian College", "MI", "D3", "Men", "Basketball", "https://adrianbulldogs.com/sb_output.aspx?form=26"],
  ["Adrian College", "MI", "D3", "Women", "Basketball", "https://adrianbulldogs.com/sb_output.aspx?form=35"],
  ["Albion College", "MI", "D3", "Men", "Basketball", "https://apply.albion.edu/register/?id=d126ede4-843e-477c-94c6-0d7ff71879c1"],
  ["Albion College", "MI", "D3", "Women", "Basketball", "https://apply.albion.edu/register/?id=1263e060-3d4b-40ac-8ecb-4297c85ed888"],
  ["Aquinas College", "MI", "NAIA", "Men", "Basketball", "https://admissions.aquinas.edu/register/recruit_mensbasketball"],
  ["Aquinas College", "MI", "NAIA", "Women", "Basketball", "https://admissions.aquinas.edu/register/recruit_womensbasketball"],
  ["Davenport University", "MI", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/438d9f491a3b"],
  ["Davenport University", "MI", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/64d777cc947f"],
  ["Kalamazoo College", "MI", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/4939bd4806ad"],
  ["Kalamazoo College", "MI", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/50e38d913e2e"],
  ["Lawrence Technological University", "MI", "NAIA", "Women", "Basketball", "https://forms.arirecruiting.com/forms/lawrencetech.basketball_w/form"],
  ["Michigan Technological University", "MI", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/c554006a9ecb"],
  ["Northern Michigan University", "MI", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/f86cf5e6792c"],
  ["Northern Michigan University", "MI", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/bd16f412a335"],
  ["Saginaw Valley State University", "MI", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/8cfb9ac0f53f"],
  ["Saginaw Valley State University", "MI", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/4ccdc7f69b2c"],
  ["Bemidji State University", "MN", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/134bf9452caa"],
  ["Bemidji State University", "MN", "D2", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/e48b70b7394d"],
  ["College of Saint Scholastica", "MN", "D3", "Men", "Basketball", "https://csssaints.com/sports/2022/4/6/mens-basketball-recruit-questionnaire.aspx"],
  ["College of Saint Scholastica", "MN", "D3", "Women", "Basketball", "https://csssaints.com/sports/2022/4/6/womens-basketball-recruit-questionnaire.aspx"],
  ["Gustavus Adolphus College", "MN", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/f6671e2ab3b8"],
  ["Gustavus Adolphus College", "MN", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/c490708fbf47"],
  ["Hamline University", "MN", "D3", "Women", "Basketball", "https://hamlineathletics.com/sb_output.aspx?frform=4"],
  ["Minnesota State University Mankato", "MN", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/0299f750e2ec"],
  ["Southwest Minnesota State University", "MN", "D2", "Men", "Basketball", "https://smsumustangs.com/sb_output.aspx?form=92"],
  ["Southwest Minnesota State University", "MN", "D2", "Women", "Basketball", "https://smsumustangs.com/sb_output.aspx?form=97"],
  ["St. Catherine University", "MN", "D3", "Women", "Basketball", "https://stkatesathletics.com/sb_output.aspx?form=19"],
  ["University of Northwestern St. Paul", "MN", "D3", "Men", "Basketball", "https://unweagles.com/sports/2015/6/2/MBB_0602155347.aspx"],
  ["University of Northwestern St. Paul", "MN", "D3", "Women", "Basketball", "https://unweagles.com/sports/2015/6/2/WBB_0602155419.aspx"],
  ["Missouri Southern State University", "MO", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/4fef44d2ab51"],
  ["Missouri Western State University", "MO", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/33262fae180b"],
  ["Missouri Western State University", "MO", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/f1a9f8cbea60"],
  ["Northwest Missouri State University", "MO", "D2", "Women", "Basketball", "https://bearcatsports.com/sb_output.aspx?form=15"],
  ["Rockhurst University", "MO", "D2", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/a2132a9e4c42"],
  ["Rockhurst University", "MO", "D2", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/09fcfeb0eb18"],
  ["Southwest Baptist University", "MO", "D2", "Women", "Basketball", "https://sbubearcats.com/sb_output.aspx?form=8"],
  ["Washington University in St. Louis", "MO", "D3", "Men", "Basketball", "https://washubears.com/sports/2022/8/2/mens-basketball-recruiting-questionnaire.aspx"],
  ["Washington University in St. Louis", "MO", "D3", "Women", "Basketball", "https://washubears.com/sports/2022/8/2/womens-basketball-recruiting-questionnaire.aspx"],
  ["William Jewell College", "MO", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/61a0b0538a08"],
  ["William Jewell College", "MO", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/c6ea3a622ef3"],
  ["Carroll College", "MT", "NAIA", "Men", "Basketball", "https://carrollathletics.com/sb_output.aspx?form=14"],
  ["Carroll College", "MT", "NAIA", "Women", "Basketball", "https://carrollathletics.com/sb_output.aspx?form=8"],
  ["Montana State University Billings", "MT", "D2", "Women", "Basketball", "https://msubsports.com/sb_output.aspx?form=12"],
  ["Brevard College", "NC", "D3", "Men", "Basketball", "https://bctornados.com/sb_output.aspx?form=5"],
  ["Brevard College", "NC", "D3", "Women", "Basketball", "https://bctornados.com/sb_output.aspx?form=6"],
  ["Catawba College", "NC", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/fc558cce0a89"],
  ["Catawba College", "NC", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/4e751c9f0dd9"],
  ["Greensboro College", "NC", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/e5beb0c08a66"],
  ["Greensboro College", "NC", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/762e8a02c6f9"],
  ["Lees McRae College", "NC", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/9bbbb842cd57"],
  ["Lees McRae College", "NC", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/82fc3b3cae52"],
  ["Lenoir-Rhyne University", "NC", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/c9cb273bb303"],
  ["Lenoir-Rhyne University", "NC", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/6aaa6d2403e7"],
  ["Methodist University", "NC", "D3", "Men", "Basketball", "https://mumonarchs.com/sb_output.aspx?frform=4"],
  ["Methodist University", "NC", "D3", "Women", "Basketball", "https://mumonarchs.com/sb_output.aspx?frform=1"],
  ["William Peace University", "NC", "D3", "Men", "Basketball", "https://gopeacepacers.com/sb_output.aspx?frform=1"],
  ["William Peace University", "NC", "D3", "Women", "Basketball", "https://gopeacepacers.com/sb_output.aspx?frform=6"],
  ["Wingate University", "NC", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/bf7e399e514b"],
  ["Wingate University", "NC", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/62a9a327ade9"],
  ["Minot State University", "ND", "D2", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/7526ae1318c5"],
  ["Minot State University", "ND", "D2", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/f95cb0ea9937"],
  ["Chadron State College", "NE", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/6c54779b3b88"],
  ["Chadron State College", "NE", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/20e2f67bfdde"],
  ["Nebraska Wesleyan University", "NE", "D3", "Men", "Basketball", "https://forms.arirecruiting.com/nwu_m.basketball/recruitquestionnaire"],
  ["Nebraska Wesleyan University", "NE", "D3", "Women", "Basketball", "https://forms.arirecruiting.com/nwu_w.basketball/recruitquestionnaire"],
  ["Colby Sawyer College", "NH", "D3", "Women", "Basketball", "https://colby-sawyerathletics.com/sports/2020/12/14/womens-basketball-recruit-questionnaire.aspx?id=287"],
  ["Franklin Pierce University", "NH", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/32b6119a01bb"],
  ["Franklin Pierce University", "NH", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/e29728427d23"],
  ["Keene State College", "NH", "D3", "Men", "Basketball", "https://keeneowls.com/sports/2020/5/30/mens-basketball-recruiting-form.aspx"],
  ["Keene State College", "NH", "D3", "Women", "Basketball", "https://keeneowls.com/sports/2020/5/30/womens-basketball-recruiting-form.aspx"],
  ["Caldwell University", "NJ", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/642d95bde7d0"],
  ["Caldwell University", "NJ", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/c6ded053dce8"],
  ["Felician University", "NJ", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/df4631108695"],
  ["Felician University", "NJ", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/0af2ce2441d5"],
  ["Georgian Court University", "NJ", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/73c19837a458"],
  ["Georgian Court University", "NJ", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/960d24d53d26"],
  ["Stevens Institute of Technology", "NJ", "D3", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/327e8ef0019d"],
  ["Stevens Institute of Technology", "NJ", "D3", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/0c727d663415"],
  ["Eastern New Mexico University", "NM", "D2", "Men", "Basketball", "https://goeasternathletics.com/sb_output.aspx?form=8"],
  ["Eastern New Mexico University", "NM", "D2", "Women", "Basketball", "https://goeasternathletics.com/sb_output.aspx?form=9"],
  ["Adelphi University", "NY", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/dd7a5b372c1c"],
  ["Adelphi University", "NY", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/3b1c374313da"],
  ["Bard College", "NY", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/5d30dfd2077e"],
  ["Bard College", "NY", "D3", "Women", "Basketball", "http://questionnaires.armssoftware.com/61799caa55f8"],
  ["Clarkson University", "NY", "D3", "Men", "Basketball", "https://clarksonathletics.com/sb_output.aspx?frform=5"],
  ["Clarkson University", "NY", "D3", "Women", "Basketball", "https://clarksonathletics.com/sb_output.aspx?frform=4"],
  ["Hamilton College", "NY", "D3", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/8c02423f9568"],
  ["Hamilton College", "NY", "D3", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/ac021a6dfc26"],
  ["Keuka College", "NY", "D3", "Men", "Basketball", "https://keukaathletics.com/sports/2022/7/24/mens-basketball-recruiting-form"],
  ["Keuka College", "NY", "D3", "Women", "Basketball", "https://keukaathletics.com/sports/2022/7/24/womens-basketball-recruiting-form"],
  ["Manhattanville University", "NY", "D3", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/f471fac0825e"],
  ["Manhattanville University", "NY", "D3", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/1f81987f3e8b"],
  ["Nazareth University", "NY", "D3", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/71742b00cf55"],
  ["Nazareth University", "NY", "D3", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/468d0adc0f8e"],
  ["New York University", "NY", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/f5fe1866975d"],
  ["New York University", "NY", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/fa1e3ee88d80"],
  ["Pace University", "NY", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/9e2b5ae47934"],
  ["Pace University", "NY", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/960813b85c14"],
  ["Rensselaer Polytechnic Institute", "NY", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/9d8bcb0f531f"],
  ["Rensselaer Polytechnic Institute", "NY", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/d3023ff1a3e9"],
  ["Roberts Wesleyan University", "NY", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/450e9d55a922"],
  ["Roberts Wesleyan University", "NY", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/95ecf155a9cf"],
  ["St Lawrence University", "NY", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/797c34f13968"],
  ["St Lawrence University", "NY", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/12a631c2965a"],
  ["St. John Fisher University", "NY", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/13ea4c98b636"],
  ["St. John Fisher University", "NY", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/75b245b61e55"],
  ["State University of New York at New Paltz", "NY", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/d8f77d1e9e99"],
  ["State University of New York at New Paltz", "NY", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/6c5acbfa63fa"],
  ["State University of New York at Oswego", "NY", "D3", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/aa92d0024a69"],
  ["State University of New York at Oswego", "NY", "D3", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/9c3410f5f01d"],
  ["Utica University", "NY", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/9bba23a19728"],
  ["Utica University", "NY", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/075c15c595a5"],
  ["Vassar College", "NY", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/9270e7518f06"],
  ["Vassar College", "NY", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/f0c1bd85334e"],
  ["Capital University", "OH", "D3", "Women", "Basketball", "https://athletics.capital.edu/sports/2020/4/27/wbb-recruitme.aspx"],
  ["College of Wooster", "OH", "D3", "Men", "Basketball", "https://woosterathletics.com/sports/2025/6/25/mens-basketball-prospective-scot-recruiting-form.aspx"],
  ["College of Wooster", "OH", "D3", "Women", "Basketball", "https://woosterathletics.com/sports/2025/6/25/womens-basketball-prospective-scot-recruiting-form.aspx"],
  ["Heidelberg University", "OH", "D3", "Women", "Basketball", "https://admission.heidelberg.edu/register/w-basketball-recruit"],
  ["Hiram College", "OH", "D3", "Men", "Basketball", "https://hiramterriers.com/sports/2021/2/5/mens-basketball-recruit-questionnaire.aspx"],
  ["Hiram College", "OH", "D3", "Women", "Basketball", "https://hiramterriers.com/sports/2021/2/5/womens-basketball-recruit-questionnaire.aspx"],
  ["John Carroll University", "OH", "D3", "Men", "Basketball", "https://admission.jcu.edu/register/?id=ac84afb5-d384-414a-938a-0e2693f8ffff"],
  ["John Carroll University", "OH", "D3", "Women", "Basketball", "https://admission.jcu.edu/register/?id=32283e97-a774-4d8d-956a-4af4d44a05fc"],
  ["Kenyon College", "OH", "D3", "Men", "Basketball", "https://athletics.kenyon.edu/sports/2026/9/16/mens-basketball-recruit-questionnaire.aspx"],
  ["Kenyon College", "OH", "D3", "Women", "Basketball", "https://athletics.kenyon.edu/sports/2026/9/16/womens-basketball-recruit-questionnaire.aspx"],
  ["Lake Erie College", "OH", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/0588b26d2a35"],
  ["Lake Erie College", "OH", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/446ac65dce34"],
  ["Malone University", "OH", "D2", "Men", "Basketball", "https://admissions.malone.edu/register/?id=f404d5a8-5554-4e96-8620-5eb1324eec5f"],
  ["Malone University", "OH", "D2", "Women", "Basketball", "https://admissions.malone.edu/register/?id=03f1e251-f7b0-4340-bc67-f14227a0c40b"],
  ["Marietta College", "OH", "D3", "Men", "Basketball", "https://pioneers.marietta.edu/sb_output.aspx?form=11"],
  ["Marietta College", "OH", "D3", "Women", "Basketball", "https://pioneers.marietta.edu/sb_output.aspx?frform=11"],
  ["Oberlin College", "OH", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/12a50005c17a"],
  ["Oberlin College", "OH", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/d459fc58a1d7"],
  ["Shawnee State University", "OH", "NAIA", "Men", "Basketball", "https://questionnaires.armssoftware.com/98cc76b08fd7"],
  ["Shawnee State University", "OH", "NAIA", "Women", "Basketball", "https://questionnaires.armssoftware.com/93a996f68d73"],
  ["Tiffin University", "OH", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/31c786ca4adf"],
  ["Tiffin University", "OH", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/526dc147ae5e"],
  ["University of Findlay", "OH", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/ae75ff908b24"],
  ["University of Findlay", "OH", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/0855c96215ae"],
  ["University of Mount Union", "OH", "D3", "Men", "Basketball", "https://athletics.mountunion.edu/sports/2023/12/14/mens-basketball-recruiting-form.aspx"],
  ["University of Mount Union", "OH", "D3", "Women", "Basketball", "https://athletics.mountunion.edu/sports/2024/1/24/womens-basketball-recruiting-form.aspx"],
  ["Walsh University", "OH", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/54f687debff8"],
  ["Walsh University", "OH", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/5fd0e1ed7190"],
  ["Northwestern Oklahoma State University", "OK", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/3f0ab713a3f9"],
  ["Northwestern Oklahoma State University", "OK", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/676c281f44b1"],
  ["Rogers State University", "OK", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/f5d260880667"],
  ["Southeastern Oklahoma State University", "OK", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/ac4f87a0c13b"],
  ["Southeastern Oklahoma State University", "OK", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/975f4e47df53"],
  ["Allegheny College", "PA", "D3", "Men", "Basketball", "https://alleghenygators.com/sports/2023/7/5/mens-basketball-recruit-questionnaire.aspx"],
  ["Allegheny College", "PA", "D3", "Women", "Basketball", "https://alleghenygators.com/sports/2023/7/5/womens-basketball-recruit-questionnaire.aspx"],
  ["Alvernia University", "PA", "D3", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/68f53ce33c22"],
  ["Alvernia University", "PA", "D3", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/919d53cfa69f"],
  ["Arcadia University", "PA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/55a82aad31d2"],
  ["Arcadia University", "PA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/c4a6c27c79c0"],
  ["Cedar Crest College", "PA", "D3", "Women", "Basketball", "https://admissions.cedarcrest.edu/register/basketball"],
  ["Chatham University", "PA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/e04f46139df0"],
  ["Chatham University", "PA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/1ae63ecc048e"],
  ["Chestnut Hill College", "PA", "D2", "Men", "Basketball", "https://griffinathletics.com/sb_output.aspx?form=8"],
  ["Chestnut Hill College", "PA", "D2", "Women", "Basketball", "https://griffinathletics.com/sb_output.aspx?form=10"],
  ["DeSales University", "PA", "D3", "Men", "Basketball", "https://athletics.desales.edu/sb_output.aspx?frform=14"],
  ["DeSales University", "PA", "D3", "Women", "Basketball", "https://athletics.desales.edu/sb_output.aspx?frform=3"],
  ["Dickinson College", "PA", "D3", "Men", "Basketball", "https://dickinsonathletics.com/sports/2022/8/2/mens-basketball-recruit-questionnaire.aspx"],
  ["Dickinson College", "PA", "D3", "Women", "Basketball", "https://dickinsonathletics.com/sports/2022/8/2/womens-basketball-recruit-questionnaire.aspx"],
  ["East Stroudsburg University of Pennsylvania", "PA", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/089f0bb1ed42"],
  ["East Stroudsburg University of Pennsylvania", "PA", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/83c88a2010a7"],
  ["Eastern University", "PA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/a2d97a7f1c90"],
  ["Elizabethtown College", "PA", "D3", "Men", "Basketball", "https://forms.arirecruiting.com/forms/etowncollege.basketball_m/form"],
  ["Elizabethtown College", "PA", "D3", "Women", "Basketball", "https://forms.arirecruiting.com/forms/etowncollege.basketball_w/form"],
  ["Gannon University", "PA", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/a2b086ebfd7b"],
  ["Gannon University", "PA", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/d2abe6fa80d6"],
  ["Gwynedd Mercy University", "PA", "D3", "Men", "Basketball", "https://gwyneddathletics.com/sb_output.aspx?frform=1"],
  ["Gwynedd Mercy University", "PA", "D3", "Women", "Basketball", "https://gwyneddathletics.com/sb_output.aspx?frform=2"],
  ["Haverford College", "PA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/2a50187b7446"],
  ["Haverford College", "PA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/21641c500916"],
  ["Immaculata University", "PA", "D3", "Men", "Basketball", "https://gomightymacs.com/sb_output.aspx?frform=12"],
  ["Immaculata University", "PA", "D3", "Women", "Basketball", "https://gomightymacs.com/sb_output.aspx?frform=1"],
  ["Indiana University of Pennsylvania", "PA", "D2", "Women", "Basketball", "https://iupathletics.com/sb_output.aspx?form=16"],
  ["Keystone College", "PA", "D3", "Men", "Basketball", "https://www.gokcgiants.com/sb_output.aspx?form=29"],
  ["Keystone College", "PA", "D3", "Women", "Basketball", "https://www.gokcgiants.com/sb_output.aspx?form=30"],
  ["Lebanon Valley College", "PA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/c73593576d63"],
  ["Lebanon Valley College", "PA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/032d56c6194e"],
  ["Marywood University", "PA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/3abe028df700"],
  ["Marywood University", "PA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/72e89e7c574c"],
  ["Muhlenberg College", "PA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/3d46de689010"],
  ["Pennsylvania College of Technology", "PA", "D3", "Men", "Basketball", "https://pctwildcats.com/sb_output.aspx?frform=3"],
  ["Pennsylvania College of Technology", "PA", "D3", "Women", "Basketball", "https://pctwildcats.com/sb_output.aspx?frform=4"],
  ["Point Park University", "PA", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/df2c8386fbfa"],
  ["Point Park University", "PA", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/7b1b1a493cbd"],
  ["Shippensburg University of Pennsylvania", "PA", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/74d0772b4b48"],
  ["Shippensburg University of Pennsylvania", "PA", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/bb14ee266b6d"],
  ["Slippery Rock University of Pennsylvania", "PA", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/1552fa289011"],
  ["Slippery Rock University of Pennsylvania", "PA", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/f4c3287ee92d"],
  ["Susquehanna University", "PA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/faa4923dca82"],
  ["Susquehanna University", "PA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/7eb50326b5ef"],
  ["Swarthmore College", "PA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/e90e7c3ab0f0"],
  ["Swarthmore College", "PA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/dae15c579b85"],
  ["Thiel College", "PA", "D3", "Men", "Basketball", "https://forms.arirecruiting.com/thielcollege_basketball.m/form"],
  ["Thiel College", "PA", "D3", "Women", "Basketball", "https://forms.arirecruiting.com/thielcollege_basketball.w/form"],
  ["Thomas Jefferson University", "PA", "D2", "Women", "Basketball", "https://jeffersonrams.com/sb_output.aspx?form=12"],
  ["University of Pittsburgh at Bradford", "PA", "D3", "Men", "Basketball", "https://athletics.pittbradford.org/recruits/Men-s_Basketball_Questionnaire"],
  ["University of Pittsburgh at Bradford", "PA", "D3", "Women", "Basketball", "https://athletics.pittbradford.org/recruits/Women-s_Basketball_Questionnaire"],
  ["University of Pittsburgh at Johnstown", "PA", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/3f5ac37d9544"],
  ["University of Pittsburgh at Johnstown", "PA", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/1d7d63440773"],
  ["Washington & Jefferson College", "PA", "D3", "Men", "Basketball", "https://gopresidents.com/sb_output.aspx?frform=16"],
  ["West Chester University of Pennsylvania", "PA", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/6d2060bc9297"],
  ["West Chester University of Pennsylvania", "PA", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/7c6765ebe86a"],
  ["Widener University", "PA", "D3", "Women", "Basketball", "https://widenerpride.com/sb_output.aspx?form=30"],
  ["Wilkes University", "PA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/0df7a2fcc861"],
  ["Wilkes University", "PA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/6cec3d0a299f"],
  ["Wilson College", "PA", "D3", "Men", "Basketball", "https://wilsonphoenix.com/sb_output.aspx?frform=5"],
  ["Wilson College", "PA", "D3", "Women", "Basketball", "https://wilsonphoenix.com/sb_output.aspx?frform=6"],
  ["Roger Williams University", "RI", "D3", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/2dff4291045f"],
  ["Roger Williams University", "RI", "D3", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/2fce08954d83"],
  ["Allen University", "SC", "D2", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/ff4c98b28fd4"],
  ["Allen University", "SC", "D2", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/1678209da6b1"],
  ["Columbia International University", "SC", "NAIA", "Men", "Basketball", "https://ciurams.com/sports/2020/12/14/front-rush-basketball-recruit-questionnaire"],
  ["Columbia International University", "SC", "NAIA", "Women", "Basketball", "https://ciurams.com/sports/2020/12/14/front-rush-womens-basketball-recruit-questionnaire"],
  ["Francis Marion University", "SC", "D2", "Men", "Basketball", "https://fmupatriots.com/sb_output.aspx?form=16"],
  ["Francis Marion University", "SC", "D2", "Women", "Basketball", "https://fmupatriots.com/sb_output.aspx?form=17"],
  ["North Greenville University", "SC", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/b9e28197c5a2"],
  ["North Greenville University", "SC", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/1c8aeb6086f0"],
  ["University of South Carolina Beaufort", "SC", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/c7d3fd8b3dbe"],
  ["University of South Carolina Beaufort", "SC", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/be8bbdb361e6"],
  ["Black Hills State University", "SD", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/b52a1ea4e7d7"],
  ["Black Hills State University", "SD", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/2d1c9d5a6c67"],
  ["Dakota State University", "SD", "NAIA", "Women", "Basketball", "https://dsuathletics.com/sb_output.aspx?form=11"],
  ["Northern State University", "SD", "D2", "Men", "Basketball", "https://nsuwolves.com/sb_output.aspx?form=101"],
  ["Northern State University", "SD", "D2", "Women", "Basketball", "https://nsuwolves.com/sb_output.aspx?form=14"],
  ["South Dakota School of Mines and Technology", "SD", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/547dbdb22d49"],
  ["King University", "TN", "D2", "Women", "Basketball", "https://kingtornado.com/sports/2020/4/28/Recruiting-FrontRush-WBB.aspx"],
  ["Lee University", "TN", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/e4dac6df9736"],
  ["Lee University", "TN", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/d2ea7a7e451b"],
  ["Lincoln Memorial University", "TN", "D2", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/2ce7d4f60f13"],
  ["Trevecca Nazarene University", "TN", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/1ad06bcfab53"],
  ["Trevecca Nazarene University", "TN", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/61c6999797c6"],
  ["East Texas Baptist University", "TX", "D3", "Men", "Basketball", "https://forms.arirecruiting.com/forms/ETBU_M.Basketball/form"],
  ["East Texas Baptist University", "TX", "D3", "Women", "Basketball", "https://forms.arirecruiting.com/forms/ETBU_W.Basketball/form"],
  ["Lubbock Christian University", "TX", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/8c3e0639ff6b"],
  ["Lubbock Christian University", "TX", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/3946fddd5b24"],
  ["Sul Ross State University", "TX", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/9bde3e4029d8"],
  ["Sul Ross State University", "TX", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/94e93ddfb59a"],
  ["University of Dallas", "TX", "D3", "Men", "Basketball", "https://forms.arirecruiting.com/forms/University.Of.Dallas._.Men_s.Basketball/form"],
  ["University of Dallas", "TX", "D3", "Women", "Basketball", "https://forms.arirecruiting.com/forms/University.Of.Dallas._.Women_s.Basketball/form"],
  ["University of Mary Hardin-Baylor", "TX", "D3", "Men", "Basketball", "https://cruathletics.com/sb_output.aspx?form=17"],
  ["University of Mary Hardin-Baylor", "TX", "D3", "Women", "Basketball", "https://cruathletics.com/sb_output.aspx?form=27"],
  ["Emory & Henry University", "VA", "D2", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/73f994922fcd"],
  ["Emory & Henry University", "VA", "D2", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/2e7f69266352"],
  ["Ferrum College", "VA", "D3", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/9f1488e01a52"],
  ["Ferrum College", "VA", "D3", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/2bd926aeeed6"],
  ["Roanoke College", "VA", "D3", "Men", "Basketball", "https://roanokemaroons.com/sports/2023/7/24/mbb-recruiting.aspx"],
  ["Roanoke College", "VA", "D3", "Women", "Basketball", "https://roanokemaroons.com/sports/2023/7/26/womens-basketball-recruiting-form.aspx"],
  ["Southern Virginia University", "VA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/4fcbb804e3c1"],
  ["Southern Virginia University", "VA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/a51bc3560999"],
  ["Washington and Lee University", "VA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/e7c495bee481"],
  ["Washington and Lee University", "VA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/a02509d61cd9"],
  ["Middlebury College", "VT", "D3", "Men", "Basketball", "https://athletics.middlebury.edu/sports/2020/6/19/mens-basketball-recruiting-form"],
  ["Middlebury College", "VT", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/f7ad2ba93ee4"],
  ["Saint Michael's College", "VT", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/4d32990f96a5"],
  ["Saint Michael's College", "VT", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/e868e7371875"],
  ["University of Puget Sound", "WA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/8546eebce7e9"],
  ["University of Puget Sound", "WA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/37ebb5b58fcd"],
  ["Alverno College", "WI", "D3", "Women", "Basketball", "https://athletics.alverno.edu/sb_output.aspx?form=23"],
  ["Carthage College", "WI", "D3", "Men", "Basketball", "https://forms.arirecruiting.com/forms/Carthage.College_M.Basketball/form"],
  ["Carthage College", "WI", "D3", "Women", "Basketball", "https://forms.arirecruiting.com/forms/Carthage.College_W.Basketball/form"],
  ["Concordia University Wisconsin", "WI", "D3", "Women", "Basketball", "https://cuwfalcons.com/sports/2025/7/3/womens-basketball-recruit-me.aspx"],
  ["Edgewood College", "WI", "D3", "Men", "Basketball", "https://edgewoodeagles.com/sports/2019/8/16/mens-basketball-recruiting-questionnaire"],
  ["Edgewood College", "WI", "D3", "Women", "Basketball", "https://edgewoodeagles.com/sports/2016/9/27/womens-basketball-recruiting-questionnaire.aspx"],
  ["Lawrence University", "WI", "D3", "Men", "Basketball", "https://forms.arirecruiting.com/forms/lawrenceuniversity.m_basketball/form"],
  ["Lawrence University", "WI", "D3", "Women", "Basketball", "https://forms.arirecruiting.com/forms/lawrenceuniversitywomensbasketball/form"],
  ["Maranatha Baptist University", "WI", "D3", "Men", "Basketball", "https://mbusabercats.com/sb_output.aspx?form=6"],
  ["Maranatha Baptist University", "WI", "D3", "Women", "Basketball", "https://mbusabercats.com/sb_output.aspx?form=7"],
  ["Ripon College", "WI", "D3", "Men", "Basketball", "https://riponredhawks.com/sports/2021/7/2/mens-basketball-prospect-questionairre.aspx"],
  ["Ripon College", "WI", "D3", "Women", "Basketball", "https://riponredhawks.com/sports/2021/7/8/womens-basketball-prospect-questionnaire.aspx"],
  ["University of Wisconsin-Eau Claire", "WI", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/c5f1762c015f"],
  ["University of Wisconsin-Eau Claire", "WI", "D3", "Women", "Basketball", "https://blugolds.com/sports/2023/10/10/womens-basketball-recruit-prospect-form.aspx"],
  ["University of Wisconsin-La Crosse", "WI", "D3", "Men", "Basketball", "https://uwlathletics.com/sb_output.aspx?frform=2"],
  ["University of Wisconsin-Oshkosh", "WI", "D3", "Women", "Basketball", "https://uwoshkoshtitans.com/sb_output.aspx?form=13"],
  ["University of Wisconsin-Parkside", "WI", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/a48eb445e1cb"],
  ["University of Wisconsin-Platteville", "WI", "D3", "Men", "Basketball", "https://letsgopioneers.com/sports/2025/6/5/uw-platteville-mens-basketball-recruit-questionnaire.aspx"],
  ["University of Wisconsin-Platteville", "WI", "D3", "Women", "Basketball", "https://letsgopioneers.com/sports/2025/6/5/uw-platteville-womens-basketball-recruit-questionnaire.aspx"],
  ["University of Wisconsin-Stevens Point", "WI", "D3", "Men", "Basketball", "https://athletics.uwsp.edu/sb_output.aspx?form=47"],
  ["University of Wisconsin-Stevens Point", "WI", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/a10c8aee94a7"],
  ["University of Wisconsin-Superior", "WI", "D3", "Men", "Basketball", "https://uwsyellowjackets.com/sb_output.aspx?form=83"],
  ["University of Wisconsin-Superior", "WI", "D3", "Women", "Basketball", "https://uwsyellowjackets.com/sb_output.aspx?form=79"],
  ["Davis & Elkins College", "WV", "D2", "Men", "Basketball", "https://senatornation.com/sports/2016/7/26/recruiting-questionnaire-mens-basketball.aspx"],
  ["Davis & Elkins College", "WV", "D2", "Women", "Basketball", "https://senatornation.com/sports/2016/7/26/recruiting-questionnaire-womens-basketball.aspx"],
  ["Shepherd University", "WV", "D2", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/4f965c6515b9"],
  ["Shepherd University", "WV", "D2", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/a6a8b5b52efe"],
  ["West Virginia Wesleyan College", "WV", "D2", "Women", "Basketball", "https://wesleyanbobcats.com/sb_output.aspx?form=21"],
  ["Wheeling University", "WV", "D2", "Men", "Basketball", "https://wucardinals.com/sb_output.aspx?frform=2"],
  ["Wheeling University", "WV", "D2", "Women", "Basketball", "https://wucardinals.com/sb_output.aspx?frform=4"],
  // Basketball push, part five, 2026-12-03: all-sport recruit forms (one form
  // for every team) at Division II, Division III, NAIA and junior colleges, plus
  // the last searches (more D2, D3 and NAIA colleges and western junior colleges).
  // An all-sport form is kept only when the form's own sport menu lists men's or
  // women's basketball and the form is on the college's own site or names it.
  // Rows marked Both use one form for the men's and women's teams; many of these
  // forms are already listed under the same college's football. JumpForward
  // forms kept only when the welcome line names basketball (Cal State LA women's
  // does not, left out). Left out: player bio, press release and current-athlete
  // forms (Miles, Our Lady of the Lake, Lake Superior State, Louisiana Christian),
  // Folsom Lake's non-resident form, a men's row pointing at a women's form,
  // Fitchburg State and Mission College (no form or no men's or women's label),
  // and every college on the wrong-site list.
  ["Marion Military Institute", "AL", "JUCO", "Men", "Basketball", "https://www.mmitigers.com/recruiting/Prospective_Athlete_Form"],
  ["University of Mobile", "AL", "NAIA", "Both", "Basketball", "https://umobilerams.com/sb_output.aspx?form=3"],
  ["University of Montevallo", "AL", "D2", "Both", "Basketball", "https://montevallofalcons.com/sb_output.aspx?form=4"],
  ["University of West Alabama", "AL", "D2", "Both", "Basketball", "https://uwaathletics.com/sb_output.aspx?form=3"],
  ["Henderson State University", "AR", "D2", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=503&sportid=3"],
  ["Southeast Arkansas College", "AR", "JUCO", "Both", "Basketball", "https://searksharks.com/recruitme"],
  ["Southern Arkansas University", "AR", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/6b5d1d1d701b"],
  ["University of Arkansas Fort Smith", "AR", "D2", "Both", "Basketball", "https://uafortsmithlions.com/sb_output.aspx?form=3"],
  ["Arizona Christian University", "AZ", "NAIA", "Women", "Basketball", "https://acufirestorm.com/sb_output.aspx?form=11"],
  ["Arizona Western College", "AZ", "JUCO", "Both", "Basketball", "https://www.awcmatadors.com/recruit/recruitme"],
  ["Pima Community College", "AZ", "JUCO", "Both", "Basketball", "https://pimaaztecs.com/prospective_athletes/Recruiting_Questionnaire"],
  ["Butte College", "CA", "JUCO", "Both", "Basketball", "https://butteroadrunners.com/Recruiting_Questionnaire"],
  ["California State University, Chico", "CA", "D2", "Both", "Basketball", "https://chicowildcats.com/sb_output.aspx?form=3"],
  ["California State University, Los Angeles", "CA", "D2", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=1727&sportid=15"],
  ["Citrus College", "CA", "JUCO", "Both", "Basketball", "https://citrusowls.com/recruits/recruitmentform"],
  ["Claremont-Mudd-Scripps Colleges", "CA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/adf5ec7a85be"],
  ["Claremont-Mudd-Scripps Colleges", "CA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/f805b8466d2b"],
  ["Coalinga College", "CA", "JUCO", "Men", "Basketball", "https://westhillsfalcons.com/sports/mbkb/Recruit_Questionnaire"],
  ["Cosumnes River College", "CA", "JUCO", "Both", "Basketball", "https://crchawks.com/information/recruiting/Recruiting_Form"],
  ["Cuesta College", "CA", "JUCO", "Men", "Basketball", "https://www.cuestaathletics.com/sports/mbkb/recruiting"],
  ["Cuesta College", "CA", "JUCO", "Women", "Basketball", "https://www.cuestaathletics.com/sports/wbkb/recruiting"],
  ["Cypress College", "CA", "JUCO", "Women", "Basketball", "https://cypresschargers.com/sports/wbkb/WBB_Recruiting_Form"],
  ["Feather River College", "CA", "JUCO", "Men", "Basketball", "https://athletics.frc.edu/general/Recruiting_Questionnaire#"],
  ["Foothill College", "CA", "JUCO", "Women", "Basketball", "https://foothillowls.com/information/Recruiting_Questionnaire"],
  ["Fullerton College", "CA", "JUCO", "Men", "Basketball", "https://fchornets.com/sports/mbkb/Recruit_Form"],
  ["Fullerton College", "CA", "JUCO", "Women", "Basketball", "https://fchornets.com/sports/wbkb/Recruit_Form"],
  ["Grossmont College", "CA", "JUCO", "Both", "Basketball", "https://grossmontgriffins.com/information/Recruiting-Form"],
  ["Hope International University", "CA", "NAIA", "Both", "Basketball", "https://hiuroyals.com/sb_output.aspx?form=4"],
  ["Imperial Valley College", "CA", "JUCO", "Both", "Basketball", "https://athletics.imperial.edu/information/Recruit_Form"],
  ["Las Positas College", "CA", "JUCO", "Men", "Basketball", "https://athletics.laspositascollege.edu/sports/mbkb/Mens_hoops_SAIF"],
  ["Las Positas College", "CA", "JUCO", "Women", "Basketball", "https://athletics.laspositascollege.edu/sports/wbkb/Womens_hoops_SAIF"],
  ["Long Beach City College", "CA", "JUCO", "Men", "Basketball", "https://questionnaires.armssoftware.com/c93be5b03a8d"],
  ["Long Beach City College", "CA", "JUCO", "Women", "Basketball", "https://questionnaires.armssoftware.com/9938b9d716b8"],
  ["Los Angeles Pierce College", "CA", "JUCO", "Men", "Basketball", "https://lapcbrahmas.com/sports/recruits"],
  ["Rio Hondo College", "CA", "JUCO", "Women", "Basketball", "https://athletics.riohondo.edu/sports/wbkb/wbb_recruit_form"],
  ["Santa Monica College", "CA", "JUCO", "Men", "Basketball", "https://smccorsairs.com/sports/mbkb/copy_of_recruits-mbb"],
  ["Santa Monica College", "CA", "JUCO", "Women", "Basketball", "https://smccorsairs.com/sports/wbkb/Questionnaire"],
  ["Skyline College", "CA", "JUCO", "Men", "Basketball", "https://skylinecollegeathletics.com/sports/mbkb/Recruit_form"],
  ["Skyline College", "CA", "JUCO", "Women", "Basketball", "https://skylinecollegeathletics.com/sports/wbkb/Recruit_Form"],
  ["Taft College", "CA", "JUCO", "Women", "Basketball", "https://athletics.taftcollege.edu/sports/wbkb/recruit_form"],
  ["The Master's University and Seminary", "CA", "NAIA", "Men", "Basketball", "https://masters.tfaforms.net/217793"],
  ["Vanguard University of Southern California", "CA", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/d76ee7c4e279"],
  ["Vanguard University of Southern California", "CA", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/4c935b75ff1c"],
  ["Westcliff University", "CA", "NAIA", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/2408055c6c90"],
  ["Westcliff University", "CA", "NAIA", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/445ddf716404"],
  ["William Jessup University", "CA", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/4f79ee993235"],
  ["Regis University", "CO", "D2", "Women", "Basketball", "https://regisrangers.com/sb_output.aspx?form=15"],
  ["Trinidad State College", "CO", "JUCO", "Both", "Basketball", "https://tsctrojans.com/information/Prospective_Athlete_Form"],
  ["Albertus Magnus College", "CT", "D3", "Both", "Basketball", "https://admissions.albertus.edu/register/become_a_falcon"],
  ["Trinity College", "CT", "D3", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/e301fdcf22eb"],
  ["Trinity College", "CT", "D3", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/3c8a216bdc1e"],
  ["Gallaudet University", "DC", "D3", "Both", "Basketball", "https://apply.gallaudet.edu/register/UG_Athletics_Inquiry"],
  ["The Catholic University of America", "DC", "D3", "Women", "Basketball", "https://catholicathletics.com/sports/2023/7/12/cardinal-recruiting-center.aspx"],
  ["Wilmington University", "DE", "D2", "Men", "Basketball", "https://wildcats.athletics.wilmu.edu/sports/mbkb/recruitform"],
  ["Ave Maria University", "FL", "NAIA", "Men", "Basketball", "https://apply.avemaria.edu/register/?id=16837238-a198-474b-9fc3-28da3c2e6207"],
  ["Eckerd College", "FL", "D2", "Both", "Basketball", "https://eckerdtritons.com/sb_output.aspx?form=3&"],
  ["Florida Memorial University", "FL", "NAIA", "Both", "Basketball", "https://athletics.fmu.edu/sb_output.aspx?form=3"],
  ["Nova Southeastern University", "FL", "D2", "Men", "Basketball", "https://nsusharks.com/sb_output.aspx?form=3"],
  ["Polk State College", "FL", "JUCO", "Men", "Basketball", "https://polkeagles.com/sb_output.aspx?form=4"],
  ["Southeastern University", "FL", "NAIA", "Men", "Basketball", "https://fire.seu.edu/sb_output.aspx?form=10"],
  ["Southeastern University", "FL", "NAIA", "Women", "Basketball", "https://fire.seu.edu/sports/2015/10/28/GEN_1028152527.aspx"],
  ["Warner University", "FL", "NAIA", "Both", "Basketball", "https://apply.warner.edu/register/?id=cc449ecf-bd41-4c15-8f07-73316e150e76"],
  ["Albany State University", "GA", "D2", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/860ecec1e858"],
  ["Albany State University", "GA", "D2", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/e70622fd067c"],
  ["Central Georgia Technical College", "GA", "JUCO", "Both", "Basketball", "https://www.cgtctitans.com/information/Recruiting_Questionnaire"],
  ["Clark Atlanta University", "GA", "D2", "Men", "Basketball", "https://clarkatlantasports.com/sb_output.aspx?form=3"],
  ["College of Coastal Georgia", "GA", "NAIA", "Both", "Basketball", "https://coastalgeorgiasports.com/sb_output.aspx?form=3"],
  ["Columbus State University", "GA", "D2", "Men", "Basketball", "https://csucougars.com/sb_output.aspx?form=3"],
  ["Dalton State College", "GA", "NAIA", "Men", "Basketball", "https://dsroadrunners.com/sb_output.aspx?form=34"],
  ["Emmanuel University", "GA", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/07750ea48bb3"],
  ["Emmanuel University", "GA", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/d7116b9d26b2"],
  ["Life University", "GA", "NAIA", "Both", "Basketball", "https://liferunningeagles.com/sb_output.aspx?form=3"],
  ["Piedmont University", "GA", "D3", "Both", "Basketball", "https://piedmontlions.com/sb_output.aspx?form=3&&tab=0"],
  ["Shorter University", "GA", "D2", "Both", "Basketball", "https://goshorterhawks.com/sb_output.aspx?form=3"],
  ["Chaminade University of Honolulu", "HI", "D2", "Both", "Basketball", "https://goswords.com/sb_output.aspx?form=3"],
  ["Briar Cliff University", "IA", "NAIA", "Women", "Basketball", "https://bcuchargers.com/sb_output.aspx?form=3"],
  ["Central College", "IA", "D3", "Both", "Basketball", "https://admission.central.edu/register/?id=3e57e49e-decc-40a6-9367-e0ebb8ae0fad"],
  ["Graceland University Lamoni", "IA", "NAIA", "Men", "Basketball", "https://explore.graceland.edu/register/MBasketball-Questionnaire"],
  ["Graceland University Lamoni", "IA", "NAIA", "Women", "Basketball", "https://explore.graceland.edu/register/WBasketball_Questionnaire"],
  ["Grand View University", "IA", "NAIA", "Both", "Basketball", "https://gvvikings.com/sports/2023/5/26/recruiting-questionnaire.aspx"],
  ["Luther College", "IA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/cd4683205285"],
  ["Luther College", "IA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/af8039f4c2ad"],
  ["Upper Iowa University", "IA", "D2", "Both", "Basketball", "https://uiupeacocks.com/sb_output.aspx?form=3"],
  ["College of Southern Idaho", "ID", "JUCO", "Both", "Basketball", "https://athletics.csi.edu/sb_output.aspx?form=3"],
  ["North Idaho College", "ID", "JUCO", "Both", "Basketball", "https://www.nicathletics.com/sports/recruiting_form"],
  ["Augustana College", "IL", "D3", "Men", "Basketball", "https://forms.arirecruiting.com/augustana_basketball.m/recruitquestionnaire"],
  ["Augustana College", "IL", "D3", "Women", "Basketball", "https://forms.arirecruiting.com/augustana_basketball.w/recruitquestionnaire"],
  ["Carl Sandburg College", "IL", "JUCO", "Both", "Basketball", "https://sandburgchargers.com/recruits"],
  ["College of DuPage", "IL", "JUCO", "Women", "Basketball", "https://gochapsgo.com/sb_output.aspx?form=3"],
  ["Concordia University Chicago", "IL", "D3", "Men", "Basketball", "https://engage.cuchicago.edu/register/?id=15c63359-d620-45cc-a80d-412541e3d1c9"],
  ["Concordia University Chicago", "IL", "D3", "Women", "Basketball", "https://engage.cuchicago.edu/register/?id=813cc5e3-0078-4dcb-b53f-4af95566ccf6"],
  ["Danville Area Community College", "IL", "JUCO", "Both", "Basketball", "https://danvillejaguars.com/sb_output.aspx?form=3"],
  ["Joliet Junior College", "IL", "JUCO", "Both", "Basketball", "https://jjcwolves.com/sb_output.aspx?form=3"],
  ["Lincoln Land Community College", "IL", "JUCO", "Both", "Basketball", "https://lincolnlandloggers.com/sb_output.aspx?form=3"],
  ["McHenry County College", "IL", "JUCO", "Both", "Basketball", "https://www.mccscots.com/information/contact_us"],
  ["McKendree University", "IL", "D2", "Men", "Basketball", "https://mckbearcats.com/sb_output.aspx?form=3"],
  ["Oakton College", "IL", "JUCO", "Both", "Basketball", "https://oakton-owls.com/sb_output.aspx?form=4"],
  ["Olivet Nazarene University", "IL", "NAIA", "Men", "Basketball", "https://www.olivet.edu/mens-basketball-inquiry-form/"],
  ["Olivet Nazarene University", "IL", "NAIA", "Women", "Basketball", "https://olivet.formstack.com/forms/wbk_inquiry"],
  ["Prairie State College", "IL", "JUCO", "Both", "Basketball", "https://prairiestateathletics.com/sb_output.aspx?form=3"],
  ["Roosevelt University", "IL", "D2", "Men", "Basketball", "https://rooseveltlakers.com/sb_output.aspx?form=3"],
  ["Saint Xavier University", "IL", "NAIA", "Women", "Basketball", "https://sxucougars.com/sports/2023/3/23/10289_133240725259794192.aspx"],
  ["South Suburban College", "IL", "JUCO", "Both", "Basketball", "https://www.ssc.edu/athletics/prospective-athlete-form/"],
  ["University of Illinois Springfield", "IL", "D2", "Both", "Basketball", "https://uisprairiestars.com/sb_output.aspx?form=3"],
  ["Wheaton College", "IL", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/aeeb5bf5ed9a"],
  ["Wheaton College", "IL", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/40eaa2d6256d"],
  ["Franklin College", "IN", "D3", "Women", "Basketball", "https://pursue.franklincollege.edu/register/?id=f4371d1e-bdd6-4dae-9b75-25d378dd575c"],
  ["Hanover College", "IN", "D3", "Men", "Basketball", "https://www.hanover.edu/athletics/men/basketball/recruitmentform"],
  ["Hanover College", "IN", "D3", "Women", "Basketball", "https://www.hanover.edu/athletics/women/basketball/recruitmentform"],
  ["Huntington University", "IN", "NAIA", "Both", "Basketball", "https://admissions.huntington.edu/register/?id=40ffc9d0-8305-4dea-af69-5b0bab7cc6ae"],
  ["Indiana University Kokomo", "IN", "NAIA", "Both", "Basketball", "https://iukcougars.com/sb_output.aspx?form=3"],
  ["Indiana University Northwest", "IN", "NAIA", "Both", "Basketball", "https://iunredhawks.com/sb_output.aspx?form=3"],
  ["Indiana Wesleyan University", "IN", "NAIA", "Women", "Basketball", "https://iwuwildcats.com/sb_output.aspx?form=3"],
  ["Marian University", "IN", "NAIA", "Both", "Basketball", "https://muknights.com/sb_output.aspx?form=3"],
  ["Vincennes University", "IN", "JUCO", "Both", "Basketball", "https://govutrailblazers.com/future-blazers/commitment"],
  ["Benedictine College", "KS", "NAIA", "Both", "Basketball", "https://apply.benedictine.edu/register/athleticquestionnaire"],
  ["Bethany College", "KS", "NAIA", "Women", "Basketball", "https://bethanybison.com/sb_output.aspx?form=6"],
  ["Dodge City Community College", "KS", "JUCO", "Both", "Basketball", "https://goconqs.com/sb_output.aspx?form=22"],
  ["Fort Hays State University", "KS", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/702e856e2691"],
  ["Fort Hays State University", "KS", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/8483b1bc92cc"],
  ["Pittsburg State University", "KS", "D2", "Both", "Basketball", "https://pittstategorillas.com/sb_output.aspx?form=3"],
  ["Lindsey Wilson College", "KY", "NAIA", "Both", "Basketball", "https://lindseyathletics.com/sb_output.aspx?form=3"],
  ["University of Pikeville", "KY", "NAIA", "Both", "Basketball", "https://upikebears.com/sb_output.aspx?form=3"],
  ["University of the Cumberlands", "KY", "NAIA", "Both", "Basketball", "https://cumberlandspatriots.com/sb_output.aspx?form=7"],
  ["Delgado Community College", "LA", "JUCO", "Both", "Basketball", "https://delgadoathletics.com/sb_output.aspx?form=12"],
  ["Dillard University", "LA", "NAIA", "Men", "Basketball", "https://dillardbleudevils.com/forms/Men-s_Basketball_Questionnaire#"],
  ["Dillard University", "LA", "NAIA", "Women", "Basketball", "https://dillardbleudevils.com/forms/Women-s_Basketball_Questionnaire#"],
  ["Louisiana State University Alexandria", "LA", "NAIA", "Both", "Basketball", "https://lsuagenerals.com/sb_output.aspx?form=3"],
  ["Emmanuel College", "MA", "D3", "Women", "Basketball", "https://apply.emmanuel.edu/register/wbb"],
  ["Springfield College", "MA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/8d8ccb430486"],
  ["Springfield College", "MA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/935365084e26"],
  ["Baltimore City Community College", "MD", "JUCO", "Both", "Basketball", "https://bcccpanthers.com/sb_output.aspx?form=3"],
  ["Bowie State University", "MD", "D2", "Both", "Basketball", "https://bsubulldogs.com/sb_output.aspx?form=3"],
  ["Cecil College", "MD", "JUCO", "Both", "Basketball", "https://cecilathletics.com/student_athlete/Get_Recruited-_Prospective_Athlete_Inquiry"],
  ["Chesapeake College", "MD", "JUCO", "Both", "Basketball", "https://www.letsgoskipjacks.com/Prospective_Student_Athlete_Form"],
  ["Harford Community College", "MD", "JUCO", "Both", "Basketball", "https://harfordathletics.com/sb_output.aspx?form=3"],
  ["Howard Community College", "MD", "JUCO", "Both", "Basketball", "https://howardccdragons.com/sb_output.aspx?form=3"],
  ["Montgomery College", "MD", "JUCO", "Both", "Basketball", "https://www.mcraptors.com/information/Prospective_Athlete_Form"],
  ["Colby College", "ME", "D3", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/2ce9244a668a"],
  ["Colby College", "ME", "D3", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/d5309b503137"],
  ["University of Maine at Presque Isle", "ME", "D3", "Both", "Basketball", "https://www.umpi.edu/forms/prospective-student-athlete-form/"],
  ["Cornerstone University", "MI", "NAIA", "Both", "Basketball", "https://connect.cornerstone.edu/register/recruitme"],
  ["Macomb Community College", "MI", "JUCO", "Both", "Basketball", "https://macombmonarchs.com/sb_output.aspx?form=3"],
  ["Madonna University", "MI", "NAIA", "Both", "Basketball", "https://mucrusaders.com/sb_output.aspx?form=3"],
  ["Northwood University", "MI", "D2", "Both", "Basketball", "https://application.northwood.edu/register/SAProspectForm"],
  ["Schoolcraft Community College District", "MI", "JUCO", "Both", "Basketball", "https://www.schoolcraftocelots.com/Recruiting_Questionnaire_2"],
  ["Wayne State University", "MI", "D2", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/e81764f30cb6"],
  ["Wayne State University", "MI", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/89b37fc166d9"],
  ["Minnesota State University Moorhead", "MN", "D2", "Both", "Basketball", "https://www.msumdragons.com/sb_output.aspx?form=24"],
  ["Riverland Community College", "MN", "JUCO", "Both", "Basketball", "https://www.riverlandbluedevils.com/information/recruit-form"],
  ["Winona State University", "MN", "D2", "Both", "Basketball", "https://winonastatewarriors.com/sb_output.aspx?form=3"],
  ["Drury University", "MO", "D2", "Both", "Basketball", "https://drurypanthers.com/sb_output.aspx?form=3&tab=recruitquestionnaire"],
  ["Harris Stowe State University", "MO", "NAIA", "Both", "Basketball", "https://hornetsathletics.com/sb_output.aspx?form=3"],
  ["Mission University", "MO", "NAIA", "Both", "Basketball", "https://gopatriotathletics.com/sb_output.aspx?form=3"],
  ["Missouri University of Science and Technology", "MO", "D2", "Both", "Basketball", "https://minerathletics.com/sb_output.aspx?form=3"],
  ["Saint Louis Community College", "MO", "JUCO", "Men", "Basketball", "https://www.archersathletics.com/recruits/Recruiting_Questionnaire"],
  ["Truman State University", "MO", "D2", "Both", "Basketball", "https://connect.truman.edu/register/AthleticProspectQuestionnaire"],
  ["Webster University", "MO", "D3", "Both", "Basketball", "https://applywu.webster.edu/register/athletics_questionnaire"],
  ["William Woods University", "MO", "NAIA", "Both", "Basketball", "https://wwuowls.com/sb_output.aspx?form=3"],
  ["Coahoma Community College", "MS", "JUCO", "Both", "Basketball", "https://coahomasports.com/sb_output.aspx?form=3"],
  ["Hinds Community College", "MS", "JUCO", "Both", "Basketball", "https://sports.hindscc.edu/sb_output.aspx?form=27"],
  ["Jones College", "MS", "JUCO", "Both", "Basketball", "https://jcbobcats.com/sb_output.aspx?form=3"],
  ["Northwest Mississippi Community College", "MS", "JUCO", "Both", "Basketball", "https://nwccrangers.com/sb_output.aspx?form=3"],
  ["William Carey University", "MS", "NAIA", "Both", "Basketball", "https://careyathletics.com/sb_output.aspx?form=3"],
  ["Fayetteville State University", "NC", "D2", "Both", "Basketball", "https://fsubroncos.com/sb_output.aspx?form=3"],
  ["Johnson C. Smith University", "NC", "D2", "Both", "Basketball", "https://goldenbullsports.com/sb_output.aspx?form=3&&tab=4"],
  ["Livingstone College", "NC", "D2", "Both", "Basketball", "https://bluebearathletics.com/sb_output.aspx?form=3"],
  ["Mayville State University", "ND", "NAIA", "Men", "Basketball", "https://msucomets.com/sb_output.aspx?form=4"],
  ["Mayville State University", "ND", "NAIA", "Women", "Basketball", "https://msucomets.com/sb_output.aspx?form=22"],
  ["Bellevue University", "NE", "NAIA", "Men", "Basketball", "https://www.bubruins.com/sports/mbkb/prospectiveathlete"],
  ["Midland University", "NE", "NAIA", "Both", "Basketball", "https://connect.midlandu.edu/register/?id=229ba8c2-0755-4d16-a090-dc329a054f96&sys:sport:sport=3679596d-2afd-43a4-8d2e-3091855d078b&sys:field:primary_activity=3679596d-2afd-43a4-8d2e-3091855d078b"],
  ["Southeast Community College Area", "NE", "JUCO", "Both", "Basketball", "https://sccbobcats.com/sb_output.aspx?form=3"],
  ["Bloomfield College of Montclair State University", "NJ", "D2", "Both", "Basketball", "https://bcbearsathletics.com/sb_output.aspx?form=6"],
  ["Centenary University", "NJ", "D3", "Men", "Basketball", "https://centenarycyclones.com/sb_output.aspx?form=23"],
  ["Centenary University", "NJ", "D3", "Women", "Basketball", "https://centenarycyclones.com/sb_output.aspx?form=11"],
  ["Drew University", "NJ", "D3", "Both", "Basketball", "https://drewrangers.com/sports/2017/1/19/recruiting-center"],
  ["Fairleigh Dickinson University-Florham", "NJ", "D3", "Men", "Basketball", "https://docs.google.com/forms/d/e/1FAIpQLSdGa2RvqVbSvTRobpU6tWoTutt2sH4MgxyR8gaLTnK--mbNrQ/viewform"],
  ["Ocean County College", "NJ", "JUCO", "Both", "Basketball", "https://occvikings.com/student_athletes/recruiting_form"],
  ["Ramapo College of New Jersey", "NJ", "D3", "Men", "Basketball", "https://ramapoathletics.com/sports/2018/10/19/mens-basketball-prospective-student-athletes"],
  ["Rutgers University Camden", "NJ", "D3", "Both", "Basketball", "https://scarletraptors.com/sb_output.aspx?form=3"],
  ["University of the Southwest", "NM", "NAIA", "Both", "Basketball", "https://uswathletics.com/sb_output.aspx?form=3"],
  ["College of Southern Nevada", "NV", "JUCO", "Both", "Basketball", "https://www.csncoyotes.com/sb_output.aspx?form=3"],
  ["CUNY Bernard M Baruch College", "NY", "D3", "Both", "Basketball", "https://athletics.baruch.cuny.edu/sb_output.aspx?form=3"],
  ["CUNY Brooklyn College", "NY", "D3", "Both", "Basketball", "https://brooklyncollegeathletics.com/sb_output.aspx?form=3"],
  ["CUNY City College", "NY", "D3", "Men", "Basketball", "https://ccnyathletics.com/sb_output.aspx?form=48"],
  ["CUNY City College", "NY", "D3", "Women", "Basketball", "https://ccnyathletics.com/sb_output.aspx?form=49"],
  ["CUNY Hostos Community College", "NY", "JUCO", "Both", "Basketball", "https://hostosathletics.com/sb_output.aspx?form=3"],
  ["CUNY John Jay College of Criminal Justice", "NY", "D3", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/a17216310a29"],
  ["CUNY John Jay College of Criminal Justice", "NY", "D3", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/4e661210cff8"],
  ["CUNY Kingsborough Community College", "NY", "JUCO", "Both", "Basketball", "https://kccathletics.com/sb_output.aspx?form=3"],
  ["CUNY Lehman College", "NY", "D3", "Both", "Basketball", "https://lehmanathletics.com/sb_output.aspx?form=3"],
  ["CUNY Queens College", "NY", "D2", "Both", "Basketball", "https://queensknights.com/sb_output.aspx?form=3"],
  ["CUNY Queensborough Community College", "NY", "JUCO", "Both", "Basketball", "https://qcctigers.com/sb_output.aspx?form=3"],
  ["CUNY York College", "NY", "D3", "Both", "Basketball", "https://yorkathletics.com/sb_output.aspx?form=3&tab=prospectiveathleteform"],
  ["Cayuga County Community College", "NY", "JUCO", "Both", "Basketball", "https://cayugaspartans.com/information/forms/athletic_questionnaire"],
  ["Elmira College", "NY", "D3", "Both", "Basketball", "https://apply.elmira.edu/register/athletic_inquiry"],
  ["Hilbert College", "NY", "D3", "Women", "Basketball", "https://hilberthawks.com/sports/2022/7/19/questionnaire-forms-page.aspx"],
  ["Hobart William Smith Colleges", "NY", "D3", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/a422182dfac6"],
  ["Hobart William Smith Colleges", "NY", "D3", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/da1a0387d706"],
  ["Houghton University", "NY", "D3", "Both", "Basketball", "https://admission.houghton.edu/register/?id=1f080f34-18b1-411b-a620-27042f36fe6d"],
  ["Hudson Valley Community College", "NY", "JUCO", "Both", "Basketball", "https://www.hvccathletics.com/student-athlete-resources/interest-form"],
  ["Jamestown Community College", "NY", "JUCO", "Both", "Basketball", "https://jccjayhawks.com/recruits/prospective-jayhawk"],
  ["Mount Saint Mary College", "NY", "D3", "Women", "Basketball", "https://go.msmc.edu/register/womensbasketballinq"],
  ["Nassau Community College", "NY", "JUCO", "Both", "Basketball", "https://nassaulions.com/sb_output.aspx?form=3"],
  ["Onondaga Community College", "NY", "JUCO", "Both", "Basketball", "https://onondagalazers.com/sb_output.aspx?form=104"],
  ["SUNY Brockport", "NY", "D3", "Men", "Basketball", "https://gobrockport.com/sb_output.aspx?form=6"],
  ["SUNY Buffalo State University", "NY", "D3", "Men", "Basketball", "https://buffalostateathletics.com/sb_output.aspx?form=3"],
  ["SUNY Buffalo State University", "NY", "D3", "Women", "Basketball", "https://docs.google.com/forms/d/e/1FAIpQLSdnwK90ft1kqK1Ofz1S5u7fBgIDlmv0Y39d_w1bV-nDHPGymg/viewform"],
  ["SUNY College at Geneseo", "NY", "D3", "Men", "Basketball", "https://geneseoknights.com/sports/2022/7/12/mens-basketball-recruiting-form"],
  ["SUNY College at Geneseo", "NY", "D3", "Women", "Basketball", "https://geneseoknights.com/sports/2022/7/12/womens-basketball-recruiting-form.aspx"],
  ["SUNY College of Agriculture and Technology at Cobleskill", "NY", "D3", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/758153303df4"],
  ["SUNY College of Agriculture and Technology at Cobleskill", "NY", "D3", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/eaa7e8f66325"],
  ["SUNY College of Technology at Alfred", "NY", "D3", "Both", "Basketball", "https://alfredstateathletics.com/sb_output.aspx?form=3"],
  ["SUNY College of Technology at Canton", "NY", "D3", "Men", "Basketball", "https://rooathletics.com/sb_output.aspx?form=3"],
  ["SUNY College of Technology at Canton", "NY", "D3", "Women", "Basketball", "https://rooathletics.com/sb_output.aspx?frform=10"],
  ["SUNY Corning Community College", "NY", "JUCO", "Both", "Basketball", "https://redbaronsathletics.com/recruits/Athletic_Questionnaire_New"],
  ["SUNY Old Westbury", "NY", "D3", "Men", "Basketball", "https://apply.oldwestbury.edu/register/?id=6a60a12d-f8d7-44ca-9166-753854b8d4f7"],
  ["SUNY Oneonta", "NY", "D3", "Men", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=1733&sportid=15"],
  ["SUNY Oneonta", "NY", "D3", "Women", "Basketball", "https://college.jumpforward.com/questionnaire.aspx?iid=1733&sportid=3"],
  ["SUNY at Purchase College", "NY", "D3", "Both", "Basketball", "https://purchasecollegeathletics.com/sb_output.aspx?form=3"],
  ["St. Joseph's University New York", "NY", "D3", "Men", "Basketball", "https://sjliathletics.com/sports/2023/12/11/recruiting-form.aspx"],
  ["State University of New York at Plattsburgh", "NY", "D3", "Men", "Basketball", "https://gocardinalsports.com/sb_output.aspx?frform=3"],
  ["State University of New York at Plattsburgh", "NY", "D3", "Women", "Basketball", "https://gocardinalsports.com/sb_output.aspx?frform=5"],
  ["Sullivan County Community College", "NY", "JUCO", "Both", "Basketball", "https://sullivangenerals.com/sb_output.aspx?form=3"],
  ["Yeshiva University", "NY", "D3", "Both", "Basketball", "https://yumacs.com/sb_output.aspx?form=3"],
  ["Central State University", "OH", "D2", "Both", "Basketball", "https://maraudersports.com/sb_output.aspx?form=3"],
  ["Lorain County Community College", "OH", "JUCO", "Both", "Basketball", "http://athletics.lorainccc.edu/x/h6if6"],
  ["Mount St. Joseph University", "OH", "D3", "Women", "Basketball", "https://msjlions.com/sb_output.aspx?form=16"],
  ["Wilmington College", "OH", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/3a4b46e86ffd"],
  ["Wilmington College", "OH", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/aa5ec38db379"],
  ["Murray State College", "OK", "JUCO", "Both", "Basketball", "https://mscaggies.com/sb_output.aspx?form=3"],
  ["Northeastern State University", "OK", "D2", "Both", "Basketball", "https://goriverhawksgo.com/sb_output.aspx?form=3"],
  ["Southwestern Oklahoma State University", "OK", "D2", "Both", "Basketball", "https://swosuathletics.com/sb_output.aspx?form=4"],
  ["Southern Oregon University", "OR", "NAIA", "Both", "Basketball", "https://souraiders.com/sb_output.aspx?form=8"],
  ["Willamette University", "OR", "D3", "Both", "Basketball", "https://apply.willamette.edu/register/varsity_sport_inquiry"],
  ["Community College of Beaver County", "PA", "JUCO", "Men", "Basketball", "https://ccbctitans.com/information/recruits/Recruit_Questionnaire#"],
  ["Delaware County Community College", "PA", "JUCO", "Men", "Basketball", "https://www.dcccphantoms.com/recruits/questionnaire"],
  ["Delaware Valley University", "PA", "D3", "Men", "Basketball", "https://athletics.delval.edu/sb_output.aspx?form=4"],
  ["Delaware Valley University", "PA", "D3", "Women", "Basketball", "https://athletics.delval.edu/sb_output.aspx?form=7"],
  ["Geneva College", "PA", "D3", "Both", "Basketball", "https://apply.geneva.edu/register/athletic_questionnaire?sys:sport:sport=fde5c3d4-be1a-4637-bd55-f3e7ac30ff36"],
  ["Harrisburg Area Community College", "PA", "JUCO", "Men", "Basketball", "https://hacchawks.com/information/Recruit_Form"],
  ["Holy Family University", "PA", "D2", "Both", "Basketball", "https://athletics.holyfamily.edu/sb_output.aspx?form=3"],
  ["Misericordia University", "PA", "D3", "Men", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/ec164add8c50"],
  ["Misericordia University", "PA", "D3", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/d0fe802ed3de"],
  ["Moravian University", "PA", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/eab64323689a"],
  ["Moravian University", "PA", "D3", "Women", "Basketball", "https://questionnaires.armssoftware.com/26b635ea2d6e"],
  ["Saint Vincent College", "PA", "D3", "Both", "Basketball", "https://connect.stvincent.edu/register/?id=8abdc507-4811-4368-9e52-6d41f41ed9e4"],
  ["Seton Hill University", "PA", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/3b2aeaddfad1"],
  ["Seton Hill University", "PA", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/abeb5dfe7c4e"],
  ["Westminster College", "PA", "D3", "Men", "Basketball", "https://athletics.westminster.edu/sb_output.aspx?frform=1"],
  ["Westminster College", "PA", "D3", "Women", "Basketball", "https://athletics.westminster.edu/sb_output.aspx?frform=4"],
  ["Westmoreland County Community College", "PA", "JUCO", "Men", "Basketball", "https://athletics.westmoreland.edu/recruit/questionnaire#"],
  ["Anderson University", "SC", "D3", "Men", "Basketball", "https://questionnaires.armssoftware.com/13b41eeafb96"],
  ["Converse University", "SC", "D2", "Both", "Basketball", "https://govalkyries.com/sb_output.aspx?form=3"],
  ["Lander University", "SC", "D2", "Both", "Basketball", "https://admissions.lander.edu/register/?id=624668c2-bbcb-45da-9467-0ec072c759e7"],
  ["Augustana University", "SD", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/297245d9b097"],
  ["Augustana University", "SD", "D2", "Women", "Basketball", "https://questionnaires.armssoftware.com/90510c140c44"],
  ["Christian Brothers University", "TN", "D2", "Both", "Basketball", "https://cbubucs.com/sb_output.aspx?form=3"],
  ["Columbia State Community College", "TN", "JUCO", "Both", "Basketball", "https://athletics.columbiastate.edu/recruit"],
  ["Cumberland University", "TN", "NAIA", "Both", "Basketball", "https://gocumberlandathletics.com/sb_output.aspx?form=3"],
  ["Fisk University", "TN", "NAIA", "Both", "Basketball", "https://fiskathletics.com/sid_questionnaire#"],
  ["Le Moyne Owen College", "TN", "D2", "Both", "Basketball", "https://athletics.loc.edu/sb_output.aspx?form=3"],
  ["Maryville College", "TN", "D3", "Men", "Basketball", "https://mcscots.com/sports/2024/4/3/mens-basketball-recruiting-form.aspx"],
  ["Maryville College", "TN", "D3", "Women", "Basketball", "https://mcscots.com/sports/2024/4/10/womens-basketball-recruiting-form.aspx"],
  ["Milligan University", "TN", "NAIA", "Both", "Basketball", "https://go.milligan.edu/register/athleticprospect"],
  ["Union University", "TN", "D2", "Women", "Basketball", "https://uuathletics.com/sb_output.aspx?form=3"],
  ["Angelo State University", "TX", "D2", "Both", "Basketball", "https://angelosports.com/sb_output.aspx?form=3"],
  ["Clarendon College", "TX", "JUCO", "Both", "Basketball", "https://www.clarendonbulldogs.com/information/recruiting-form"],
  ["Hardin-Simmons University", "TX", "D3", "Both", "Basketball", "https://hsuathletics.com/sb_output.aspx?form=3"],
  ["Huston Tillotson University", "TX", "NAIA", "Women", "Basketball", "https://htramsathletics.com/sb_output.aspx?form=3"],
  ["Midwestern State University", "TX", "D2", "Both", "Basketball", "https://msumustangs.com/sb_output.aspx?form=3"],
  ["St. Mary's University", "TX", "D2", "Both", "Basketball", "https://rattlerathletics.com/sb_output.aspx?form=5"],
  ["Trinity University", "TX", "D3", "Men", "Basketball", "https://docs.google.com/forms/d/e/1FAIpQLScu-Pqz6SUzDkqzSEsExf7yYCU0WoB1mjSGBylHlFuaBtRSoQ/viewform?usp=sf_link"],
  ["University of Texas Permian Basin", "TX", "D2", "Both", "Basketball", "https://utpbfalcons.com/sb_output.aspx?form=4"],
  ["Wayland Baptist University", "TX", "NAIA", "Women", "Basketball", "https://admissions.wbu.edu/register/ProspectiveAthleteForm"],
  ["Salt Lake Community College", "UT", "JUCO", "Both", "Basketball", "https://slccbruins.com/sb_output.aspx?form=3"],
  ["Snow College", "UT", "JUCO", "Both", "Basketball", "https://snowbadgers.com/sb_output.aspx?form=3"],
  ["Averett University", "VA", "D3", "Both", "Basketball", "https://averettcougars.com/sb_output.aspx?form=3"],
  ["Bluefield University", "VA", "NAIA", "Men", "Basketball", "https://www.bluefield.edu/athletic-recruitment-questionnaire/"],
  ["Bridgewater College", "VA", "D3", "Men", "Basketball", "https://bridgewatereagles.com/sports/2022/5/24/basketball-prospective-recruits.aspx"],
  ["Bridgewater College", "VA", "D3", "Women", "Basketball", "https://bridgewatereagles.com/sports/2022/5/25/basketball-recruits"],
  ["Marymount University", "VA", "D3", "Men", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/96f75e05de5e"],
  ["Marymount University", "VA", "D3", "Women", "Basketball", "https://my.armssoftware.com/arms/public/questionnaire/bd9d8b44ed1a"],
  ["University of Virginia's College at Wise", "VA", "D2", "Men", "Basketball", "https://questionnaires.armssoftware.com/502010be1182"],
  ["University of Virginia's College at Wise", "VA", "D2", "Women", "Basketball", "http://my.armssoftware.com/arms/public/questionnaire/23bb5df52d76"],
  ["Virginia Union University", "VA", "D2", "Both", "Basketball", "https://vuusports.com/sb_output.aspx?form=3"],
  ["Spokane Falls Community College", "WA", "JUCO", "Both", "Basketball", "https://athletics.spokane.edu/information/recruiting-questionnaire"],
  ["Walla Walla University", "WA", "NAIA", "Both", "Basketball", "https://uwolves.com/sb_output.aspx?form=3"],
  ["Milwaukee Area Technical College", "WI", "JUCO", "Both", "Basketball", "https://www.matcstormers.com/sports/2026/6/24/prospective-athlete-form.aspx"],
  ["Bluefield State University", "WV", "D2", "Both", "Basketball", "https://gobstate.com/sb_output.aspx?form=3"],
  ["Salem University", "WV", "D2", "Women", "Basketball", "https://salemtigers.com/sb_output.aspx?form=6"],
  ["West Virginia State University", "WV", "D2", "Both", "Basketball", "https://wvsuyellowjackets.com/sb_output.aspx?form=3"],
  ["Central Wyoming College", "WY", "JUCO", "Both", "Basketball", "https://www.rustlerathletics.com/recruits/recruit_questionnaire"],
  ["Eastern Wyoming College", "WY", "JUCO", "Both", "Basketball", "https://ewc.wy.edu/athletics/athletic-recruit-information-form/"],
  // Baseball push, part one, 2026-12-03: Division I programs missing a baseball
  // form, found by searching each athletics site, plus JumpForward baseball
  // forms (sport 16) at colleges already listed for another sport. Kept: forms
  // whose own heading names the college and baseball, all-sport prospect forms
  // whose own sport menu lists baseball, and JumpForward forms whose welcome
  // line names baseball. Left out: Florida State (a promo page, no form),
  // Nicholls (FieldLevel only), Towson (its page links an alumni form) and
  // JumpForward links at Indiana State, UT Arlington and Wofford whose welcome
  // line does not name baseball. Jacksonville, Seattle U and Florida use the
  // form their own baseball recruiting page links to.
  ["Alabama A&M University", "AL", "D1", "Men", "Baseball", "https://aamusports.com/sb_output.aspx?form=3"],
  ["Alabama State University", "AL", "D1", "Men", "Baseball", "https://secureq.scoutwareforms.net/q/alasu_base/l18e1.html"],
  ["University of Alabama at Birmingham", "AL", "D1", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=1683&sportid=16"],
  ["University of South Alabama", "AL", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/0aa1eaa3b6a1"],
  ["Henderson State University", "AR", "D2", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=503&sportid=16"],
  ["University of Arizona", "AZ", "D1", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=375&sportid=16"],
  ["California Baptist University", "CA", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/3e0f4ae02512"],
  ["California State University, Los Angeles", "CA", "D2", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=1727&sportid=16"],
  ["California State University, Sacramento", "CA", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/0c71f537b813"],
  ["San Diego State University", "CA", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/9a4f4a7c7e17"],
  ["San Jose State University", "CA", "D1", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=533&sportid=16"],
  ["Santa Clara University", "CA", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/6daf02678177"],
  ["University of California, Los Angeles", "CA", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/a178ffd4710a"],
  ["University of California, Riverside", "CA", "D1", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=1631&sportid=16"],
  ["University of California, Santa Barbara", "CA", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/89abc00370bd"],
  ["University of the Pacific", "CA", "D1", "Men", "Baseball", "https://my.armssoftware.com/arms/public/questionnaire/09256fb6a788"],
  ["Central Connecticut State University", "CT", "D1", "Men", "Baseball", "https://ccsubluedevils.com/sports/bsb/BSB_PSA_Questionnaire"],
  ["Fairfield University", "CT", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/27400d5769c2"],
  ["Yale University", "CT", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/b5c51c6c9d7f"],
  ["Bethune-Cookman University", "FL", "D1", "Men", "Baseball", "https://bcuathletics.com/sb_output.aspx?form=18"],
  ["Florida A&M University", "FL", "D1", "Men", "Baseball", "https://famuathletics.com/sb_output.aspx?form=6"],
  ["Florida Gulf Coast University", "FL", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/c43707b36dc2"],
  ["Florida International University", "FL", "D1", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=376&sportid=16"],
  ["Jacksonville University", "FL", "D1", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=566&sportid=16"],
  ["Stetson University", "FL", "D1", "Men", "Baseball", "https://my.armssoftware.com/arms/public/questionnaire/2978538c6b30"],
  ["University of Florida", "FL", "D1", "Men", "Baseball", "https://questionnaire.acsathletics.com/Questionnaire/Questionnaire.aspx?q=2366&s=4544&o=141"],
  ["Georgia Southern University", "GA", "D1", "Men", "Baseball", "https://my.armssoftware.com/arms/public/questionnaire/e80c47d9c5f7"],
  ["Georgia State University", "GA", "D1", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=564&sportid=16"],
  ["Kennesaw State University", "GA", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/cc094b36b14e"],
  ["Mercer University", "GA", "D1", "Men", "Baseball", "https://mercerbears.com/sb_output.aspx?form=55"],
  ["University of West Georgia", "GA", "D1", "Men", "Baseball", "https://my.armssoftware.com/arms/public/questionnaire/7e4e50bc96ec"],
  ["Iowa Western Community College", "IA", "JUCO", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=428&sportid=16"],
  ["Illinois State University", "IL", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/c098642e5c41"],
  ["Northern Illinois University", "IL", "D1", "Men", "Baseball", "https://my.armssoftware.com/arms/public/questionnaire/a5f0cbb070dc"],
  ["Southern Illinois University", "IL", "D1", "Men", "Baseball", "https://siusalukis.com/form/123"],
  ["Southern Illinois University Edwardsville", "IL", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/7940b0a9c8e7"],
  ["Butler University", "IN", "D1", "Men", "Baseball", "https://adm.butler.edu/register/athleticinterest"],
  ["Indiana University Bloomington", "IN", "D1", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=436&sportid=16"],
  ["University of Notre Dame", "IN", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/42f77fbd4f94"],
  ["Kansas State University", "KS", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/f267cefffed9"],
  ["University of Kansas", "KS", "D1", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=332&sportid=16"],
  ["Bellarmine University", "KY", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/1998a14b0b0d"],
  ["Eastern Kentucky University", "KY", "D1", "Men", "Baseball", "https://ekusports.com/sb_output.aspx?form=47"],
  ["Morehead State University", "KY", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/551985e2760f"],
  ["Murray State University", "KY", "D1", "Men", "Baseball", "https://goracers.com/sb_output.aspx?form=95"],
  ["Northern Kentucky University", "KY", "D1", "Men", "Baseball", "https://dashboard.motionsports.io/rf?id=9d242612-5a5b-4b45-a228-63e0eb0e8281"],
  ["University of Louisville", "KY", "D1", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=502&sportid=16"],
  ["Louisiana State University", "LA", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/835a9efffd68"],
  ["Southeastern Louisiana University", "LA", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/d37bd3ec5aa7"],
  ["College of the Holy Cross", "MA", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/1ea7bf265b38"],
  ["Northeastern University", "MA", "D1", "Men", "Baseball", "https://my.armssoftware.com/arms/public/questionnaire/ad9e630f8c82"],
  ["Stonehill College", "MA", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/649a4e97e881"],
  ["University of Massachusetts Amherst", "MA", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/f58a1d8ad5b5"],
  ["Oakland University", "MI", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/5d38c2a5700c"],
  ["Western Michigan University", "MI", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/142c11829090"],
  ["Southeast Missouri State University", "MO", "D1", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=315&sportid=16"],
  ["Jackson State University", "MS", "D1", "Men", "Baseball", "https://gojsutigers.com/sb_output.aspx?form=3"],
  ["Appalachian State University", "NC", "D1", "Men", "Baseball", "https://my.armssoftware.com/arms/public/questionnaire/1806917b9414"],
  ["Campbell University", "NC", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/e44a31cb3acd"],
  ["High Point University", "NC", "D1", "Men", "Baseball", "https://my.armssoftware.com/arms/public/questionnaire/ead654500ffd"],
  ["North Carolina A&T State University", "NC", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/783130828c0d"],
  ["North Carolina State University", "NC", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/98b682b126d2"],
  ["Queens University of Charlotte", "NC", "D1", "Men", "Baseball", "https://queensathletics.com/sb_output.aspx?form=3"],
  ["University of North Carolina Asheville", "NC", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/cab90a80b235"],
  ["University of North Carolina Greensboro", "NC", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/951706b3b76a"],
  ["Western Carolina University", "NC", "D1", "Men", "Baseball", "https://catamountsports.com/sb_output.aspx?form=5"],
  ["Fairleigh Dickinson University", "NJ", "D1", "Men", "Baseball", "http://college.jumpforward.com/questionnaire.aspx?iid=475&sportid=16"],
  ["Monmouth University", "NJ", "D1", "Men", "Baseball", "http://college.jumpforward.com/questionnaire.aspx?iid=518&sportid=16"],
  ["New Jersey Institute of Technology", "NJ", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/ff10b8de6d25"],
  ["Rider University", "NJ", "D1", "Men", "Baseball", "https://gobroncs.com/sb_output.aspx?form=18"],
  ["Seton Hall University", "NJ", "D1", "Men", "Baseball", "https://my.armssoftware.com/arms/public/questionnaire/41af470209be"],
  ["University of Nevada, Las Vegas", "NV", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/7196d40882c9"],
  ["University of Nevada, Reno", "NV", "D1", "Men", "Baseball", "https://my.armssoftware.com/arms/public/questionnaire/68af4a7722d9"],
  ["Binghamton University", "NY", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/46efc7d72a9f"],
  ["Canisius University", "NY", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/8b8787f5d64c"],
  ["Cornell University", "NY", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/3f879e62e3bf"],
  ["Fordham University", "NY", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/f77126ea860b"],
  ["Hofstra University", "NY", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/48b5822b452f"],
  ["Le Moyne College", "NY", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/58e8a7ff6c46"],
  ["Long Island University", "NY", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/5ea383a3edc6"],
  ["Marist University", "NY", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/7a2f95d33819"],
  ["Niagara University", "NY", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/7371fa656a5c"],
  ["SUNY Oneonta", "NY", "D3", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=1733&sportid=16"],
  ["Stony Brook University", "NY", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/1187408f1b0a"],
  ["University at Albany", "NY", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/b9c36eccb9ea"],
  ["Wagner College", "NY", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/a17ade4033e4"],
  ["Youngstown State University", "OH", "D1", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=1593&sportid=16"],
  ["Lehigh University", "PA", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/658671fc76d2"],
  ["Saint Joseph's University", "PA", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/58ba868b9646"],
  ["University of Pittsburgh", "PA", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/87577dde6381"],
  ["Bryant University", "RI", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/b3505678288d"],
  ["The Citadel", "SC", "D1", "Men", "Baseball", "https://citadelsports.com/sb_output.aspx?form=213"],
  ["Winthrop University", "SC", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/c9518cc2045a"],
  ["Austin Peay State University", "TN", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/83d651cae84e"],
  ["Belmont University", "TN", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/4526122170a4"],
  ["East Tennessee State University", "TN", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/5b3f2bebb8e4"],
  ["Tennessee Technological University", "TN", "D1", "Men", "Baseball", "https://my.armssoftware.com/arms/public/questionnaire/d0a9f41e79ae"],
  ["University of Memphis", "TN", "D1", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=569&sportid=16"],
  ["University of Tennessee", "TN", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/ce46508b1c6f"],
  ["University of Tennessee at Martin", "TN", "D1", "Men", "Baseball", "https://utmsports.com/sb_output.aspx?form=3"],
  ["Lamar University", "TX", "D1", "Men", "Baseball", "https://my.armssoftware.com/arms/public/questionnaire/5dec0c9e5b38"],
  ["Prairie View A&M University", "TX", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/d0235889e63e"],
  ["Tarleton State University", "TX", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/c6f7611ef15b"],
  ["Texas Christian University", "TX", "D1", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=1677&sportid=16"],
  ["University of Texas Rio Grande Valley", "TX", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/a5a19075ab2e"],
  ["University of the Incarnate Word", "TX", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/e35e70850be4"],
  ["West Texas A & M University", "TX", "D2", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=418&sportid=16"],
  ["University of Utah", "UT", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/76e087596160"],
  ["Utah Tech University", "UT", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/5e7311949c92"],
  ["George Mason University", "VA", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/bdbd45c7acac"],
  ["James Madison University", "VA", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/d09566e613b1"],
  ["Liberty University", "VA", "D1", "Men", "Baseball", "https://questionnaires.armssoftware.com/4b69de17846a"],
  ["Longwood University", "VA", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/4194433c10f6"],
  ["Virginia Commonwealth University", "VA", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/c6ef453a7bd0"],
  ["Virginia Military Institute", "VA", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/76"],
  ["Seattle University", "WA", "D1", "Men", "Baseball", "https://college.jumpforward.com/questionnaire.aspx?iid=1735&sportid=16"],
  ["University of Washington", "WA", "D1", "Men", "Baseball", "http://my.armssoftware.com/arms/public/questionnaire/dfacaca1f3e9"],
  ["University of Wisconsin-Milwaukee", "WI", "D1", "Men", "Baseball", "https://mkepanthers.com/sb_output.aspx?form=1198"],
];
