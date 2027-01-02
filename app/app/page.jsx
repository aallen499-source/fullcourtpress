'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import Link from 'next/link';
import * as tus from 'tus-js-client';
import { createClient } from '@/lib/supabase-browser';
import { looksLikeSchoolEmail } from '@/lib/school-email';
import { DEFAULT_TEMPLATES, fillMergeTags } from '@/lib/default-templates';

import { D1_SCHOOLS, D2_SCHOOLS, D3_JUCO_SCHOOLS } from '@/lib/college-data';
import InstallPrompt from './InstallPrompt';
import PushToggle from './PushToggle';
import SetupWizard from './SetupWizard';
import PhotoCropper from './PhotoCropper';
import { schoolsForSport } from '@/lib/college-sports-data';
import { danceSchools } from '@/lib/college-dance-data';
import { SCHOOL_STATES } from '@/lib/college-states';
import { mergeQuestionnaires } from '@/lib/questionnaire-directory';
import { isShowcase, isListable, namedPrograms } from '@/lib/showcases';
import { listMatches, schoolKey, genderOfText, athleteGenderFrom, sportOfText } from '@/lib/list-matches';
import { matchQuestionnaire } from '@/lib/questionnaire-match';
import CoachSuggestion from './CoachSuggestion';
import QuestionnaireKit from './QuestionnaireKit';
import FirstQuestionnaire from './FirstQuestionnaire';
import { firstQuestionnaire, landingListOf, readFirstQ, saveFirstQ } from '@/lib/first-questionnaire';
import { needsAddress, readTeam, saveTeam } from '@/lib/first-coach';
import FirstCoach from './FirstCoach';
import ImportRoster from './ImportRoster';
import UpgradePrompt from './UpgradePrompt';
import { normSchool } from '@/lib/roster-import';
import { fieldsForSport, statLine, TRACK_PAIRS, sportKey } from '@/lib/stat-fields';
import { getEmbedUrl, isUploadedVideoUrl, generateShareId } from '@/lib/video-embed';
import { PLANS, STRIPE_LINKS, planLabel } from '@/lib/plans';
import { hasPaidAccess, isGiftPlan, isInvitePlan, isFixedTerm } from '@/lib/plan-access';
import { checkoutUrl, maskEmail } from '@/lib/checkout-link';
import { monthlyChecklist, checklistAutoDone, resolveChecklist, lastContactAt } from '@/lib/monthly-checklist';
import { staffDirectoryFor, staffSearchFor } from '@/lib/staff-directory';
import { rosterLinkFor } from '@/lib/roster-links';
import { FINDER_SPORTS, DIVISIONS as FINDER_DIVISIONS, finderSport, coachGender, finderSportForProfile, mergeFinderRows, filterFinderRows, divisionChips } from '@/lib/college-finder';
import { schoolKeys } from '@/lib/coach-finder';
import { landingSchoolOf, landingLinkFor, onRoster, trackSlugFrom, questionnaireSent } from '@/lib/landing-school';
import { touchForSignup } from '@/lib/first-touch';
import { beforeHighSchool, youngerError } from '@/lib/grad-years';
import YoungPause from './YoungPause';
import { mailDevice, gmailLink, mailtoLink } from '@/lib/open-email';
import XReplies from './XReplies';
import ReferencesEditor from './ReferencesEditor';
import { FilmLinkNote, FilmLockerNotice, askAboutFilm, mergeAnswers } from './FilmLinkCheck';
import FinderRow from './FinderRow';
import CoachTeam from './CoachTeam';
import SchoolOverview from './SchoolOverview';
import { X_EMAILS } from '@/lib/x-replies';

const TABS = [
  { id: 'roster', label: 'Coach Roster' },
  { id: 'film', label: 'Film Locker' },
  { id: 'templates', label: 'Email Templates' },
  { id: 'college', label: 'College Finder' },
  { id: 'questionnaires', label: 'Questionnaires' },
  { id: 'camps', label: 'Camps' },
  { id: 'myinfo', label: 'My Info' },
  { id: 'team', label: 'Team' },
  { id: 'plans', label: 'Plans' },
  { id: 'account', label: 'Account' },
];

// A club/team coach isn't recruiting for themselves — they're not tracking
// college coaches, uploading their own film, or emailing programs as a
// prospect. Those three tabs are athlete-only.
const COACH_HIDDEN_TABS = ['roster', 'film', 'templates'];

// Tabs that remain perfectly valid but move off the bar into the account menu.
// They stay in TABS: currentTab falls back to 'roster' for any activeTab that
// isn't a known tab, so dropping them from the list entirely would silently
// break the plan badge, which has always set activeTab to 'plans'.
//
// Team is only moved for athletes. A club coach's roster of athletes IS their
// main screen, so for them it stays on the bar where they can reach it.
const menuTabIds = (role) => (role === 'coach' ? ['plans', 'account'] : ['team', 'plans', 'account']);

// Collapsible section chrome for My Info. Native <details> rather than state:
// it works without JavaScript, screen readers announce it correctly, and the
// inputs inside stay in the DOM when closed — so a collapsed section still
// submits with the one Save button at the bottom.
const SECTION_STYLE = { border: '1px solid var(--line)', borderRadius: 8, background: 'var(--paper)', padding: '0 14px', marginBottom: 10 };
const SUMMARY_STYLE = { display: 'flex', alignItems: 'center', gap: 10, padding: '13px 0', cursor: 'pointer', fontWeight: 700, fontSize: 13.5, listStyle: 'none' };
const SUMMARY_HINT = { marginLeft: 'auto', fontWeight: 400, fontSize: 11.5, color: 'var(--sub)' };


const STATUS_OPTIONS = ['not_contacted', 'contacted', 'followup', 'responded', 'committed'];
const STATUS_LABELS = {
  not_contacted: 'Not contacted',
  contacted: 'Contacted',
  followup: 'Follow-up',
  responded: 'Responded',
  committed: 'Committed',
};
const LEVEL_OPTIONS = ['D1', 'D2', 'D3', 'NAIA', 'JUCO', 'Club/Other'];

// The sports the questionnaire finder carries, spelled exactly as it spells
// them — findQuestionnaire() matches a roster row's sport against these
// strings, so picking from this list is what makes a coach's questionnaire
// link appear. Dance is here because the camp directory carries it; it has no
// questionnaires. Anything outside the list still goes in as free text via
// "Other", which is how roster rows written before this dropdown existed
// ("Men's Basketball", "Football (WR)") survive being edited.
const SPORT_OPTIONS = [
  'Basketball',
  'Baseball',
  'Football',
  'Soccer',
  'Softball',
  'Tennis',
  'Track & Field',
  'Volleyball',
  'Dance',
];

// Dream / Target / Safety. "Safety" rather than the "Foundation" some plans
// use, because every parent already knows the word from college applications
// and does not have to be taught it.
const TIER_OPTIONS = ['dream', 'target', 'safety'];
const TIER_LABELS = { dream: 'Dream', target: 'Target', safety: 'Safety' };
// A shape, not a rule. Two, five and three add up to the Free plan's ten
// coaches, which is what makes the suggestion concrete enough to act on.
const TIER_SHAPE = { dream: 2, target: 5, safety: 3 };
const CAMP_STATUS_OPTIONS = ['considering', 'registered', 'attended'];
const CAMP_TYPE_OPTIONS = [
  'Open Exposure / Showcase',
  'College Team Camp',
  'Elite / Invite-Only',
  'Skills / Training Camp',
  'Other',
];

// Display names for the sport half of a camp's `sport` value
// (basketball-men, tennis-coed, ...). Only needed where the stored key
// isn't the word we want on screen; anything missing falls back to the key
// itself, so a new sport shows up readably without being listed here first.
const SPORT_LABELS = {
  basketball: 'Basketball',
  baseball: 'Baseball',
  volleyball: 'Volleyball',
  tennis: 'Tennis',
  track: 'Track & Field',
  dance: 'Dance',
  soccer: 'Soccer',
  softball: 'Softball',
  football: 'Football',
};

// Free text in, a catalogue slug out. profiles.sport has always been a plain
// text input, so it holds "Basketball", "basketball", "Boys Basketball" and
// worse. Anything that does not resolve returns '' and the filters stay on
// "all" — the same rule the newsletter uses, where no signal means everything
// rather than nothing.
// Matches fcp_school_key in supabase/83 (case and spaces only). Not
// schoolKey from list-matches, which also folds short names together: the
// database can't, and the two counts must agree.
const rosterKey = (s) => String(s || '').trim().toLowerCase();

function sportSlugOf(raw, known) {
  const v = (raw || '').trim().toLowerCase();
  if (!v) return '';
  if (known.includes(v)) return v;
  const byLabel = Object.entries(SPORT_LABELS).find(
    ([slug, label]) => known.includes(slug) && label.toLowerCase() === v
  );
  if (byLabel) return byLabel[0];
  // "boys basketball", "girls volleyball" — pull the sport out of the phrase.
  return known.find((slug) => v.includes(slug)) || '';
}

// lastContacted is form-only — it is written to coaches.status_changed_at, not
// to a column of its own. Someone arriving mid-recruiting contacted these
// coaches weeks ago, and defaulting that to "now" would reset every follow-up
// clock to zero on the day they signed up, which is the opposite of useful.
// One school, one spelling. "Texas Southern" and "Texas Southern University"
// are the same program, and treating them as different is what split a school
// into two roster rows and stopped its questionnaire linking.
//
// Deliberately keeps "state" — dropping it would collide Texas State with
// Texas — and only strips true filler.
// A long parenthetical is an alias expansion — "Oregon Tech (Oregon Institute
// of Technology)" is the same school as "Oregon Tech" — so it's dropped. A
// short one is a state disambiguator and has to stay: Miami (FL) and Miami (OH)
// are different schools, as are California (PA) and California.

const emptyCoachForm = {
  name: '', school: '', sport: '', level: 'D1', tier: 'target', email: '', status: 'not_contacted',
  lastContacted: '', notes: '',
  next_step_on: '', next_step_note: '',
  // Snake-case on purpose: coachForm is spread straight into the row, so the
  // key has to match the column. questionnaire_submitted_at is toggled
  // separately (like last_emailed_at), not edited in the form.
  questionnaire_url: '',
};

// The camps' `division` column is free text and inconsistent — "NCAA D1",
// "NCAA D1 host", "D2", "NJCAA", "NWAC / Community College", "Multi-college
// showcase". Collapse each to one of the levels an athlete actually filters
// by, so the dropdown has six clean options instead of a dozen messy ones.
const DIVISION_FILTERS = ['D1', 'D2', 'D3', 'NAIA', 'JUCO', 'Showcase / Other'];
function divisionFamily(raw) {
  const d = (raw || '').toLowerCase();
  if (d.includes('d1') || d.includes('division i ') || d.endsWith('division i')) return 'D1';
  if (d.includes('d2') || d.includes('division ii')) return 'D2';
  if (d.includes('d3') || d.includes('division iii')) return 'D3';
  if (d.includes('naia')) return 'NAIA';
  if (d.includes('juco') || d.includes('njcaa') || d.includes('nwac') || d.includes('community college'))
    return 'JUCO';
  return 'Showcase / Other';
}

// Everything except 'not_contacted' implies contact has happened, so there is a
// date worth capturing.
const statusImpliesContact = (status) => status !== 'not_contacted';

// ---- "Write to your coaches": several coaches, one email at a time.
//
// Every default template has a line in [brackets] for the athlete to write —
// the one line that makes it personal. The batch flow lifts that line into its
// own box, labelled for what the template asks, and puts the answer where the
// brackets were. Left empty, the line is removed, which is what each template
// tells the athlete to do when they have nothing real to say.
const PERSONAL_LINE_LABEL = {
  t_intro: (school) => `Why ${school || 'this school'}? One line`,
  t_intro_long: () => 'How would you describe your game? One line',
  t_followup: () => 'What’s new since your last email?',
  t_before_camp: () => 'One thing to watch for',
  t_camp: () => 'One specific thing from the day',
  t_film_update: () => 'What the new film shows',
  t_thankyou: () => 'One thing from the conversation',
  t_transfer: () => 'What you’re looking for, and what you’d bring',
  t_transfer_followup: () => 'Anything new since',
  t_walkon: () => 'Where you are with admissions',
  t_game_invite: () => 'Your next games: date, time, opponent, gym',
};
// Saved templates are rows with database ids; the built-in keys above (and in
// lib/monthly-checklist.js and the open-alert email) name the defaults. Match
// on the default's name, which is unique per account.
const builtinKeyOf = (template) => DEFAULT_TEMPLATES.find((d) => d.name === template?.name)?.id || '';
const findTemplate = (templates, key) =>
  templates.find((t) => t.id === key) || templates.find((t) => builtinKeyOf(t) === key) || null;

const BRACKET_LINE = /^\[[^\]\n]+\]$/m;
const firstBracketLine = (body) => (String(body || '').match(BRACKET_LINE) || [''])[0];
function applyPersonalLine(body, line) {
  const b = String(body || '');
  const ph = firstBracketLine(b);
  if (!ph) return b;
  const text = String(line || '').trim();
  if (text) return b.replace(ph, text);
  if (b.includes(`${ph}\n\n`)) return b.replace(`${ph}\n\n`, '');
  if (b.includes(`\n\n${ph}`)) return b.replace(`\n\n${ph}`, '');
  return b.replace(ph, '');
}
const BATCH_LANES = ['target', 'safety', 'dream'];
const BATCH_PRESELECT = 5;
const BATCH_QUIET_DAYS = 30;

// <input type="date"> speaks 'YYYY-MM-DD' in local time; the column is a
// timestamptz. Anchor at midday so a timezone west of UTC can't shift the date
// back a day on the round trip.
const dateToTimestamp = (d) => (d ? new Date(`${d}T12:00:00`).toISOString() : null);
const timestampToDate = (ts) => {
  if (!ts) return '';
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const emptyFilmForm = { title: '', url: '', sport: '', description: '', category: '', season: '', jersey_number: '', is_pinned: false };

// What saveFilm writes. Blank optional fields go in as null, not ''.
function filmRow(f) {
  return {
    title: f.title,
    url: f.url,
    sport: f.sport,
    description: f.description,
    category: f.category || null,
    season: (f.season || '').trim() || null,
    jersey_number: (f.jersey_number || '').trim().replace(/^#/, '') || null,
    is_pinned: !!f.is_pinned,
  };
}

// The profile upgrade fields, saved from My Info (supabase/91). References
// without a name are dropped; the rest are trimmed.
function profileUpgradeFields(f) {
  const refs = (f.coachRefs || [])
    .map((r) => ({
      role: ['hs', 'club', 'other'].includes(r.role) ? r.role : 'other',
      name: String(r.name || '').trim(),
      program: String(r.program || '').trim(),
      email: String(r.email || '').trim(),
      phone: String(r.phone || '').trim(),
    }))
    .filter((r) => r.name)
    .slice(0, 4);
  return {
    stats_context: (f.statsContext || '').trim() || null,
    phone_label: ['athlete', 'parent', 'coach'].includes(f.phoneLabel) ? f.phoneLabel : null,
    coach_refs: refs,
    show_coach_refs: !!f.showCoachRefs && refs.length > 0,
  };
}

const byEventDate = (a, b) => String(a.date).localeCompare(String(b.date));

// Plain YYYY-MM-DD parsed as local, not UTC — otherwise every date shows a day
// early west of Greenwich.
const eventDay = (ymd) => {
  const [y, m, d] = String(ymd || '').split('-').map(Number);
  return y ? new Date(y, m - 1, d) : null;
};

const eventLabel = (ev) => {
  const start = eventDay(ev.date);
  if (!start) return '';
  const day = (dt) => dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  if (ev.end_date && ev.end_date !== ev.date) {
    const end = eventDay(ev.end_date);
    return end ? `${day(start)}–${start.getMonth() === end.getMonth() ? end.getDate() : day(end)}` : day(start);
  }
  return `${start.toLocaleDateString('en-US', { weekday: 'short' })} ${day(start)}`;
};

const emptyEventForm = { date: '', end_date: '', kind: 'game', title: '', location: '', time_note: '', note: '' };

const EVENT_KINDS = [
  ['game', 'Game'],
  ['tournament', 'Tournament'],
  ['showcase', 'Showcase'],
  ['camp', 'Camp'],
  ['visit', 'Visit'],
];

const emptyTemplateForm = { name: '', subject: '', body: '' };
const emptyCampForm = {
  name: '',
  type: 'Open Exposure / Showcase',
  status: 'considering',
  location: '',
  dates: '',
  url: '',
  notes: '',
  recap: '',
  coachIds: [],
};

function initials(name) {
  return (name || '')
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

// Today in the viewer's own timezone as YYYY-MM-DD. Not toISOString(), which
// is UTC — every US timezone is behind it, so after late afternoon a camp
// happening today would look like yesterday's and vanish a day early.
function localToday() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function slugify(s) {
  return (s || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Supabase Storage rejects keys with spaces and other special characters
// (e.g. macOS's default screenshot names like "Image 7-30-26 at 11.27 PM.png"),
// so strip anything that isn't alphanumeric, a dot, dash, or underscore.
function sanitizeFileName(name) {
  return name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
}

// Resumable upload via the TUS protocol — needed for full-game footage in
// the multiple-GB range, where a single-request upload is too fragile (one
// dropped connection restarts the whole transfer from zero). Supabase
// requires an exact 6MB chunk size for this endpoint.
function uploadResumable({ bucket, path, file, accessToken, onProgress }) {
  return new Promise((resolve, reject) => {
    const upload = new tus.Upload(file, {
      endpoint: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/upload/resumable`,
      retryDelays: [0, 3000, 5000, 10000, 20000],
      headers: { authorization: `Bearer ${accessToken}` },
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      metadata: {
        bucketName: bucket,
        objectName: path,
        contentType: file.type || 'application/octet-stream',
        cacheControl: '3600',
      },
      chunkSize: 6 * 1024 * 1024,
      onError: reject,
      onProgress: (bytesSent, bytesTotal) => onProgress?.(bytesSent / bytesTotal),
      onSuccess: () => resolve(),
    });

    upload.findPreviousUploads().then((previousUploads) => {
      if (previousUploads.length) upload.resumeFromPreviousUpload(previousUploads[0]);
      upload.start();
    });
  });
}

export default function AppHome() {
  const supabase = createClient();

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [importOpen, setImportOpen] = useState(false);
  const [subscription, setSubscription] = useState(null);
  // Distinguishes "this person has no subscription" from "we could not find
  // out". Those looked identical before, and the second was being treated as
  // the first — see where isFreeTier is derived.
  const [subscriptionUnknown, setSubscriptionUnknown] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [sportPickDismissed, setSportPickDismissed] = useState(false);
  // Which template card has its coach picker open. A template cannot make a
  // whole email on its own — coach_name and school come from a coach — so the
  // card asks who it is for rather than opening a half-filled draft.
  const [useTemplateFor, setUseTemplateFor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('roster');
  // The camp whose Season Pass box is open in Browse All Camps (free accounts).
  const [campPassOpen, setCampPassOpen] = useState(null);
  // The 3-minute setup (SetupWizard.jsx). Opens by itself once for a brand-new
  // athlete; after that only from the Finish setup button.
  const [setupOpen, setSetupOpen] = useState(false);
  // The school they were looking at when they found RecruitGrid
  // (lib/landing-school.js). Offered back in setup and, while the list is
  // empty, in a strip on the Roster.
  const [landingSchool, setLandingSchool] = useState(null);
  const [landingHidden, setLandingHidden] = useState(false);
  const [landingBusy, setLandingBusy] = useState(false);
  // False until the landing school has been looked up, so the Today card
  // doesn't open on one school and switch to another a moment later.
  const [landingChecked, setLandingChecked] = useState(false);
  // The first-questionnaire card on Today (lib/first-questionnaire.js):
  // { closed, opened }, kept in this browser.
  const [firstQ, setFirstQ] = useState({});
  // "Write to your first coach" on Today (lib/first-coach.js): the answer
  // from /api/first-coach, null until it arrives, and which school is open.
  const [firstCoach, setFirstCoach] = useState(null);
  const [fcOpen, setFcOpen] = useState(null); // a coach row id
  const [fcTeam, setFcTeam] = useState('');
  const [fcBusy, setFcBusy] = useState(false);
  const [fcError, setFcError] = useState('');
  // When this page was loaded. The Today list reads the clock through this so
  // rendering stays pure; a day-old tab refreshes on next open anyway.
  const [loadedAt] = useState(() => Date.now());
  // Ticks on this month's checklist, by item id. See lib/monthly-checklist.js.
  const [monthTicks, setMonthTicks] = useState([]);

  // Roster
  const [coaches, setCoaches] = useState([]);
  // Schools removed after the family wrote to them (supabase/83). On the Free
  // plan they keep their spot, so email-delete-add can't cycle the 10.
  const [spentSchools, setSpentSchools] = useState([]);
  const [coachModalOpen, setCoachModalOpen] = useState(false);
  const [editingCoachId, setEditingCoachId] = useState(null);
  // Whether the coach modal is showing the free-text sport box instead of the
  // dropdown. Derived state would collapse "picked Other, not typed yet" into
  // "nothing chosen", so it is tracked.
  const [coachSportOther, setCoachSportOther] = useState(false);
  // "Set a next step?" — asked when a coach is marked Responded.
  const [nextStepPrompt, setNextStepPrompt] = useState(null); // { coachId, date, note }
  const [coachForm, setCoachForm] = useState(emptyCoachForm);

  // Compose (shared by Roster)
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeCoach, setComposeCoach] = useState(null);
  const [composeTemplateId, setComposeTemplateId] = useState(null);
  // Email Templates tab: the athlete's email templates, or the copy-and-paste
  // replies for a coach who messaged on X (app/app/XReplies.jsx).
  const [templatesView, setTemplatesView] = useState('emails');
  // "Write to your coaches" — see PERSONAL_LINE_LABEL. batch is null when closed,
  // otherwise { step: 'pick' | 'write' | 'done', lane, selected, templateId,
  // queue, index, results }.
  const [batch, setBatch] = useState(null);
  const [batchSubject, setBatchSubject] = useState('');
  const [batchBase, setBatchBase] = useState('');
  const [batchLine, setBatchLine] = useState('');
  // "Help me write it" under the personal line (lib/coach-line.js):
  // { words, loading, lines, ask, error } while open, null when closed.
  const [lineHelp, setLineHelp] = useState(null);
  const [batchBody, setBatchBody] = useState('');
  const [batchBodyEdited, setBatchBodyEdited] = useState(false);
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  // Send from RecruitGrid (lib/coach-send.js): emails waiting out their
  // undo seconds, sending, sent or failed, shown in the bar at the bottom.
  const [siteSends, setSiteSends] = useState([]);
  // Early features this account sees (lib/early-access.js, /api/early-access).
  const [early, setEarly] = useState({ coachLine: false, coachSend: false });
  // The coach email last opened in the athlete's own mail, with how to put it
  // back (see openInMail).
  const [openedMail, setOpenedMail] = useState(null);
  const sendSeq = useRef(0);
  const [copyParent, setCopyParent] = useState(true);

  // Film
  const [film, setFilm] = useState([]);
  // "Where to watch": the short list of upcoming games and events shown on the
  // published profile (supabase/68). A coach who likes the film asks exactly
  // one question next, and this is the answer to it.
  const [events, setEvents] = useState([]);
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [eventForm, setEventForm] = useState(emptyEventForm);
  const [filmModalOpen, setFilmModalOpen] = useState(false);
  const [editingFilmId, setEditingFilmId] = useState(null);
  const [filmForm, setFilmForm] = useState(emptyFilmForm);
  const [filmUploadStatus, setFilmUploadStatus] = useState('');
  // Whether a coach can open each Google Drive clip: { [link]: 'open' | 'private' | 'unknown' }.
  const [filmAnswers, setFilmAnswers] = useState({});

  // Templates
  const [templates, setTemplates] = useState([]);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [editingTemplateId, setEditingTemplateId] = useState(null);
  const [templateForm, setTemplateForm] = useState(emptyTemplateForm);
  const [openTemplateId, setOpenTemplateId] = useState(null);

  // College Finder
  const [collegeSearch, setCollegeSearch] = useState('');
  // College Finder (one tab since Dec 8 2026, with the Coach Finder's
  // coach line on each row; lib/college-finder.js). Empty division and state
  // lists mean all. Sport and team are null until picked, so they follow the
  // profile's sport.
  const [collegeDivisions, setCollegeDivisions] = useState([]);
  const [collegeSport, setCollegeSport] = useState(null);
  const [collegeTeam, setCollegeTeam] = useState(null);
  const [collegePickedStates, setCollegePickedStates] = useState([]);
  const [collegeCoaches, setCollegeCoaches] = useState({ key: '', status: 'idle', allowed: false, results: [] });
  const [collegeAdded, setCollegeAdded] = useState({}); // school -> 'adding' | 'ok' | message
  const [cfPassOpen, setCfPassOpen] = useState(null); // school whose Season Pass box is open
  // Which wall the athlete just hit, so the upgrade prompt can name it.
  const [upgradeReason, setUpgradeReason] = useState(null);
  // Coach Finder strip on the roster (api/coach-finder/count). Null until
  // the numbers arrive; hidden for 14 days by "Not now", in this browser only.
  const [finderTeaser, setFinderTeaser] = useState(null);
  // Read straight from storage: the strip never renders before its numbers
  // arrive, so the server's "false" and the browser's value cannot disagree
  // on screen.
  const [finderStripHidden, setFinderStripHidden] = useState(() => {
    if (typeof window === 'undefined') return false;
    try { return Number(window.localStorage.getItem('rg-finder-strip-until') || 0) > Date.now(); } catch { return false; }
  });
  const [qSearch, setQSearch] = useState('');
  const [qSport, setQSport] = useState('all');
  const [qState, setQState] = useState('all');
  const [qLevel, setQLevel] = useState('all');
  const [qGender, setQGender] = useState('all');
  const [qConfirmRow, setQConfirmRow] = useState(null); // row awaiting "did you fill it out?"
  const [qDoneUrls, setQDoneUrls] = useState(() => new Set()); // logged to roster this session
  const [rosterView, setRosterView] = useState('all'); // 'all' | 'questionnaires'
  const [approvedSubmissions, setApprovedSubmissions] = useState([]);
  const [approvedQuestionnaires, setApprovedQuestionnaires] = useState([]);
  // The same list the public questionnaire pages show.
  const sharedQuestionnaires = useMemo(() => mergeQuestionnaires(approvedQuestionnaires), [approvedQuestionnaires]);
  const [suggestSchoolOpen, setSuggestSchoolOpen] = useState(false);
  const [suggestForm, setSuggestForm] = useState({ name: '', division: 'D1', state: '', conference: '' });
  const [suggestStatus, setSuggestStatus] = useState('');

  // Camps
  const [camps, setCamps] = useState([]);
  const [sharedCamps, setSharedCamps] = useState([]);
  const [catalogSearch, setCatalogSearch] = useState('');
  // Camps are men's or women's events, not interchangeable. Defaults to
  // 'all' rather than guessing from the athlete's profile — the sport field
  // is free text, so there's nothing reliable to infer gender from.
  const [catalogGender, setCatalogGender] = useState('all');
  const [catalogSport, setCatalogSport] = useState('all');
  const [catalogDivision, setCatalogDivision] = useState('all');
  const [catalogState, setCatalogState] = useState('all');
  const [campModalOpen, setCampModalOpen] = useState(false);
  const [editingCampId, setEditingCampId] = useState(null);
  // The post-camp prompt. recapCamp is the row being asked about; recapDismissed
  // holds ids waved away this session so the modal doesn't reappear on every
  // re-render while someone is mid-thought.
  const [recapCamp, setRecapCamp] = useState(null);
  const [recapText, setRecapText] = useState('');
  const [recapDismissed, setRecapDismissed] = useState([]);
  // Changing the address you sign in with. Kept apart from infoForm because
  // this is an auth operation, not a profile field — it cannot be saved by the
  // same button, and it does not take effect until a link is clicked.
  const [newLoginEmail, setNewLoginEmail] = useState('');
  const [loginEmailState, setLoginEmailState] = useState('idle'); // idle|working|sent|error
  const [loginEmailMsg, setLoginEmailMsg] = useState('');
  const [campForm, setCampForm] = useState(emptyCampForm);
  const [campSearch, setCampSearch] = useState('');
  const [campStatusFilter, setCampStatusFilter] = useState('');
  const [campTypeFilter, setCampTypeFilter] = useState('');

  // My Info
  const [infoForm, setInfoForm] = useState({
    name: '', sport: '', gradYear: '', email: '', phone: '', showPhone: false, school: '', schoolCity: '', schoolState: '',
    position: '', height: '', gpa: '', ncaaId: '', showNcaaPublicly: false, bio: '',
    instagram: '', twitter: '', facebook: '',
    weight: '', jerseyNumber: '', clubTeam: '', showClubTeam: false, clubCoach: '', hsCoach: '', testScores: '',
    intendedMajor: '', keyStats: '', parentContact: '', stats: {},
    scheduleDetail: 'cities',
    // Dec 19 2026 profile upgrade (supabase/91).
    statsContext: '', phoneLabel: '', coachRefs: [], showCoachRefs: false,
  });
  const [role, setRole] = useState(null);
  // Two independent mailing streams — camp reminders (transactional, on by
  // default) and the weekly newsletter (marketing, opt-in). Kept as separate
  // flags so turning one off never silently turns off the other.
  const [emailReminders, setEmailReminders] = useState(true);
  const [emailOpenAlerts, setEmailOpenAlerts] = useState(true);
  // Owner-only "what's new" announcement (app/api/announce).
  const [announceState, setAnnounceState] = useState({ busy: '', text: '', count: null, error: false });
  const [emailNewsletter, setEmailNewsletter] = useState(false);
  // Weekly parent update (lib/parent-weekly.js). The address and whether it is
  // confirmed come from the profile row; these are just the form's own state.
  const [parentEmailInput, setParentEmailInput] = useState('');
  const [parentBusy, setParentBusy] = useState('');
  const [parentMsg, setParentMsg] = useState({ text: '', error: false });
  // Where "Send to my parent" (ten-school limit) went this visit. Earlier
  // sends are on the auth user's app_metadata; see app/api/parent-upgrade.
  const [parentPitchSentTo, setParentPitchSentTo] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [avatarStatus, setAvatarStatus] = useState('');
  // The photo being positioned in PhotoCropper: an object URL for a newly
  // chosen file, or the current photo's URL when re-cropping it.
  const [cropSrc, setCropSrc] = useState('');
  const [publishSlug, setPublishSlug] = useState('');
  const [profileLinkCopied, setProfileLinkCopied] = useState(false);
  const [publishError, setPublishError] = useState('');
  const [publishNote, setPublishNote] = useState('');
  const [published, setPublished] = useState(false);
  const [infoSaved, setInfoSaved] = useState(false);
  // What the database currently holds, serialised. The sticky save bar appears
  // whenever the form drifts from it. My Info is long enough that people fill
  // a field in the middle and never scroll to the button at the bottom —
  // which is exactly how the season stats went missing the first time.
  const [infoSnapshot, setInfoSnapshot] = useState('');
  const [questionnaireCopied, setQuestionnaireCopied] = useState(false);
  // Which questionnaire row just had its tracked profile link copied.
  const [qLinkCopied, setQLinkCopied] = useState('');
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [managingBilling, setManagingBilling] = useState(false);

  // Team
  const [team, setTeam] = useState(null); // owned team: { id, name, invite_code }
  // School / club plan (Dec 20 2026, supabase/95): how many athletes the
  // coach's team holds (12 unless the school paid for more), and how many
  // schools this account directs (SchoolOverview).
  const [teamLimit, setTeamLimit] = useState(12);
  const [directsSchools, setDirectsSchools] = useState(0);
  const [teamMembers, setTeamMembers] = useState([]);
  const [joinedTeam, setJoinedTeam] = useState(null); // { id, name } if a member elsewhere
  // An athlete on a team (Dec 19 2026, supabase/94): the coach's latest
  // update for Today, and the two sharing switches (both off until turned on).
  const [teamUpdate, setTeamUpdate] = useState(null);
  const [teamShare, setTeamShare] = useState(false);
  const [teamShowcase, setTeamShowcase] = useState(false);
  const [pendingTeamCode, setPendingTeamCode] = useState('');
  const [teamNameInput, setTeamNameInput] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [teamError, setTeamError] = useState('');
  const [teamStatus, setTeamStatus] = useState('');

  useEffect(() => {
    if (!user?.id) return;
    // Missing table (SQL not run yet) reads as none: the old count, no limit change.
    supabase.from('roster_spent').select('school_key').eq('user_id', user.id)
      .then(({ data }) => setSpentSchools((data || []).map((r) => r.school_key)), () => {});
  }, [user?.id]);

  useEffect(() => {
    async function load() {
      const { data: { user: authedUser } } = await supabase.auth.getUser();
      setUser(authedUser);
      if (!authedUser) {
        setLoading(false);
        return;
      }
      const [profileRes, coachesRes, filmRes, eventsRes, templatesRes, campsRes, subRes, approvedRes, sharedCampsRes] = await Promise.all([
        // maybeSingle, not single: single() treats zero rows as an ERROR, and
        // zero rows was the normal state for every brand-new account until
        // supabase/70 started creating the profile at signup. So the very
        // first load of the app, for every athlete who ever joined, failed
        // this read and logged a PGRST116. Nothing downstream broke — the
        // result is read as `data || null` and the first save upserts the row
        // — which is exactly why it went unnoticed. Kept as maybeSingle even
        // with the trigger in place: "this user has no profile row" is a fact
        // to handle, not an exception to throw.
        supabase.from('profiles').select('*').eq('id', authedUser.id).maybeSingle(),
        supabase.from('coaches').select('*').eq('user_id', authedUser.id).order('created_at', { ascending: false }),
        supabase.from('film').select('*').eq('user_id', authedUser.id).order('created_at', { ascending: false }),
        supabase.from('athlete_events').select('*').eq('user_id', authedUser.id).order('date', { ascending: true }),
        supabase.from('templates').select('*').eq('user_id', authedUser.id).order('created_at', { ascending: true }),
        supabase.from('user_camps').select('*').eq('user_id', authedUser.id).order('created_at', { ascending: true }),
        supabase.from('subscriptions').select('*').eq('user_id', authedUser.id).maybeSingle(),
        supabase.from('school_submissions').select('*').eq('status', 'approved'),
        // Shared catalog hides camps whose date has passed — browsing a list of
        // camps you can no longer register for is just noise. Undated camps are
        // kept: a "date TBD" camp is still worth seeing.
        //
        // Deliberately NOT applied to user_camps above. Those are the athlete's
        // own tracked camps, including ones they attended, and that history
        // shouldn't disappear from under them.
        supabase
          .from('camps')
          .select('*')
          .or(`date.is.null,date.gte.${localToday()}`)
          .order('date', { ascending: true }),
      ]);
      // A failed read here used to demote a paying customer to the free tier
      // in silence: data comes back null, isPaid goes false, and they hit the
      // upgrade wall with an active subscription sitting in the database and no
      // error anywhere. Recording the difference is what lets the paywall below
      // fail open instead.
      if (subRes.error) {
        console.error('subscription read failed:', subRes.error.message);
      }
      setSubscriptionUnknown(!!subRes.error);
      setSubscription(subRes.data || null);
      setApprovedSubmissions(approvedRes.data || []);

      // Fetched separately and defensively: if migration 34 hasn't run yet, the
      // table doesn't exist — a missing table here shouldn't take down the whole
      // app load, so this stays out of the Promise.all above.
      supabase
        .from('questionnaire_submissions')
        .select('school,state,level,gender,sport,url')
        .eq('status', 'approved')
        .then(({ data }) => setApprovedQuestionnaires(data || []))
        .catch(() => setApprovedQuestionnaires([]));

      const p = profileRes.data || null;
      setProfile(p);

      // Point the camp and questionnaire filters at this athlete's sport on
      // arrival. Seeded here rather than in an effect because the profile and
      // the catalogue land together — a filter that flips from "all" to one
      // sport a moment after paint reads as a glitch.
      const knownSports = [
        ...new Set((sharedCampsRes.data || []).map((c) => (c.sport || '').split('-')[0]).filter(Boolean)),
      ];
      const mySport = sportSlugOf(p?.sport, knownSports);
      if (mySport) {
        setCatalogSport(mySport);
        setQSport(SPORT_LABELS[mySport] || mySport);
      }
      // First run lands on Camps, not on a form.
      //
      // This used to send anyone without a name straight to My Info. The
      // numbers said that was the leak: of the first 13 people who signed up,
      // 10 never filled in a single field and not one of them ever came back
      // for a second session. Clicking a magic link and being handed a blank
      // form asking for your kid's height, GPA and NCAA ID — before the
      // product has shown you anything — is homework, and people closed the
      // tab.
      //
      // Camps is the opposite: it's full on arrival, it's the one thing here
      // that can't be found anywhere else, and it costs the visitor nothing.
      // Profile fields are needed to *email* a coach, so My Info gets asked
      // for at that point instead, when the reason for it is obvious.
      //
      // Only for genuinely empty accounts — anyone with real data keeps
      // landing on their roster, which is what a returning user wants.
      const brandNew =
        p && !p.name &&
        !(coachesRes.data || []).length &&
        !(filmRes.data || []).length &&
        !(campsRes.data || []).length;
      // "Start as a club coach" on /teams (Dec 19 2026): a brand-new account
      // starts as a club coach on the Team tab, where the Team plan is.
      let coachIntent = false;
      try { coachIntent = localStorage.getItem('rg-intent') === 'coach'; } catch { /* no storage */ }
      if (brandNew && coachIntent && !p.role) {
        const { error: roleErr } = await supabase.from('profiles').upsert({ id: authedUser.id, role: 'coach' }, { onConflict: 'id' });
        if (!roleErr) p.role = 'coach';
      }
      if (coachIntent) {
        try { localStorage.removeItem('rg-intent'); } catch { /* nothing to clear */ }
      }
      if (brandNew) setActiveTab(p.role === 'coach' ? 'team' : 'camps');
      // Camps stays the page underneath — the setup is offered on top of it,
      // once, with "Look around first" as a real option.
      let setupSeen = false;
      try { setupSeen = localStorage.getItem(`rg-setup-seen-${authedUser.id}`) === '1'; } catch { /* no storage */ }
      if (brandNew && p?.role !== 'coach' && !setupSeen) setSetupOpen(true);
      setFirstQ(readFirstQ(authedUser.id));
      setFcTeam(readTeam(authedUser.id));
      setCoaches(coachesRes.data || []);
      setFilm(filmRes.data || []);
      setEvents(eventsRes.data || []);

      let tpls = templatesRes.data || [];
      if (tpls.length === 0) {
        const seedRows = DEFAULT_TEMPLATES.map((t) => ({
          user_id: authedUser.id,
          name: t.name,
          subject: t.subject,
          body: t.body,
        }));
        // Upsert with ignoreDuplicates, not a plain insert — if this load()
        // ever runs twice in close succession (React can double-invoke
        // effects), two concurrent "tpls.length === 0" checks could both
        // pass before either insert lands, seeding two full sets of
        // defaults. The unique (user_id, name) constraint makes the second
        // attempt a no-op instead of a duplicate row. Re-fetch afterward
        // since ignoreDuplicates means the response only contains rows that
        // were newly inserted, not ones skipped as conflicts.
        await supabase.from('templates').upsert(seedRows, { onConflict: 'user_id,name', ignoreDuplicates: true });
        const { data: refetched } = await supabase
          .from('templates')
          .select('*')
          .eq('user_id', authedUser.id)
          .order('created_at', { ascending: true });
        tpls = refetched || [];
      }
      setTemplates(tpls);
      if (tpls.length) setComposeTemplateId(tpls[0].id);

      // No seeding here anymore. Camps used to be copied out of a static
      // array into every athlete's user_camps on first load, which meant a
      // camp added later never reached anyone who'd already signed up, and
      // a wrong date could never be corrected. The catalog is now the
      // shared `camps` table; user_camps holds only what this athlete has
      // chosen to track.
      setCamps(campsRes.data || []);
      // A showcase with no named programs is kept in the table but never shown
      // (see lib/showcases.js), so it is dropped here and every count and filter
      // below sees the same list the athlete does.
      setSharedCamps((sharedCampsRes.data || []).filter(isListable));

      const loadedInfo = {
        name: p?.name || '',
        sport: p?.sport || '',
        gradYear: p?.grad_year || '',
        email: p?.email || authedUser.email || '',
        school: p?.school || '',
        phone: p?.phone || '',
        showPhone: !!p?.show_phone,
        schoolCity: p?.school_city || '',
        schoolState: p?.school_state || '',
        position: p?.position || '',
        height: p?.height || '',
        gpa: p?.gpa || '',
        ncaaId: p?.ncaa_id || '',
        showNcaaPublicly: !!p?.show_ncaa_publicly,
        bio: p?.bio || '',
        instagram: p?.instagram || '',
        twitter: p?.twitter || '',
        facebook: p?.facebook || '',
        weight: p?.weight || '',
        jerseyNumber: p?.jersey_number || '',
        clubTeam: p?.club_team || '',
        showClubTeam: !!p?.show_club_team,
        scheduleDetail: p?.schedule_detail === 'full' ? 'full' : 'cities',
        clubCoach: p?.club_coach || '',
        hsCoach: p?.hs_coach || '',
        testScores: p?.test_scores || '',
        intendedMajor: p?.intended_major || '',
        keyStats: p?.key_stats || '',
        stats: p?.stats && typeof p.stats === 'object' ? p.stats : {},
        parentContact: p?.parent_contact || '',
        statsContext: p?.stats_context || '',
        phoneLabel: p?.phone_label || '',
        coachRefs: Array.isArray(p?.coach_refs) ? p.coach_refs : [],
        showCoachRefs: !!p?.show_coach_refs,
      };
      setInfoForm(loadedInfo);
      setInfoSnapshot(JSON.stringify(loadedInfo));
      setRole(p?.role || null);
      // Default to the column defaults when a profile row is brand new, so the
      // checkboxes match what the send jobs would actually do.
      setEmailReminders(p?.email_reminders !== false);
      setEmailOpenAlerts(p?.email_open_alerts !== false);
      setEmailNewsletter(p?.email_newsletter === true);
      setAvatarUrl(p?.avatar_url || '');
      setPublishSlug(p?.public_slug || slugify(p?.name || ''));
      setPublished(!!p?.public_published);

      const { data: ownedTeam } = await supabase.from('teams').select('*').eq('owner_id', authedUser.id).maybeSingle();
      const { data: schoolPlan } = await supabase.from('school_plans').select('max_athletes').eq('owner_id', authedUser.id).maybeSingle();
      setTeamLimit(schoolPlan?.max_athletes || 12);
      if (ownedTeam) {
        setTeam(ownedTeam);
        const { data: members } = await supabase
          // A view with only these columns (supabase/58) — a club coach has no
          // business reading the rest of an athlete's profile row.
          .from('team_member_profiles')
          .select('id, name, public_slug, public_published')
          .eq('team_id', ownedTeam.id);
        setTeamMembers(members || []);
      } else if (p?.team_id) {
        const { data: joined } = await supabase.from('teams').select('id, name').eq('id', p.team_id).maybeSingle();
        setJoinedTeam(joined || null);
        setTeamShare(!!p.team_share_progress);
        setTeamShowcase(!!p.team_showcase);
        if (joined) {
          const since = new Date(Date.now() - 21 * 86400000).toISOString();
          const { data: ups } = await supabase.from('team_updates').select('id, body, created_at').eq('team_id', joined.id).gte('created_at', since).order('created_at', { ascending: false }).limit(1);
          const latest = ups?.[0] || null;
          setTeamUpdate(latest);
          // "Seen by" for the coach. Insert only; a second view changes nothing.
          if (latest) supabase.from('team_update_seen').upsert({ update_id: latest.id, user_id: authedUser.id }, { onConflict: 'update_id,user_id', ignoreDuplicates: true }).then(() => {}, () => {});
        }
      } else if (p?.role !== 'coach') {
        // recruitgrid.app/t/<code> (the coach's invite link) left the code in
        // this browser; join that team now that the athlete is signed in.
        let pending = '';
        try { pending = localStorage.getItem('rg-team-code') || ''; } catch { /* no storage */ }
        if (pending) {
          try { localStorage.removeItem('rg-team-code'); } catch { /* nothing to clear */ }
          setPendingTeamCode(pending);
        }
      }

      setLoading(false);
    }
    load();
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    window.location.href = '/';
  }

  // ---------- ROSTER ----------
  function openAddCoach() {
    setEditingCoachId(null);
    setCoachForm(emptyCoachForm);
    setCoachSportOther(false);
    setCoachModalOpen(true);
  }

  function openEditCoach(c) {
    setEditingCoachId(c.id);
    setCoachForm({
      name: c.name || '',
      school: c.school || '',
      sport: c.sport || '',
      level: c.level || '',
      tier: c.tier || 'target',
      email: c.email || '',
      status: c.status || 'not_contacted',
      lastContacted: timestampToDate(c.status_changed_at),
      notes: c.notes || '',
      questionnaire_url: c.questionnaire_url || '',
      next_step_on: c.next_step_on || '',
      next_step_note: c.next_step_note || '',
    });
    setCoachSportOther(Boolean(c.sport) && !SPORT_OPTIONS.includes(c.sport));
    setCoachModalOpen(true);
  }

  // The free-tier caps are enforced by RLS insert policies (see
  // supabase/21-enforce-free-limits.sql), so a blocked add comes back as a
  // generic "violates row-level security policy" error. Translate it rather
  // than showing the athlete raw Postgres.
  function saveErrorMessage(error, whatHitTheCap) {
    if (error.code === '42501') {
      return `You've reached the Free plan's ${whatHitTheCap} limit. Upgrade from the Plans tab to add more.`;
    }
    return "Couldn't save: " + error.message;
  }

  async function saveCoach(e) {
    e.preventDefault();
    if (!coachForm.name.trim()) {
      alert('Coach name is required.');
      return;
    }
    // The same coach at the same school twice is always a slip (Dec 9 2026:
    // 4 of 10 same-school pairs across all accounts). Different coaches at
    // one school, or two sports there, are on purpose and stay allowed.
    const formKey = rosterKey(coachForm.school);
    const formName = coachForm.name.trim().toLowerCase();
    const formEmail = (coachForm.email || '').trim().toLowerCase();
    const twin = formKey && coaches.find((c) => c.id !== editingCoachId
      && rosterKey(c.school) === formKey
      && ((c.name || '').trim().toLowerCase() === formName
        || (formEmail && (c.email || '').trim().toLowerCase() === formEmail)));
    if (twin) {
      alert(`${(twin.name || coachForm.name).trim()} at ${(twin.school || coachForm.school).trim()} is already on your list. Open that one to update it instead.`);
      return;
    }
    if (!editingCoachId && atSpotLimit(coachForm.school)) {
      // Peak intent: they've filled the free roster and are trying to add more.
      setUpgradeReason('coaches');
      return;
    }
    // lastContacted is a form field, not a column — split it out before it
    // reaches Postgres, or the write fails on an unknown column.
    const { lastContacted, ...formFields } = coachForm;
    // A date input gives '' when cleared, which Postgres won't take as a date.
    // A new or changed date gets its own reminder email, so the stamp resets.
    const before = editingCoachId ? coaches.find((c) => c.id === editingCoachId) : null;
    const nextStepOn = formFields.next_step_on || null;
    const coachFields = {
      ...formFields,
      next_step_on: nextStepOn,
      next_step_note: nextStepOn ? (formFields.next_step_note || '').trim() || null : null,
      ...(nextStepOn !== (before?.next_step_on || null) ? { next_step_reminded_at: null } : {}),
    };
    const statusChangedAt = statusImpliesContact(coachForm.status)
      ? dateToTimestamp(lastContacted) || new Date().toISOString()
      : null;

    if (editingCoachId) {
      const { data: updated, error } = await supabase
        .from('coaches')
        .update({ ...coachFields, status_changed_at: statusChangedAt, updated_at: new Date().toISOString() })
        .eq('id', editingCoachId)
        .select()
        .single();
      if (error) {
        alert("Couldn't save: " + error.message);
        return;
      }
      setCoaches((cs) => cs.map((c) => (c.id === updated.id ? updated : c)));
    } else {
      const { data: inserted, error } = await supabase
        .from('coaches')
        .insert({ ...coachFields, status_changed_at: statusChangedAt, user_id: user.id })
        .select()
        .single();
      if (error) {
        alert(saveErrorMessage(error, 'coach'));
        return;
      }
      // If a "Coaching Staff" placeholder exists for this same school — created
      // when a questionnaire was tracked before the real coach was added —
      // absorb its questionnaire onto this coach and remove it, so the school
      // shows as one row, not two.
      const placeholder = coaches.find(
        (c) =>
          c.name === 'Coaching Staff' &&
          normSchool(c.school) === normSchool(inserted.school) &&
          (c.questionnaire_submitted_at || c.questionnaire_url)
      );
      if (placeholder) {
        const patch = {
          questionnaire_submitted_at: inserted.questionnaire_submitted_at || placeholder.questionnaire_submitted_at,
          questionnaire_url: inserted.questionnaire_url || placeholder.questionnaire_url,
        };
        await supabase.from('coaches').update(patch).eq('id', inserted.id);
        await supabase.from('coaches').delete().eq('id', placeholder.id);
        setCoaches((cs) => [{ ...inserted, ...patch }, ...cs.filter((c) => c.id !== placeholder.id)]);
      } else {
        setCoaches((cs) => [inserted, ...cs]);
      }
    }
    // Queue a newly-added questionnaire link for review, so a good one can be
    // promoted into the shared finder. Fire-and-forget and fully non-fatal: the
    // unique (user_id, url) index makes re-saves a no-op, and if the table
    // isn't there yet (migration 34) the coach still saves fine.
    if (coachForm.questionnaire_url && coachForm.questionnaire_url.trim()) {
      supabase
        .from('questionnaire_submissions')
        .insert({
          user_id: user.id,
          school: coachForm.school || '',
          level: coachForm.level || '',
          sport: coachForm.sport || '',
          url: coachForm.questionnaire_url.trim(),
        })
        .then(() => {}, () => {});
    }
    setCoachModalOpen(false);
  }

  async function deleteCoach(id) {
    const c = coaches.find((x) => x.id === id);
    // Same test as the trigger in supabase/83: emailed, questionnaire sent or
    // any status past "not contacted".
    const contacted = !!c && !!((c.status && c.status !== 'not_contacted') || c.last_emailed_at || c.questionnaire_submitted_at);
    const key = rosterKey(c?.school);
    const question = isFreeTier && contacted && key
      ? `You've written to this coach, so ${c.school.trim()} still counts toward your ${FREE_COACH_LIMIT} free schools after you remove it. Keep it on your list to track their reply.\n\nRemove it anyway?`
      : 'Remove this coach from your roster?';
    if (!confirm(question)) return;
    const { error } = await supabase.from('coaches').delete().eq('id', id);
    if (error) {
      alert("Couldn't delete: " + error.message);
      return;
    }
    setCoaches((cs) => cs.filter((x) => x.id !== id));
    if (contacted && key) setSpentSchools((ks) => (ks.includes(key) ? ks : [...ks, key]));
  }

  async function updateTier(id, tier) {
    const previous = coaches;
    setCoaches((cs) => cs.map((c) => (c.id === id ? { ...c, tier } : c)));
    const { error } = await supabase.from('coaches').update({ tier }).eq('id', id);
    if (error) {
      setCoaches(previous);
      alert("Couldn't change the lane: " + error.message);
    }
  }

  async function updateStatus(id, status) {
    const previous = coaches;
    const statusChangedAt = new Date().toISOString();
    setCoaches((cs) => cs.map((c) => (c.id === id ? { ...c, status, status_changed_at: statusChangedAt } : c)));
    const { error } = await supabase.from('coaches').update({ status, status_changed_at: statusChangedAt }).eq('id', id);
    if (error) {
      setCoaches(previous);
      alert("Couldn't update status: " + error.message);
      return;
    }
    // A reply is the moment a coach is most likely to say "come to camp next
    // summer" or "send film after the season" — and least likely to be
    // remembered months later. Ask for a next step while it's fresh.
    const coach = previous.find((c) => c.id === id);
    if (status === 'responded' && coach && !coach.next_step_on) {
      setNextStepPrompt({ coachId: id, date: '', note: '' });
    }
  }

  // Dates as YYYY-MM-DD in the browser's own time zone.
  const dayString = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function nextStepShortcut(kind) {
    const d = new Date();
    if (kind === 'two-weeks') d.setDate(d.getDate() + 14);
    if (kind === 'camp-season') {
      // The next January 15: summer camps mostly post January through April.
      d.setFullYear(d.getMonth() === 0 && d.getDate() < 15 ? d.getFullYear() : d.getFullYear() + 1, 0, 15);
    }
    return dayString(d);
  }

  async function saveNextStep(coachId, date, note) {
    const previous = coaches;
    const patch = {
      next_step_on: date || null,
      next_step_note: date ? (note || '').trim() || null : null,
      next_step_reminded_at: null,
    };
    setCoaches((cs) => cs.map((c) => (c.id === coachId ? { ...c, ...patch } : c)));
    const { error } = await supabase.from('coaches').update(patch).eq('id', coachId);
    if (error) {
      setCoaches(previous);
      alert("Couldn't save the next step: " + error.message);
      return false;
    }
    return true;
  }

  // Records that the athlete emailed this coach. We can't know they hit send in
  // their own mail app, but taking the send/copy action is a strong enough
  // signal to log — and one wrong stamp is harmless and easy to fix. Sending a
  // first email also moves the coach off 'not_contacted', which starts the
  // follow-up clock the roster already reads from status_changed_at.
  // Sending an email moves a coach forward: Not contacted becomes Contacted,
  // and Needs follow-up becomes Contacted too — the follow-up just went out.
  // Responded and Committed are left alone; an email doesn't undo a reply.
  async function logEmailSent(id, { write = true } = {}) {
    const now = new Date().toISOString();
    const previous = coaches;
    setCoaches((cs) =>
      cs.map((c) => {
        if (c.id !== id) return c;
        const advanced = c.status === 'not_contacted' || c.status === 'followup';
        return {
          ...c,
          last_emailed_at: now,
          status: advanced ? 'contacted' : c.status,
          status_changed_at: advanced ? now : c.status_changed_at,
        };
      })
    );
    const coach = previous.find((c) => c.id === id);
    const patch =
      coach && (coach.status === 'not_contacted' || coach.status === 'followup')
        ? { last_emailed_at: now, status: 'contacted', status_changed_at: now }
        : { last_emailed_at: now };
    if (!write) return;
    const { error } = await supabase.from('coaches').update(patch).eq('id', id);
    if (error) {
      setCoaches(previous);
      alert("Couldn't log the email: " + error.message);
    }
  }

  // Toggle a school's prospect questionnaire between submitted and not — a
  // timestamp (null = not done) rather than a boolean, so the roster can show
  // "submitted 3d ago" the same way it does for emails.
  async function toggleQuestionnaire(id) {
    const previous = coaches;
    const coach = previous.find((c) => c.id === id);
    const next = coach?.questionnaire_submitted_at ? null : new Date().toISOString();
    setCoaches((cs) => cs.map((c) => (c.id === id ? { ...c, questionnaire_submitted_at: next } : c)));
    const { error } = await supabase
      .from('coaches')
      .update({ questionnaire_submitted_at: next })
      .eq('id', id);
    if (error) {
      setCoaches(previous);
      alert("Couldn't update the questionnaire: " + error.message);
    }
  }

  // Match a roster school to a known questionnaire so its link can be shown on
  // the row. Conservative: exact match after normalizing case/punctuation and
  // dropping only filler words (not "state" — that distinguishes real schools).
  // No match rather than a risky one, so nobody's sent to the wrong form.
  function findQuestionnaire(school, sport) {
    // Search everything the finder shows: the curated file AND links approved
    // into the shared set. Rules in lib/questionnaire-match.js, shared with the
    // second first-email nudge.
    return matchQuestionnaire(allQuestionnaires, school, sport, athleteGender);
  }

  // From the Questionnaire finder: open the form, then offer to log it on the
  // roster. If a coach for that school already exists we stamp that row;
  // otherwise we add a school-level entry so the questionnaire is tracked even
  // before a specific coach is known.
  function openQuestionnaire(url, rowKey) {
    window.open(url, '_blank', 'noopener');
    setQConfirmRow(rowKey);
  }

  async function addQuestionnaireToRoster([school, , level, , sport, url]) {
    const now = new Date().toISOString();
    const existing = coaches.find(
      (c) => (c.school || '').trim().toLowerCase() === school.trim().toLowerCase()
    );
    if (existing) {
      const patch = { questionnaire_submitted_at: now, questionnaire_url: existing.questionnaire_url || url };
      setCoaches((cs) => cs.map((c) => (c.id === existing.id ? { ...c, ...patch } : c)));
      const { error } = await supabase.from('coaches').update(patch).eq('id', existing.id);
      if (error) return alert("Couldn't update your roster: " + error.message);
    } else {
      if (atSpotLimit(school)) {
        setUpgradeReason('coaches');
        return;
      }
      const { data: inserted, error } = await supabase
        .from('coaches')
        .insert({
          name: 'Coaching Staff',
          school,
          sport,
          level,
          status: 'not_contacted',
          questionnaire_submitted_at: now,
          questionnaire_url: url,
          user_id: user.id,
        })
        .select()
        .single();
      if (error) return alert("Couldn't add to your roster: " + error.message);
      setCoaches((cs) => [...cs, inserted]);
    }
    setQDoneUrls((s) => new Set(s).add(url));
  }

  // A profile link for pasting into one school's questionnaire — carrying that
  // school's own code, so an open shows up as that school (👀 on the roster,
  // the alert email, Today). The code lives on a roster row, so a school not on
  // the roster yet is added as "Coaching Staff", the same row tracking the
  // questionnaire would create.
  async function copyQuestionnaireLink([school, , level, , sport]) {
    if (!published) {
      alert('Publish your profile first (My Info → Publish), so the link works when a coach opens it.');
      return;
    }
    let row = coaches.find((c) => (c.school || '').trim().toLowerCase() === school.trim().toLowerCase());
    if (!row) {
      if (atSpotLimit(school)) {
        setUpgradeReason('coaches');
        return;
      }
      const { data: inserted, error } = await supabase
        .from('coaches')
        .insert({ name: 'Coaching Staff', school, sport, level, status: 'not_contacted', user_id: user.id })
        .select()
        .single();
      if (error) return alert("Couldn't add the school to your roster: " + error.message);
      setCoaches((cs) => [...cs, inserted]);
      row = inserted;
    }
    const link = `https://${profileLinkFor(row)}`;
    try {
      await navigator.clipboard.writeText(link);
      setQLinkCopied(school);
      setTimeout(() => setQLinkCopied((cur) => (cur === school ? '' : cur)), 2500);
    } catch {
      window.prompt('Copy this link into the questionnaire:', link);
    }
  }

  function quickAddCoachFromCollege(name, division) {
    setEditingCoachId(null);
    // The finder already knows the division; carrying it over also tells the
    // staff-directory link whether this can be an NCAA school at all.
    const level = LEVEL_OPTIONS.includes(division) ? division : emptyCoachForm.level;
    setCoachForm({ ...emptyCoachForm, name: '', school: name, level });
    setCoachSportOther(false);
    setCoachModalOpen(true);
  }

  // College Finder: the row's coach straight onto the roster, address and
  // all. /api/coach-finder/add looks the coach up on the server, so a Free
  // account's page never holds the address; it spends one of the ten free
  // addresses there, and inserts with the athlete's own session so the
  // ten-coach roster cap still holds. The new row is read back so it shows
  // on the roster without a reload.
  async function addFinderCoach(row, sportLabel, sportKey, team) {
    const line = row.coach;
    if (!line?.sourceUrl) return;
    setCollegeAdded((a) => ({ ...a, [row.school]: 'adding' }));
    const level = LEVEL_OPTIONS.includes(row.division) ? row.division : 'D1';
    try {
      const res = await fetch('/api/coach-finder/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ school: row.school, level, sport: sportLabel, sportKey, sourceUrl: line.sourceUrl, team: line.team || team || '' }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (json.limit) setCollegeCoaches((c) => (c.free ? { ...c, free: { ...c.free, used: c.free.of } } : c));
        setCollegeAdded((a) => ({ ...a, [row.school]: json.error || 'Could not add. Try again.' }));
        return;
      }
      if (json.spent) setCollegeCoaches((c) => (c.free ? { ...c, free: { ...c.free, used: c.free.used + 1 } } : c));
      const { data: inserted } = await supabase.from('coaches').select('*').eq('id', json.id).maybeSingle();
      if (inserted) setCoaches((cs) => [inserted, ...cs.filter((c) => c.id !== inserted.id)]);
      setCollegeAdded((a) => ({ ...a, [row.school]: 'ok' }));
    } catch {
      setCollegeAdded((a) => ({ ...a, [row.school]: 'Could not add. Check your connection.' }));
    }
  }

  // ---------- COMPOSE ----------
  function templateById(id) {
    return templates.find((t) => t.id === id) || templates[0];
  }

  // templateId is optional: the roster keeps whatever template was last used,
  // while the Templates tab passes the one being looked at.
  function openCompose(c, templateId) {
    setComposeCoach(c);
    const t = templateById(templateId) || templateById(composeTemplateId) || templates[0];
    if (t) {
      setComposeTemplateId(t.id);
      setComposeSubject(fillMergeTags(t.subject, c, profileForTags(c)));
      setComposeBody(fillMergeTags(t.body, c, profileForTags(c)));
    }
    setComposeOpen(true);
  }

  // Emails from Replies on X ("left on Seen" follow-up, thank you for the
  // call). Not saved templates, so the compose window's picker shows "From
  // Replies on X"; picking a saved template replaces it.
  function openXEmail(c, kind) {
    const t = X_EMAILS[kind] || X_EMAILS.followup;
    setComposeCoach(c);
    setComposeTemplateId(null);
    setComposeSubject(fillMergeTags(t.subject, c, profileForTags(c)));
    setComposeBody(fillMergeTags(t.body, c, profileForTags(c)));
    setComposeOpen(true);
  }

  // The profile link in an email to a coach carries that coach's own code, so
  // the roster can show when that coach opened it (see /api/opened). Without a
  // coach — or before migration 54 gives the row a code — it is the plain link.
  function profileLinkFor(coach) {
    const base = `recruitgrid.app/${slugify(publishSlug)}`;
    return coach?.link_token ? `${base}?c=${coach.link_token}` : base;
  }

  // Everything fillMergeTags reads. {{location}}, {{stat_line}},
  // {{academics}}' test scores and major, {{club_team}} and {{key_stats}} all
  // came out blank until these were passed — and tidy() then dropped the empty
  // "Season:" line, so emails lost their stats without anyone noticing.
  function profileForTags(coach) {
    return {
      // The athlete's next dates, for {{schedule}} in the game-invite email.
      events: events.filter((ev) => (ev.end_date || ev.date) >= new Date().toLocaleDateString('en-CA')),
      name: infoForm.name,
      sport: infoForm.sport,
      grad_year: infoForm.gradYear,
      school: infoForm.school,
      school_city: infoForm.schoolCity,
      school_state: infoForm.schoolState,
      position: infoForm.position,
      height: infoForm.height,
      gpa: infoForm.gpa,
      ncaa_id: infoForm.ncaaId,
      test_scores: infoForm.testScores,
      intended_major: infoForm.intendedMajor,
      club_team: infoForm.clubTeam,
      key_stats: infoForm.keyStats,
      jersey_number: infoForm.jerseyNumber,
      phone: infoForm.phone,
      stats: infoForm.stats || {},
      // Only a published profile has a working link. Unpublished slugs 404,
      // so leave the tag empty rather than send a coach a dead link.
      profile_link: published ? profileLinkFor(coach) : '',
    };
  }

  function appendProfileLink() {
    if (!published) {
      alert('Publish your profile first: My Info → Publish, so the link actually works for the coach.');
      return;
    }
    const link = profileLinkFor(composeCoach);
    if ((composeBody || '').includes(`recruitgrid.app/${slugify(publishSlug)}`)) return; // already there
    setComposeBody((b) => `${(b || '').trimEnd()}\n\nMy recruiting profile (stats, grades, film): ${link}`);
  }

  function onComposeTemplateChange(id) {
    setComposeTemplateId(id);
    const t = templates.find((x) => x.id === id);
    if (!t) return;
    setComposeSubject(fillMergeTags(t.subject, composeCoach, profileForTags(composeCoach)));
    setComposeBody(fillMergeTags(t.body, composeCoach, profileForTags(composeCoach)));
  }

  // ---- Opening a coach email in the athlete's own mail (lib/open-email.js).
  // It marks the coach emailed as it opens, because the site can't see what
  // happens in Gmail. The bar at the bottom offers an Undo for the times the
  // app didn't open or the email wasn't sent: it puts back both the email and
  // the coach's place on the roster.
  const thisDevice = () =>
    mailDevice({ userAgent: navigator.userAgent, platform: navigator.platform, maxTouchPoints: navigator.maxTouchPoints });

  function openInMail(via, item) {
    siteSends.filter((x) => x.status === 'waiting').forEach((x) => doSiteSend(x));
    const c = coaches.find((x) => x.id === item.coachId);
    const mail = { to: item.to, cc: parentCopyTo && copyParent ? parentCopyTo : '', subject: item.subject, body: item.body };
    const gmail = via === 'gmail' ? gmailLink(mail, thisDevice()) : '';
    if (gmail.startsWith('https:')) window.open(gmail, '_blank', 'noopener');
    else window.location.assign(gmail || mailtoLink(mail));
    if (!c) return;
    setOpenedMail({
      ...item,
      app: gmail ? 'Gmail' : 'your mail app',
      coachLabel: coachLabelFor(c),
      before: { last_emailed_at: c.last_emailed_at || null, status: c.status, status_changed_at: c.status_changed_at || null },
    });
    logEmailSent(c.id);
  }

  // The line that says what was just opened. Inside Write to your coaches it
  // sits at the top of the pop-up, so it never covers the buttons on a phone.
  const openedMailRow = (dismiss) =>
    openedMail && (
      <div className="site-send-row opened" role="status">
        <span>
          ✓ Opened for {openedMail.coachLabel}. Press Send in {openedMail.app}.
        </span>
        <button type="button" onClick={undoOpenedMail}>Didn’t send? Undo</button>
        {dismiss && <button type="button" className="x" aria-label="Dismiss" onClick={() => setOpenedMail(null)}>×</button>}
      </div>
    );

  // What happens next, under the buttons. Phones open an app, computers a tab.
  function mailNote() {
    const device = thisDevice();
    const opens = {
      computer: 'Gmail opens in a new tab with the email filled in.',
      iphone: 'The Gmail app opens with the email filled in. No Gmail app on this phone? Use Mail app.',
      android: 'Your email app opens with the email filled in.',
    }[device];
    return (
      <div className="site-send-note">
        {opens} Check it’s from {replyEmail || 'your own email'}, then press Send there.
        {early.coachSend && ' Or press Send here, and it goes out from RecruitGrid under your name with a copy to you.'}
      </div>
    );
  }

  // Only a parent address that was confirmed for the weekly parent update.
  const parentCopyTo =
    profile?.parent_confirmed_email && profile.parent_confirmed_email === profile.parent_email ? profile.parent_confirmed_email : '';
  const parentCopyBox = parentCopyTo && (
    <label className="site-send-parent">
      <input type="checkbox" checked={copyParent} onChange={(e) => setCopyParent(e.target.checked)} />
      Send a copy to my parent ({parentCopyTo})
    </label>
  );

  // An address that bounced once will bounce again (supabase/88).
  const bouncedOk = (c) =>
    !c?.email_bounced_at || window.confirm(`Your last email to ${c.email} bounced, so that address probably no longer works. Open it anyway?`);

  async function undoOpenedMail() {
    const item = openedMail;
    if (!item) return;
    setOpenedMail(null);
    putEmailBack(item);
    const previous = coaches;
    // If the status was changed by hand since, leave that alone.
    const now = coaches.find((c) => c.id === item.coachId);
    const marked = item.before.status === 'not_contacted' || item.before.status === 'followup' ? 'contacted' : item.before.status;
    const back = now && now.status !== marked ? { last_emailed_at: item.before.last_emailed_at } : item.before;
    setCoaches((cs) => cs.map((c) => (c.id === item.coachId ? { ...c, ...back } : c)));
    const { error } = await supabase.from('coaches').update(back).eq('id', item.coachId);
    if (error) {
      setCoaches(previous);
      alert("Couldn't undo it on your roster: " + error.message);
    }
  }

  function sendCompose(via) {
    const to = composeCoach?.email;
    if (!to) {
      alert("This coach doesn't have an email on file yet. Add one from the roster, or use Copy Text to paste it in manually.");
      return;
    }
    if (BRACKET_LEFT.test(composeBody) && !window.confirm('There’s still a note in [brackets] in this email. It’s meant for you to fill in or delete. Open it anyway?')) {
      return;
    }
    if (!bouncedOk(composeCoach)) return;
    openInMail(via, { source: 'compose', coachId: composeCoach.id, to, subject: composeSubject, body: composeBody });
    setComposeOpen(false);
  }

  // ---------- WRITE TO YOUR COACHES ----------
  // Coaches in a lane, those worth writing to now first: opened the profile
  // since they were last emailed, then never emailed, then quiet longest.
  // `now` is taken when the flow opens (see openBatch), so rendering the list
  // never reads the clock.
  function batchCandidates(lane, now = batch?.now || 0) {
    const quietBefore = now - BATCH_QUIET_DAYS * 86400000;
    return coaches
      .filter((c) => c.tier === lane)
      .map((c) => {
        const last = lastContactAt(c);
        const openedSince = c.link_last_opened_at && (!last || new Date(c.link_last_opened_at) > new Date(last));
        const due = !['committed', 'responded'].includes(c.status) && (!last || new Date(last).getTime() < quietBefore);
        return { c, last, openedSince, due: due || openedSince, hasEmail: !!(c.email || '').trim() };
      })
      .sort((a, b) => {
        const rank = (x) => (!x.hasEmail ? 4 : x.openedSince ? 0 : !x.last ? 1 : x.due ? 2 : 3);
        return rank(a) - rank(b) || new Date(a.last || 0) - new Date(b.last || 0);
      });
  }

  function batchPreselect(lane, now = batch?.now || 0) {
    return batchCandidates(lane, now).filter((x) => x.hasEmail && x.due).slice(0, BATCH_PRESELECT).map((x) => x.c.id);
  }

  function openBatch(lane, templateId) {
    const withCoaches = BATCH_LANES.filter((l) => coaches.some((c) => c.tier === l));
    const start = lane && withCoaches.includes(lane) ? lane : withCoaches[0] || 'target';
    const tpl = findTemplate(templates, templateId) || findTemplate(templates, 't_intro') || templates[0];
    const now = Date.now();
    setBatch({ step: 'pick', lane: start, selected: batchPreselect(start, now), templateId: tpl?.id || null, queue: [], index: 0, results: {}, now });
  }

  // `fresh` is the row itself, for a coach saved a moment ago that this
  // render's `coaches` doesn't have yet.
  function loadBatchCoach(coachId, templateId, fresh = null) {
    const c = fresh || coaches.find((x) => x.id === coachId);
    const t = templateById(templateId);
    if (!c || !t) return;
    setBatchSubject(fillMergeTags(t.subject, c, profileForTags(c)));
    const base = fillMergeTags(t.body, c, profileForTags(c));
    setBatchBase(base);
    setBatchLine('');
    setLineHelp(null);
    setBatchBody(applyPersonalLine(base, ''));
    setBatchBodyEdited(false);
  }

  // Straight to the write step for one coach — the button in the open-alert
  // email and the Today list both land here.
  function writeToCoach(coachId, templateKey = 't_followup', fresh = null) {
    const c = fresh || coaches.find((x) => x.id === coachId);
    if (!c || !(c.email || '').trim()) return false;
    const tpl = findTemplate(templates, templateKey) || findTemplate(templates, 't_followup') || templates[0];
    if (!tpl) return false;
    setBatch({ step: 'write', lane: c.tier || 'target', selected: [c.id], templateId: tpl.id, queue: [c.id], index: 0, results: {}, now: loadedAt });
    loadBatchCoach(c.id, tpl.id, fresh);
    return true;
  }

  // What happens the moment a profile goes live. It used to be an alert saying
  // "copy the link and send it to a coach" — and the 2026-09-23 numbers showed
  // how that ends: four published profiles, one athlete who had ever emailed
  // anybody. Publishing feels like finishing. So land them on the next click
  // instead of congratulating them: the composer if a coach has an address,
  // the roster (where each school carries its staff-directory link) if not.
  function afterPublish(slug) {
    const target = coaches.find((c) => (c.email || '').trim());
    if (target && writeToCoach(target.id, 't_intro')) return;
    setActiveTab('roster');
    const needsEmail = coaches.find((c) => (c.school || '').trim());
    // The Today card is waiting at the top of the roster; point at that and
    // not at a second, different next step.
    const cardWaiting = !firstQ.closed && !stats.questionnaires;
    alert(
      cardWaiting
        ? `Your profile is live at recruitgrid.app/${slug}.\n\nNext: send your first questionnaire. It's at the top of your roster.`
        : firstCoach?.items?.some((x) => !x.limit)
        ? `Your profile is live at recruitgrid.app/${slug}.\n\nNext: write to your first coach. It's at the top of your roster.`
        : needsEmail
        ? `Your profile is live at recruitgrid.app/${slug}.\n\nNext: find the coach's email for ${needsEmail.school}. The link is on that school in your roster.`
        : `Your profile is live at recruitgrid.app/${slug}.\n\nNext: add the schools you want to hear from, and each one comes with a link to its coaching staff.`
    );
  }

  function startBatch() {
    if (!batch?.selected.length) return;
    // Keep the order shown in the list, not the order boxes were ticked.
    const order = batchCandidates(batch.lane).map((x) => x.c.id);
    const queue = order.filter((id) => batch.selected.includes(id));
    setBatch({ ...batch, step: 'write', queue, index: 0, results: {} });
    loadBatchCoach(queue[0], batch.templateId);
  }

  const batchBodyShown = batchBodyEdited ? batchBody : applyPersonalLine(batchBase, batchLine);

  function onBatchLineChange(value) {
    // Once the email itself has been edited, the line is kept in step by
    // swapping the previous answer (or the brackets) for the new one.
    if (batchBodyEdited) {
      const ph = firstBracketLine(batchBody);
      const prev = batchLine.trim();
      if (prev && value.trim() && batchBody.includes(prev)) setBatchBody(batchBody.replace(prev, value.trim()));
      else if (ph && value.trim()) setBatchBody(batchBody.replace(ph, value.trim()));
    }
    setBatchLine(value);
  }

  // Up to three versions of the personal line, written from what the athlete
  // typed and the true facts on file; or a question back when there's
  // nothing real to say. They pick one, and it lands in the line box.
  async function askLineHelp(c, camp, hint) {
    const words = lineHelp?.words || '';
    setLineHelp((h) => ({ ...(h || {}), words, loading: true, error: '', lines: [], ask: '' }));
    try {
      const res = await fetch('/api/coach-line', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          coachId: c.id,
          templateKey: builtinKeyOf(templateById(batch.templateId)),
          hint,
          words,
          camp: camp ? { name: camp.camp_name, date: camp.date, saved: trackedCampIds.has(camp.id) } : null,
        }),
      });
      const json = await res.json().catch(() => ({}));
      setLineHelp((h) => ({
        ...(h || {}),
        loading: false,
        lines: res.ok ? json.lines || [] : [],
        ask: res.ok ? json.ask || '' : '',
        error: res.ok ? '' : json.error || 'Something went wrong. Try again, or write it in your own words.',
      }));
    } catch {
      setLineHelp((h) => ({ ...(h || {}), loading: false, error: 'Couldn’t reach RecruitGrid. Check your connection and try again.' }));
    }
  }

  function advanceBatch(result) {
    const coachId = batch.queue[batch.index];
    const results = { ...batch.results, [coachId]: result };
    const next = batch.index + 1;
    if (next >= batch.queue.length) {
      setBatch({ ...batch, results, step: 'done' });
      return;
    }
    setBatch({ ...batch, results, index: next });
    loadBatchCoach(batch.queue[next], batch.templateId);
  }

  function sendBatch(via) {
    const c = coaches.find((x) => x.id === batch.queue[batch.index]);
    if (!c?.email) return advanceBatch('skipped');
    const body = batchBodyShown;
    if (BRACKET_LEFT.test(body) && !window.confirm('There’s still a note in [brackets] in this email. It’s meant for you to fill in or delete. Open it anyway?')) {
      return;
    }
    if (!bouncedOk(c)) return;
    openInMail(via, { source: 'batch', coachId: c.id, to: c.email, subject: batchSubject, body, base: batchBase, line: batchLine, batchSnapshot: batch });
    advanceBatch('sent');
  }

  // ---- Send from RecruitGrid. Send hands the email to the bar at the bottom
  // of the screen, which waits SEND_UNDO_SECONDS (Undo puts it back) and then
  // sends it through /api/coach-send. The batch moves to the next coach at
  // once. The server marks the roster; here only the screen is updated.
  const SEND_UNDO_SECONDS = 5;
  const BRACKET_LEFT = /\[[^\]\n]{12,}\]/;
  const replyEmail = (infoForm.email || user?.email || '').trim();
  const coachLabelFor = (c) => (c?.name && c.name !== 'Coaching Staff' ? `${c.name} at ${c.school}` : c?.school || 'the coach');

  function queueSiteSend(item) {
    // Only the latest email has an Undo.
    setOpenedMail(null);
    // One waits at a time: a new Send sends the one before it right away.
    siteSends.filter((x) => x.status === 'waiting').forEach((x) => doSiteSend(x));
    // Unique across reloads too: it doubles as Resend's idempotency key.
    sendSeq.current += 1;
    const key = `${item.coachId}-${loadedAt}-${sendSeq.current}`;
    setSiteSends((list) => [...list.slice(-3), { ...item, key, status: 'waiting', secondsLeft: SEND_UNDO_SECONDS }]);
  }

  async function doSiteSend(item) {
    setSiteSends((list) => list.map((x) => (x.key === item.key ? { ...x, status: 'sending' } : x)));
    let error = '';
    try {
      const res = await fetch('/api/coach-send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coachId: item.coachId, subject: item.subject, body: item.body, copyParent: item.copyParent, key: item.key }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) error = json.error || 'It didn’t send. Try again, or use Gmail for this one.';
    } catch {
      error = 'Couldn’t reach RecruitGrid, so it didn’t send. Check your connection, or use Gmail.';
    }
    if (error) {
      setSiteSends((list) => list.map((x) => (x.key === item.key ? { ...x, status: 'failed', error } : x)));
      setBatch((b) => (b && b.results?.[item.coachId] === 'sent-site' ? { ...b, results: { ...b.results, [item.coachId]: 'failed' } } : b));
      return;
    }
    logEmailSent(item.coachId, { write: false });
    setSiteSends((list) => list.map((x) => (x.key === item.key ? { ...x, status: 'sent' } : x)));
    setTimeout(() => setSiteSends((list) => list.filter((x) => x.key !== item.key)), 6000);
  }

  useEffect(() => {
    if (!user?.id) return;
    fetch('/api/early-access')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j && setEarly({ coachLine: !!j.coachLine, coachSend: !!j.coachSend }))
      .catch(() => {});
  }, [user?.id]);

  // The countdown: one tick a second for the email that is waiting.
  const waitingSend = siteSends.find((x) => x.status === 'waiting');
  useEffect(() => {
    if (!waitingSend) return undefined;
    const t = setTimeout(() => {
      if (waitingSend.secondsLeft > 1) {
        setSiteSends((list) => list.map((x) => (x.key === waitingSend.key && x.status === 'waiting' ? { ...x, secondsLeft: x.secondsLeft - 1 } : x)));
      } else {
        doSiteSend(waitingSend);
      }
    }, 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waitingSend?.key, waitingSend?.secondsLeft]);

  // Undo: the email goes back where it was, exactly as written.
  function undoSiteSend(item) {
    setSiteSends((list) => list.filter((x) => x.key !== item.key));
    putEmailBack(item);
  }

  function putEmailBack(item) {
    if (item.source === 'batch' && item.batchSnapshot) {
      setBatch({ ...item.batchSnapshot, step: 'write' });
      setBatchSubject(item.subject);
      setBatchBase(item.base);
      setBatchLine(item.line);
      setBatchBody(item.body);
      setBatchBodyEdited(true);
      setLineHelp(null);
      return;
    }
    setComposeCoach(coaches.find((x) => x.id === item.coachId) || null);
    setComposeSubject(item.subject);
    setComposeBody(item.body);
    setComposeOpen(true);
  }

  // A send that failed can still go out the old way, with one click.
  function sendFailedViaGmail(item) {
    const c = coaches.find((x) => x.id === item.coachId);
    if (!c?.email) return;
    openInMail('gmail', { ...item, to: c.email });
    setSiteSends((list) => list.filter((x) => x.key !== item.key));
    setBatch((b) => (b && b.results?.[item.coachId] === 'failed' ? { ...b, results: { ...b.results, [item.coachId]: 'sent' } } : b));
  }

  function sendBatchFromSite() {
    const c = coaches.find((x) => x.id === batch.queue[batch.index]);
    if (!c?.email) return advanceBatch('skipped');
    const body = batchBodyShown;
    if (BRACKET_LEFT.test(body) && !window.confirm('There’s still a note in [brackets] in this email. It’s meant for you to fill in or delete. Send it anyway?')) {
      return;
    }
    queueSiteSend({
      source: 'batch',
      coachId: c.id,
      coachLabel: coachLabelFor(c),
      subject: batchSubject,
      body,
      copyParent: !!parentCopyTo && copyParent,
      base: batchBase,
      line: batchLine,
      batchSnapshot: batch,
    });
    advanceBatch('sent-site');
  }

  function sendComposeFromSite() {
    const c = composeCoach;
    if (!c?.id || !c.email) {
      alert("This coach doesn't have an email on file yet. Add one from the roster, or use Copy Text to paste it in manually.");
      return;
    }
    if (BRACKET_LEFT.test(composeBody) && !window.confirm('There’s still a note in [brackets] in this email. It’s meant for you to fill in or delete. Send it anyway?')) {
      return;
    }
    queueSiteSend({ source: 'compose', coachId: c.id, coachLabel: coachLabelFor(c), subject: composeSubject, body: composeBody, copyParent: !!parentCopyTo && copyParent });
    setComposeOpen(false);
  }

  function copyCompose() {
    const text = `Subject: ${composeSubject}\n\n${composeBody}`;
    navigator.clipboard
      .writeText(text)
      .then(() => {
        alert('Copied. Paste it into your email app.');
        setComposeOpen(false);
      })
      .catch(() => alert('Could not copy automatically. Select the text manually.'));
  }

  // ---------- FILM ----------
  function openAddFilm() {
    setEditingFilmId(null);
    setFilmForm(emptyFilmForm);
    setFilmUploadStatus('');
    setFilmModalOpen(true);
  }

  function openEditFilm(f) {
    setEditingFilmId(f.id);
    setFilmForm({
      title: f.title || '', url: f.url || '', sport: f.sport || '', description: f.description || '',
      category: f.category || '', season: f.season || '', jersey_number: f.jersey_number || '', is_pinned: !!f.is_pinned,
    });
    setFilmUploadStatus('');
    setFilmModalOpen(true);
  }

  // ---------- schedule ----------
  function openAddEvent() {
    setEditingEventId(null);
    setEventForm(emptyEventForm);
    setEventModalOpen(true);
  }

  function openEditEvent(ev) {
    setEditingEventId(ev.id);
    setEventForm({
      date: ev.date || '',
      end_date: ev.end_date || '',
      kind: ev.kind || 'game',
      title: ev.title || '',
      location: ev.location || '',
      time_note: ev.time_note || '',
      note: ev.note || '',
    });
    setEventModalOpen(true);
  }

  async function saveEvent(e) {
    e.preventDefault();
    if (!eventForm.date || !eventForm.title.trim()) {
      alert('A date and what it is. The rest is optional.');
      return;
    }
    // Empty strings are not dates. Postgres rejects '' for a date column, so
    // the optional end date has to go in as null.
    const row = {
      ...eventForm,
      title: eventForm.title.trim(),
      end_date: eventForm.end_date || null,
      location: eventForm.location.trim() || null,
      time_note: eventForm.time_note.trim() || null,
      note: eventForm.note.trim() || null,
    };
    if (editingEventId) {
      const { data, error } = await supabase.from('athlete_events').update(row).eq('id', editingEventId).select().single();
      if (error) return alert("Couldn't save: " + error.message);
      setEvents((xs) => xs.map((x) => (x.id === data.id ? data : x)).sort(byEventDate));
    } else {
      const { data, error } = await supabase.from('athlete_events').insert({ ...row, user_id: user.id }).select().single();
      if (error) return alert("Couldn't save: " + error.message);
      setEvents((xs) => [...xs, data].sort(byEventDate));
    }
    setEventModalOpen(false);
    setEditingEventId(null);
    setEventForm(emptyEventForm);
  }

  async function deleteEvent(ev) {
    if (!confirm(`Remove "${ev.title}" from your schedule?`)) return;
    const { error } = await supabase.from('athlete_events').delete().eq('id', ev.id);
    if (error) return alert("Couldn't remove it: " + error.message);
    setEvents((xs) => xs.filter((x) => x.id !== ev.id));
  }

  async function saveFilm(e) {
    e.preventDefault();
    if (!filmForm.title.trim()) {
      alert('Give the film a title.');
      return;
    }
    // Links are unlimited on every tier — the bandwidth belongs to YouTube or
    // Hudl. Only uploads are capped on free, since those cost real egress.
    // Mirrored by the insert policy in supabase/22-free-unlimited-film-links.sql.
    if (!editingFilmId && isFreeTier && isUploadedVideoUrl(filmForm.url)) {
      const uploads = film.filter((f) => isUploadedVideoUrl(f.url)).length;
      if (uploads >= FREE_FILM_UPLOAD_LIMIT) {
        setUpgradeReason('film');
        return;
      }
    }
    // One pinned reel per athlete (a unique index enforces it): unpin the
    // others before pinning this one.
    const row = filmRow(filmForm);
    if (row.is_pinned && film.some((f) => f.is_pinned && f.id !== editingFilmId)) {
      const { error: unpinError } = await supabase.from('film').update({ is_pinned: false }).eq('user_id', user.id).eq('is_pinned', true);
      if (unpinError) {
        alert("Couldn't pin it: " + unpinError.message);
        return;
      }
      setFilm((fs) => fs.map((f) => ({ ...f, is_pinned: false })));
    }
    if (editingFilmId) {
      const { data: updated, error } = await supabase
        .from('film')
        .update(row)
        .eq('id', editingFilmId)
        .select()
        .single();
      if (error) {
        alert("Couldn't save: " + error.message);
        return;
      }
      setFilm((fs) => fs.map((f) => (f.id === updated.id ? updated : f)));
    } else {
      const { data: inserted, error } = await supabase
        .from('film')
        .insert({ ...row, user_id: user.id })
        .select()
        .single();
      if (error) {
        alert(saveErrorMessage(error, 'uploaded video'));
        return;
      }
      setFilm((fs) => [inserted, ...fs]);
    }
    setFilmModalOpen(false);
  }

  async function createShareLink(f) {
    // Opt-in on purpose: until this runs, share_id is null and the clip has
    // no public URL at all. Retries once on the (astronomically unlikely)
    // unique-constraint collision rather than surfacing a confusing error.
    for (let attempt = 0; attempt < 2; attempt++) {
      const shareId = generateShareId();
      const { data, error } = await supabase
        .from('film')
        .update({ share_id: shareId })
        .eq('id', f.id)
        .select()
        .single();
      if (!error) {
        setFilm((fs) => fs.map((x) => (x.id === data.id ? data : x)));
        return;
      }
      if (error.code !== '23505') {
        alert("Couldn't create share link: " + error.message);
        return;
      }
    }
    alert("Couldn't create a share link. Please try again.");
  }

  async function removeShareLink(f) {
    if (!confirm('Turn off this share link? Anyone you already sent it to will stop being able to open it.')) return;
    const { data, error } = await supabase.from('film').update({ share_id: null }).eq('id', f.id).select().single();
    if (error) {
      alert("Couldn't remove share link: " + error.message);
      return;
    }
    setFilm((fs) => fs.map((x) => (x.id === data.id ? data : x)));
  }

  function copyProfileLink() {
    // Full URL with protocol on purpose — "recruitgrid.app/name" pasted
    // into Gmail or Outlook stays plain text, which is the whole point of
    // handing a coach a link.
    const url = `${window.location.origin}/${slugify(publishSlug)}`;
    navigator.clipboard
      .writeText(url)
      .then(() => {
        setProfileLinkCopied(true);
        setTimeout(() => setProfileLinkCopied(false), 2000);
      })
      .catch(() => alert('Copy failed. Select the link and copy it manually.'));
  }

  function copyShareLink(shareId) {
    navigator.clipboard
      .writeText(`${window.location.origin}/f/${shareId}`)
      .then(() => alert('Share link copied.'))
      .catch(() => alert('Copy failed. Select the link and copy it manually.'));
  }

  async function deleteFilm(id) {
    if (!confirm('Remove this film link?')) return;
    const { error } = await supabase.from('film').delete().eq('id', id);
    if (error) {
      alert("Couldn't delete: " + error.message);
      return;
    }
    setFilm((fs) => fs.filter((f) => f.id !== id));
  }

  async function uploadFilmFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    // The film bucket's own limit is 5GB, but Supabase also enforces a
    // project-wide cap (Dashboard → Storage → Settings → global file size
    // limit) and the smaller of the two always wins — on the free plan
    // that's 50MB. Checking here turns a slow, doomed upload ending in a
    // cryptic TUS 413 into an instant, actionable message. Raise
    // NEXT_PUBLIC_MAX_FILM_UPLOAD_MB once the plan and that setting allow it.
    const MAX_MB = Number(process.env.NEXT_PUBLIC_MAX_FILM_UPLOAD_MB) || 50;
    const MAX_BYTES = MAX_MB * 1024 * 1024;
    if (file.size > MAX_BYTES) {
      const fileMB = Math.round(file.size / (1024 * 1024));
      setFilmUploadStatus(
        `That file is ${fileMB}MB, direct uploads are capped at ${MAX_MB}MB. For a full game, upload it to YouTube or Hudl and paste the link in the field above instead. No size limit, and it plays inline on your profile.`
      );
      e.target.value = '';
      return;
    }
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const path = `${user.id}/${Date.now()}-${sanitizeFileName(file.name)}`;
    try {
      await uploadResumable({
        bucket: 'film',
        path,
        file,
        accessToken: session.access_token,
        onProgress: (fraction) => setFilmUploadStatus(`Uploading… ${Math.round(fraction * 100)}%`),
      });
    } catch (err) {
      setFilmUploadStatus('Upload failed: ' + err.message + '. Reselect the same file to resume from where it left off.');
      return;
    }
    const {
      data: { publicUrl },
    } = supabase.storage.from('film').getPublicUrl(path);
    setFilmForm((f) => ({ ...f, url: publicUrl, title: f.title || file.name.replace(/\.[^.]+$/, '') }));
    setFilmUploadStatus('Uploaded. Click "Save Film" below to add it to your locker.');
  }

  function filmThumb(f) {
    const embed = getEmbedUrl(f.url);
    if (embed) {
      return (
        <div className="film-embed">
          <iframe src={embed} loading="lazy" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        </div>
      );
    }
    if (isUploadedVideoUrl(f.url)) {
      return (
        <div className="film-embed">
          <video controls preload="metadata" src={f.url} />
        </div>
      );
    }
    return <div className="film-thumb">▶</div>;
  }

  // ---------- TEMPLATES ----------
  function openAddTemplate() {
    setEditingTemplateId(null);
    setTemplateForm(emptyTemplateForm);
    setTemplateModalOpen(true);
  }

  function openEditTemplate(t) {
    setEditingTemplateId(t.id);
    setTemplateForm({ name: t.name || '', subject: t.subject || '', body: t.body || '' });
    setTemplateModalOpen(true);
  }

  async function saveTemplate(e) {
    e.preventDefault();
    if (!templateForm.name.trim()) {
      alert('Template name is required.');
      return;
    }
    if (editingTemplateId) {
      const { data: updated, error } = await supabase
        .from('templates')
        .update(templateForm)
        .eq('id', editingTemplateId)
        .select()
        .single();
      if (error) {
        alert(error.code === '23505' ? 'You already have a template with that name. Try a different one.' : "Couldn't save: " + error.message);
        return;
      }
      setTemplates((ts) => ts.map((t) => (t.id === updated.id ? updated : t)));
    } else {
      const { data: inserted, error } = await supabase
        .from('templates')
        .insert({ ...templateForm, user_id: user.id })
        .select()
        .single();
      if (error) {
        alert(error.code === '23505' ? 'You already have a template with that name. Try a different one.' : "Couldn't save: " + error.message);
        return;
      }
      setTemplates((ts) => [...ts, inserted]);
    }
    setTemplateModalOpen(false);
  }

  async function deleteTemplate(id) {
    if (!confirm('Delete this template?')) return;
    const { error } = await supabase.from('templates').delete().eq('id', id);
    if (error) {
      alert("Couldn't delete: " + error.message);
      return;
    }
    setTemplates((ts) => ts.filter((t) => t.id !== id));
  }

  function insertTag(tag) {
    setTemplateForm((f) => ({ ...f, body: f.body + `{{${tag}}}` }));
  }

  // ---------- CAMPS ----------
  // One tap on the Camps tab rather than a field on a form. It is asked where
  // the answer is immediately useful, and it writes through to profiles.sport
  // so the weekly newsletter filters by it too.
  async function pickSport(slug) {
    const label = SPORT_LABELS[slug] || slug;
    setCatalogSport(slug);
    setQSport(label);
    setInfoForm((f) => ({ ...f, sport: label }));
    setProfile((prev) => (prev ? { ...prev, sport: label } : prev));
    const { error } = await supabase.from('profiles').update({ sport: label }).eq('id', user.id);
    // Deliberately quiet. The filter has already moved and that is what they
    // asked for; an alert about a failed background write would be noise about
    // something they never knew was happening.
    if (error) console.error('could not save sport preference:', error.message);
  }

  function openAddCamp() {
    setEditingCampId(null);
    setCampForm(emptyCampForm);
    setCampModalOpen(true);
  }

  function openEditCamp(c) {
    setEditingCampId(c.id);
    setCampForm({
      name: c.name || '',
      type: c.type || CAMP_TYPE_OPTIONS[0],
      status: c.status || 'considering',
      location: c.location || '',
      dates: c.dates || '',
      url: c.url || '',
      notes: c.notes || '',
      recap: c.recap || '',
      coachIds: c.coach_ids || [],
    });
    setCampModalOpen(true);
  }

  // Saving the recap also advances the camp to 'attended'. Someone writing
  // about how it went was plainly there, and making them set a dropdown as well
  // is a second step for information we already have.
  async function saveRecap() {
    if (!recapCamp) return;
    const patch = { recap: recapText, recap_at: new Date().toISOString(), status: 'attended' };
    setCamps((cs) => cs.map((c) => (c.id === recapCamp.id ? { ...c, ...patch } : c)));
    const { error } = await supabase.from('user_camps').update(patch).eq('id', recapCamp.id);
    if (error) {
      alert("Couldn't save that: " + error.message);
      return;
    }
    setRecapCamp(null);
    setRecapText('');
  }

  async function saveCamp(e) {
    e.preventDefault();
    if (!campForm.name.trim()) {
      alert('Camp name is required.');
      return;
    }
    const { coachIds, ...rest } = campForm;
    const payload = { ...rest, coach_ids: coachIds };
    if (editingCampId) {
      const { data: updated, error } = await supabase
        .from('user_camps')
        .update(payload)
        .eq('id', editingCampId)
        .select()
        .single();
      if (error) {
        alert("Couldn't save: " + error.message);
        return;
      }
      setCamps((cs) => cs.map((c) => (c.id === updated.id ? updated : c)));
    } else {
      const { data: inserted, error } = await supabase
        .from('user_camps')
        .insert({ ...payload, user_id: user.id })
        .select()
        .single();
      if (error) {
        alert("Couldn't save: " + error.message);
        return;
      }
      setCamps((cs) => [inserted, ...cs]);
    }
    setCampModalOpen(false);
  }

  // Copies a catalog entry into this athlete's tracked list. camp_id keeps
  // the link back to the shared row (that column has been in the schema
  // since day one, described as "points at camps.id when it came from the
  // shared list" — it just never had anything writing to it).
  async function trackSharedCamp(c) {
    const programs = namedPrograms(c);
    // A free account's copy leaves out what the paid plans cover (price,
    // eligibility, sign-up link), or tracking would be a way around them.
    const paidDetail = !isFreeTier;
    const detail = [c.division, paidDetail && c.cost != null ? `Cost: $${c.cost}` : null, paidDetail && c.eligibility ? `Eligibility: ${c.eligibility}` : null, programs.length ? `Programs attending: ${programs.join(', ')}` : null, c.region]
      .filter(Boolean)
      .join(' · ');
    const { data: inserted, error } = await supabase
      .from('user_camps')
      .insert({
        user_id: user.id,
        camp_id: c.id,
        // Stored as a real date, not just the display string in `dates`, so the
        // post-camp prompt can tell when this one has been and gone.
        camp_date: c.date || null,
        name: [c.school, c.camp_name].filter(Boolean).join(' · '),
        type: c.type || CAMP_TYPE_OPTIONS[0],
        status: 'considering',
        location: [c.city, c.state].filter(Boolean).join(', '),
        dates: c.date ? new Date(c.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '',
        url: paidDetail ? c.source_url || '' : '',
        notes: detail,
      })
      .select()
      .single();
    if (error) {
      alert("Couldn't add that camp: " + error.message);
      return;
    }
    setCamps((cs) => [...cs, inserted]);
  }

  async function deleteCamp(id) {
    if (!confirm('Remove this camp from your list?')) return;
    const { error } = await supabase.from('user_camps').delete().eq('id', id);
    if (error) {
      alert("Couldn't delete: " + error.message);
      return;
    }
    setCamps((cs) => cs.filter((c) => c.id !== id));
  }

  // "Where to watch" on the public profile (supabase/91). Only offered for
  // camps with a real upcoming date.
  async function toggleCampOnProfile(id, on) {
    const previous = camps;
    setCamps((cs) => cs.map((c) => (c.id === id ? { ...c, show_on_profile: on } : c)));
    const { error } = await supabase.from('user_camps').update({ show_on_profile: on }).eq('id', id);
    if (error) {
      setCamps(previous);
      alert("Couldn't update it: " + error.message);
    }
  }

  async function updateCampStatus(id, status) {
    const previous = camps;
    setCamps((cs) => cs.map((c) => (c.id === id ? { ...c, status } : c)));
    const { error } = await supabase.from('user_camps').update({ status }).eq('id', id);
    if (error) {
      setCamps(previous);
      alert("Couldn't update status: " + error.message);
    }
  }

  // ---------- MY INFO ----------
  // Choosing a file opens the cropper; nothing is uploaded until it's saved.
  function uploadAvatar(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAvatarStatus('That file isn’t an image. Choose a JPG or PNG.');
      return;
    }
    // Generous: the cropper shrinks it to 600×600 before upload.
    const MAX_BYTES = 20 * 1024 * 1024;
    if (file.size > MAX_BYTES) {
      setAvatarStatus('That image is over 20MB. Try a smaller one.');
      return;
    }
    setAvatarStatus('');
    setCropSrc(URL.createObjectURL(file));
  }

  function closeCropper() {
    if (cropSrc.startsWith('blob:')) URL.revokeObjectURL(cropSrc);
    setCropSrc('');
  }

  async function saveCroppedAvatar(blob) {
    const path = `${user.id}/${Date.now()}-photo.jpg`;
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(path, blob, { contentType: 'image/jpeg' });
    if (uploadError) throw new Error('Upload failed: ' + uploadError.message);
    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path);
    const { error: saveError } = await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', user.id);
    if (saveError) throw new Error("Uploaded, but couldn't save to your profile: " + saveError.message);
    setAvatarUrl(publicUrl);
    setProfile((prev) => (prev ? { ...prev, avatar_url: publicUrl } : prev));
    setAvatarStatus('Photo saved.');
    closeCropper();
  }

  async function setEmailPref(column, value) {
    const setter =
      column === 'email_newsletter' ? setEmailNewsletter : column === 'email_open_alerts' ? setEmailOpenAlerts : setEmailReminders;
    const previous =
      column === 'email_newsletter' ? emailNewsletter : column === 'email_open_alerts' ? emailOpenAlerts : emailReminders;
    setter(value);
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: user.id, [column]: value }, { onConflict: 'id' });
    if (error) {
      setter(previous);
      alert("Couldn't save: " + error.message);
    }
  }

  // The parent columns are server-only (supabase/55-parent-weekly.sql), so
  // every change goes through /api/parent-updates, and the profile in state is
  // updated from what the server accepted.
  async function parentUpdates(action, emailOverride) {
    setParentBusy(action);
    setParentMsg({ text: '', error: false });
    try {
      const email = (emailOverride ?? parentEmailInput).trim();
      const res = await fetch(action === 'preview' ? '/api/parent-updates/preview' : '/api/parent-updates', {
        method: action === 'remove' ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: action === 'invite' ? JSON.stringify({ email }) : undefined,
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setParentMsg({ text: body.error || "That didn't work. Try again.", error: true });
        return;
      }
      if (action === 'invite') {
        const confirmed = body.status === 'confirmed';
        setProfile((prev) => prev && {
          ...prev,
          parent_email: email.toLowerCase(),
          parent_confirmed_email: confirmed ? email.toLowerCase() : null,
          parent_invited_at: confirmed ? prev.parent_invited_at : new Date().toISOString(),
        });
        setParentEmailInput('');
        setParentMsg({ text: confirmed ? 'That address is already confirmed.' : `Confirmation email sent to ${email}.`, error: false });
      } else if (action === 'remove') {
        setProfile((prev) => prev && { ...prev, parent_email: null, parent_confirmed_email: null, parent_invited_at: null });
        setParentMsg({ text: 'Weekly parent updates are off.', error: false });
      } else {
        setParentMsg({ text: `This week's update is on its way to ${profile?.parent_email}.`, error: false });
      }
    } catch {
      setParentMsg({ text: "Couldn't reach RecruitGrid. Check the connection and try again.", error: true });
    } finally {
      setParentBusy('');
    }
  }

  async function announce(mode) {
    if (mode === 'send' && !window.confirm(`Send the what's-new email to ${announceState.count} account${announceState.count === 1 ? '' : 's'}? This can't be undone.`)) return;
    setAnnounceState((st) => ({ ...st, busy: mode, text: '', error: false }));
    try {
      const res = await fetch('/api/announce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || body.error) {
        setAnnounceState((st) => ({ ...st, busy: '', text: body.error || (body.failures || []).join(' ') || "That didn't work.", error: true }));
        return;
      }
      if (mode === 'count') setAnnounceState({ busy: '', text: '', count: body.count, error: false });
      else if (mode === 'preview') setAnnounceState((st) => ({ ...st, busy: '', text: `Preview sent to ${body.to}.`, error: false }));
      else setAnnounceState({ busy: '', text: `Sent to ${body.sent} account${body.sent === 1 ? '' : 's'}.${body.failures?.length ? ' Some failed: ' + body.failures.join(' ') : ''}`, count: 0, error: !!body.failures?.length });
    } catch {
      setAnnounceState((st) => ({ ...st, busy: '', text: "Couldn't reach RecruitGrid.", error: true }));
    }
  }

  // What the setup saved, mirrored into the page's own state so My Info,
  // readiness and publish all agree without a reload.
  function applySetupProfile(row) {
    setProfile((prev) => ({ ...(prev || {}), ...row }));
    if (row.role) setRole(row.role);
    const nextInfo = {
      ...infoForm,
      name: row.name ?? infoForm.name,
      gradYear: row.grad_year ?? infoForm.gradYear,
      sport: row.sport ?? infoForm.sport,
      position: row.position ?? infoForm.position,
      height: row.height ?? infoForm.height,
      school: row.school ?? infoForm.school,
      schoolCity: row.school_city ?? infoForm.schoolCity,
      schoolState: row.school_state ?? infoForm.schoolState,
      gpa: row.gpa ?? infoForm.gpa,
    };
    setInfoForm(nextInfo);
    setInfoSnapshot(JSON.stringify(nextInfo));
    if (row.public_slug) setPublishSlug(row.public_slug);
    if (row.public_published) setPublished(true);
  }

  // A school picked with a "Track" button on a questionnaire page (Dec 10
  // 2026) wins over the landing page: it was asked for by name. Read once into
  // a ref, because the effect below runs again when the account loads, and
  // taken off the address bar so a refresh doesn't offer it again.
  const trackedRef = useRef(undefined);

  // Teammate invites (Dec 2026, lib/referrals.js). `invite` is my own link and
  // any teammates who joined from it that I haven't seen; the ref keeps a new
  // account's own referral, which pays out once they add a school.
  const [invite, setInvite] = useState(null);
  const [inviteHidden, setInviteHidden] = useState(false);
  const [inviteWeekOk, setInviteWeekOk] = useState(false);
  const [inviteCopied, setInviteCopied] = useState(false);
  const [inviteeReward, setInviteeReward] = useState(null);
  const inviteRef = useRef({ started: false, pending: false, checking: false });

  async function reloadSubscription() {
    if (!user) return;
    const { data } = await supabase.from('subscriptions').select('*').eq('user_id', user.id).maybeSingle();
    if (data) setSubscription(data);
  }

  function inviteResult(out) {
    if (!out?.referral) return;
    inviteRef.current.pending = !out.rewarded;
    if (out.rewarded && !out.already) {
      setInviteeReward({ until: out.inviteeUntil || null });
      reloadSubscription();
    }
  }

  useEffect(() => {
    if (!user || inviteRef.current.started) return;
    inviteRef.current.started = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    try { setInviteHidden(localStorage.getItem('rg-invite-hidden') === '1'); } catch { /* no storage */ }
    fetch('/api/referral').then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) setInvite(d); }).catch(() => {});

    const age = Date.now() - new Date(user.created_at || 0).getTime();
    if (!(age >= 0 && age < 60 * 864e5)) return;
    let ref = null;
    try {
      const params = new URLSearchParams(window.location.search);
      ref = params.get('ref');
      if (params.has('ref')) {
        params.delete('ref');
        const q = params.toString();
        window.history.replaceState(null, '', `${window.location.pathname}${q ? `?${q}` : ''}${window.location.hash}`);
      }
      if (!ref) {
        const saved = JSON.parse(localStorage.getItem('rg-ref') || 'null');
        if (saved?.code && Date.now() - saved.at < 7 * 864e5) ref = saved.code;
      }
    } catch { /* no URL or storage */ }
    const body = ref && age < 3 * 864e5 ? { action: 'claim', code: ref } : { action: 'check' };
    fetch('/api/referral', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then((r) => (r.ok ? r.json() : null))
      .then((out) => {
        if (body.action === 'claim') { try { localStorage.removeItem('rg-ref'); } catch { /* no storage */ } }
        inviteResult(out);
      })
      .catch(() => {});
  }, [user]);

  // A new athlete who came from an invite earns the two weeks with their
  // first school: check again when the list stops being empty.
  useEffect(() => {
    if (!user || !inviteRef.current.pending || inviteRef.current.checking || coaches.length === 0) return;
    inviteRef.current.checking = true;
    fetch('/api/referral', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'check' }) })
      .then((r) => (r.ok ? r.json() : null))
      .then(inviteResult)
      .catch(() => {})
      .finally(() => { inviteRef.current.checking = false; });
  }, [user, coaches.length]);

  // The invite strip asks on a day a coach opened the profile, and at most
  // once a week: the first day it shows starts the week.
  const coachOpenedToday = coaches.some((c) => c.link_last_opened_at && loadedAt - new Date(c.link_last_opened_at).getTime() < 864e5);
  // Any coach emailed (logged or sent). Gates the notifications ask in Today.
  const hasEmailedCoach = coaches.some((c) => lastContactAt(c));
  useEffect(() => {
    if (!coachOpenedToday) return;
    try {
      const last = Number(localStorage.getItem('rg-invite-shown') || 0);
      const sameDay = last && new Date(last).toDateString() === new Date().toDateString();
      if (!last || Date.now() - last >= 7 * 864e5) {
        localStorage.setItem('rg-invite-shown', String(Date.now()));
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setInviteWeekOk(true);
      } else {
        setInviteWeekOk(Boolean(sameDay));
      }
    } catch { setInviteWeekOk(true); }
  }, [coachOpenedToday]);

  function hideInvite() {
    try { localStorage.setItem('rg-invite-hidden', '1'); } catch { /* no storage */ }
    setInviteHidden(true);
  }

  const inviteMessage = invite?.link
    ? `We've been using RecruitGrid to email college coaches and see when they open the profile. Sign up with this link and we both get 2 weeks of the full plan: ${invite.link}`
    : '';

  async function shareInvite() {
    if (!invite?.link) return;
    try {
      if (navigator.share) { await navigator.share({ text: inviteMessage }); return; }
    } catch { return; /* closed the share sheet */ }
    window.location.href = `sms:?&body=${encodeURIComponent(inviteMessage)}`;
  }

  async function copyInvite() {
    if (!invite?.link) return;
    try {
      await navigator.clipboard.writeText(invite.link);
      setInviteCopied(true);
      setTimeout(() => setInviteCopied(false), 2500);
    } catch { /* no clipboard */ }
  }

  function seenJoined(id) {
    setInvite((x) => (x ? { ...x, joined: (x.joined || []).filter((j) => j.id !== id) } : x));
    fetch('/api/referral', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'seen', id }) }).catch(() => {});
  }

  useEffect(() => {
    if (!user) return undefined;
    if (trackedRef.current === undefined) {
      trackedRef.current = null;
      try {
        const params = new URLSearchParams(window.location.search);
        trackedRef.current = trackSlugFrom(params.get('track'));
        if (params.has('track')) {
          params.delete('track');
          const q = params.toString();
          window.history.replaceState(null, '', `${window.location.pathname}${q ? `?${q}` : ''}${window.location.hash}`);
        }
      } catch { /* no URL access */ }
    }
    const tracked = trackedRef.current;
    const at = tracked ? { kind: 'questionnaires', slug: tracked } : landingSchoolOf(user);
    if (!at) return undefined;
    let live = true;
    fetch(`/api/landing-school?kind=${at.kind}&slug=${at.slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!live || !d?.school) return;
        let hidden = false;
        // A fresh Track tap always shows, even for a school hidden before.
        if (!tracked) {
          try { hidden = localStorage.getItem('rg-landing-hidden') === at.slug; } catch { /* no storage */ }
        }
        setLandingHidden(hidden);
        // "Yes, save it" on a questionnaire page's return note (Dec 14 2026):
        // this browser said the form was sent, so it goes on the list as sent.
        setLandingSchool({ ...d.school, slug: at.slug, tracked: Boolean(tracked), sent: Boolean(tracked) && questionnaireSent(at.slug) });
      })
      .catch(() => {})
      .finally(() => { if (live) setLandingChecked(true); });
    return () => { live = false; };
  }, [user]);

  // Google sign-in can't carry the first-touch source the way the email
  // sign-up does (OAuth takes no user metadata), so a new account without one
  // gets it from this browser, once. Only within a day of the account being
  // made, so an old account never picks up today's visit as its source.
  useEffect(() => {
    if (!user || user.user_metadata?.rg_touch) return;
    const age = Date.now() - new Date(user.created_at || 0).getTime();
    if (!(age >= 0 && age < 864e5)) return;
    const touch = touchForSignup();
    let intent = null;
    try { intent = localStorage.getItem('rg-intent') === 'parent' ? 'parent' : null; } catch { /* no storage */ }
    if (!touch && !intent) return;
    supabase.auth
      .updateUser({ data: { ...(touch ? { rg_touch: touch } : {}), ...(intent && !user.user_metadata?.rg_intent ? { rg_intent: intent } : {}) } })
      .catch(() => {});
  }, [user]);

  // A family who tapped Track already has a list, often a long one, and the
  // strip sits above it, two screens down on a phone. Bring it into view once.
  useEffect(() => {
    if (!landingSchool?.tracked) return undefined;
    const t = setTimeout(() => {
      document.querySelector('.landing-strip')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 400);
    return () => clearTimeout(t);
  }, [landingSchool]);

  function hideLanding() {
    try { localStorage.setItem('rg-landing-hidden', landingSchool?.slug || ''); } catch { /* no storage */ }
    setLandingHidden(true);
  }

  // The questionnaire columns for a school saved from the return note.
  function sentQuestionnaire(school) {
    const link = landingLinkFor(school, infoForm.sport, athleteGender);
    return { questionnaire_submitted_at: new Date().toISOString(), ...(link?.external ? { questionnaire_url: link.href } : {}) };
  }

  // `extra` is the Today card's: the questionnaire columns when they have
  // just said they sent it.
  async function addLandingSchool(extra = {}) {
    if (!landingSchool || landingBusy) return;
    setLandingBusy(true);
    const { data, error } = await supabase
      .from('coaches')
      .insert({
        user_id: user.id,
        name: 'Coaching Staff',
        email: null,
        school: landingSchool.name,
        level: landingSchool.level || null,
        tier: 'target',
        sport: infoForm.sport || null,
        status: 'not_contacted',
        ...(landingSchool.sent ? sentQuestionnaire(landingSchool) : {}),
        ...extra,
      })
      .select()
      .single();
    setLandingBusy(false);
    if (error) {
      alert(saveErrorMessage(error, 'coach'));
      return;
    }
    setCoaches((cs) => [data, ...cs]);
  }

  // "Get the email and start writing": the address goes on the roster row,
  // then the first email opens on it, with Help me write it in the line box.
  async function writeFirstCoach(item) {
    setFcBusy(true);
    setFcError('');
    try {
      const res = await fetch('/api/first-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coachId: item.coachId, gender: fcGender }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.coach) {
        setFcError(json.error || 'That did not work. Try again.');
        return;
      }
      const saved = json.coach;
      setCoaches((cs) => cs.map((c) => (c.id === saved.id ? saved : c)));
      setFcOpen(null);
      if (!writeToCoach(saved.id, 't_intro', saved)) openEditCoach(saved);
    } catch {
      setFcError('Couldn’t reach RecruitGrid. Check your connection and try again.');
    } finally {
      setFcBusy(false);
    }
  }

  function updateFirstQ(patch) {
    const next = { ...firstQ, ...patch };
    setFirstQ(next);
    saveFirstQ(user.id, next);
  }

  // "Yes, mark it sent" on the Today card. The school they came for may not
  // be on the list yet; saying they sent its form puts it there.
  async function markFirstQuestionnaireSent(view, url) {
    const patch = { questionnaire_submitted_at: new Date().toISOString(), ...(url ? { questionnaire_url: url } : {}) };
    if (!view.coach) {
      await addLandingSchool(patch);
      return;
    }
    const previous = coaches;
    setCoaches((cs) => cs.map((c) => (c.id === view.coach.id ? { ...c, ...patch } : c)));
    const { error } = await supabase.from('coaches').update(patch).eq('id', view.coach.id);
    if (error) {
      setCoaches(previous);
      alert("Couldn't update the questionnaire: " + error.message);
    }
  }

  // The questionnaire finder, on the division they were browsing if we know it.
  function pickQuestionnaire(list) {
    setQSearch('');
    if (list) setQLevel(list.level);
    setActiveTab('questionnaires');
    window.scrollTo({ top: 0 });
  }

  function closeSetup() {
    setSetupOpen(false);
    // The quiz answers have done their job once setup is closed; leaving them
    // would refill a later edit with stale numbers.
    try { localStorage.removeItem('rg-quiz'); } catch { /* nothing to clear */ }
    // Same for "I'm a parent" from the questionnaire pages (app/signin).
    try { localStorage.removeItem('rg-intent'); } catch { /* nothing to clear */ }
    try { localStorage.setItem(`rg-setup-seen-${user.id}`, '1'); } catch { /* no storage */ }
  }

  async function chooseRole(newRole) {
    const previous = role;
    setRole(newRole);
    const { error } = await supabase.from('profiles').upsert({ id: user.id, role: newRole }, { onConflict: 'id' });
    if (error) {
      setRole(previous);
      alert("Couldn't save: " + error.message);
    }
  }

  // Asks Supabase to move this account to a new address. Nothing changes yet:
  // a confirmation link goes to the new inbox, and the switch happens when it
  // is clicked. /auth/callback then re-syncs profiles.login_email, which is
  // what keeps the Stripe webhook matching this account's payments.
  async function changeLoginEmail(e) {
    e.preventDefault();
    const next = newLoginEmail.trim().toLowerCase();
    if (!next || !next.includes('@')) {
      setLoginEmailState('error');
      setLoginEmailMsg('That does not look like an email address.');
      return;
    }
    if (next === (user?.email || '').toLowerCase()) {
      setLoginEmailState('error');
      setLoginEmailMsg('That is already your sign-in address.');
      return;
    }
    setLoginEmailState('working');
    setLoginEmailMsg('');
    const { error } = await supabase.auth.updateUser(
      { email: next },
      // Without emailRedirectTo, redirect_to falls back to the project's Site
      // URL — which serves the static marketing page and does nothing with auth
      // tokens. The change would complete inside Supabase while /auth/callback
      // never ran, so profiles.login_email stayed stale and the Stripe webhook
      // stopped matching that account until their next sign-in happened to
      // re-sync it. Same shape as app/signin/page.jsx, which is why sign-in
      // works and this did not.
      { emailRedirectTo: `${window.location.origin}/auth/callback?next=%2Fapp` }
    );
    if (error) {
      setLoginEmailState('error');
      // The common one is an address already registered to another account,
      // which Supabase words obliquely. Say it plainly rather than passing the
      // raw message through.
      setLoginEmailMsg(
        /already|registered|exists/i.test(error.message)
          ? 'That address already has a RecruitGrid account. Sign in with it instead, or use a different address.'
          : error.message
      );
      return;
    }
    setLoginEmailState('sent');
  }

  async function saveInfo(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (beforeHighSchool(infoForm.gradYear)) {
      alert(youngerError());
      return;
    }
    const { error } = await supabase.from('profiles').upsert(
      {
        id: user.id,
        email: infoForm.email || user.email,
        phone: (infoForm.phone || '').trim() || null,
        show_phone: !!infoForm.showPhone,
        name: infoForm.name,
        sport: infoForm.sport,
        grad_year: infoForm.gradYear,
        school: infoForm.school,
        school_city: infoForm.schoolCity,
        school_state: infoForm.schoolState,
        position: infoForm.position,
        height: infoForm.height,
        gpa: infoForm.gpa,
        ncaa_id: infoForm.ncaaId,
        show_ncaa_publicly: infoForm.showNcaaPublicly,
        bio: infoForm.bio,
        instagram: infoForm.instagram,
        twitter: infoForm.twitter,
        facebook: infoForm.facebook,
        weight: infoForm.weight,
        jersey_number: infoForm.jerseyNumber,
        club_team: infoForm.clubTeam,
        show_club_team: !!infoForm.showClubTeam,
        schedule_detail: infoForm.scheduleDetail === 'full' ? 'full' : 'cities',
        club_coach: infoForm.clubCoach,
        hs_coach: infoForm.hsCoach,
        test_scores: infoForm.testScores,
        intended_major: infoForm.intendedMajor,
        key_stats: infoForm.keyStats,
        stats: infoForm.stats || {},
        parent_contact: infoForm.parentContact,
        ...profileUpgradeFields(infoForm),
      },
      { onConflict: 'id' }
    );
    if (error) {
      alert("Couldn't save: " + error.message);
      return;
    }
    setInfoSnapshot(JSON.stringify(infoForm));
    setInfoSaved(true);
    setTimeout(() => setInfoSaved(false), 1800);
  }

  // Assemble the master questionnaire into a paste-ready block for whatever
  // form a school puts in front of you. Only non-empty fields are included,
  // so a half-filled profile still copies cleanly.
  // Every answer a prospect form asks for, in roughly the order forms ask,
  // empty ones dropped. The kit shows these as tap-to-copy chips (in My Info
  // and above the questionnaire finder); Copy all joins them as lines.
  function questionnaireFields() {
    const f = infoForm;
    return [
      ['name', 'Name', f.name],
      ['email', 'Email', f.email],
      ['phone', 'Phone', f.phone],
      ['gradYear', 'Grad year', f.gradYear],
      ['school', 'High school', f.school],
      ['cityState', 'City/State', [f.schoolCity, f.schoolState].filter(Boolean).join(', ')],
      ['gpa', 'GPA', f.gpa],
      ['testScores', 'SAT/ACT', f.testScores],
      ['ncaaId', 'NCAA ID', f.ncaaId],
      ['sport', 'Sport', f.sport],
      ['position', 'Position', f.position],
      ['height', 'Height', f.height],
      ['weight', 'Weight', f.weight],
      ['jerseyNumber', 'Jersey #', f.jerseyNumber],
      ['clubTeam', 'Club/AAU team', f.clubTeam],
      ['clubCoach', 'Club/AAU coach', f.clubCoach],
      ['hsCoach', 'High school coach', f.hsCoach],
      ['parentContact', 'Parent contact', f.parentContact],
      ['intendedMajor', 'Intended major', f.intendedMajor],
      ['keyStats', 'Key stats', f.keyStats],
      ['instagram', 'Instagram', f.instagram],
      ['twitter', 'Twitter/X', f.twitter],
      // The plain link. The Questionnaires tab copies one with that school's
      // own code, which is what lets RecruitGrid say which school opened it.
      ['profile', 'Recruiting profile', published ? `https://recruitgrid.app/${slugify(publishSlug)}` : ''],
    ]
      .map(([key, label, value]) => ({ key, label, value: (value || '').trim() }))
      .filter((x) => x.value);
  }

  function copyQuestionnaire() {
    const text = questionnaireFields().map(({ label, value }) => `${label}: ${value}`).join('\n');
    navigator.clipboard.writeText(text).then(
      () => {
        setQuestionnaireCopied(true);
        setTimeout(() => setQuestionnaireCopied(false), 1800);
      },
      () => alert("Couldn't copy. Select the fields and copy manually.")
    );
  }

  async function publishProfile() {
    setPublishError('');
    setPublishNote('');
    // Was this the first time, or an update to a profile already live? The
    // push into the first coach email belongs to the first publish only —
    // somebody who just edited their bio and pressed Update is not asking to
    // write to a coach, and having an email composer open on them is jarring.
    const firstPublish = !published;
    const slug = slugify(publishSlug);
    if (!slug) {
      setPublishError('Add a profile URL first (letters, numbers, and hyphens only).');
      return;
    }
    if (!infoForm.name) {
      alert("Add your name in the fields above first. It's what coaches will see at the top of the page.");
      return;
    }
    if (beforeHighSchool(infoForm.gradYear)) {
      setPublishError(youngerError());
      return;
    }
    const { error } = await supabase.from('profiles').upsert(
      {
        id: user.id,
        email: infoForm.email || user.email,
        phone: (infoForm.phone || '').trim() || null,
        show_phone: !!infoForm.showPhone,
        name: infoForm.name,
        sport: infoForm.sport,
        grad_year: infoForm.gradYear,
        school: infoForm.school,
        school_city: infoForm.schoolCity,
        school_state: infoForm.schoolState,
        position: infoForm.position,
        height: infoForm.height,
        gpa: infoForm.gpa,
        ncaa_id: infoForm.showNcaaPublicly ? infoForm.ncaaId : null,
        show_ncaa_publicly: infoForm.showNcaaPublicly,
        avatar_url: avatarUrl || null,
        bio: infoForm.bio,
        instagram: infoForm.instagram,
        twitter: infoForm.twitter,
        facebook: infoForm.facebook,
        ...profileUpgradeFields(infoForm),
        public_slug: slug,
        public_published: true,
      },
      { onConflict: 'id' }
    );
    if (error) {
      setPublishError(error.code === '23505' ? 'That profile URL is already taken. Try a different one.' : "Couldn't publish: " + error.message);
      return;
    }
    const { error: deleteFilmError } = await supabase.from('film').delete().eq('user_id', user.id);
    if (deleteFilmError) {
      setPublishError("Profile saved, but couldn't refresh your film locker snapshot: " + deleteFilmError.message);
      setPublished(true);
      return;
    }
    if (film.length) {
      const { error: insertFilmError } = await supabase.from('film').insert(
        // Every field the clip has, not just the first four: this used to drop
        // share links on each republish, and would have dropped the pin,
        // type, season and jersey (Dec 19 2026). created_at keeps the order.
        film.map((f) => ({
          user_id: user.id, title: f.title, url: f.url, sport: f.sport || '', description: f.description || '',
          share_id: f.share_id || null, created_at: f.created_at || undefined,
          is_pinned: !!f.is_pinned, category: f.category || null, season: f.season || null, jersey_number: f.jersey_number || null,
        }))
      );
      if (insertFilmError) {
        setPublishError("Profile saved, but couldn't refresh your film locker snapshot: " + insertFilmError.message);
        setPublished(true);
        return;
      }
      const { data: filmRows } = await supabase.from('film').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
      setFilm(filmRows || []);
    }
    setPublished(true);
    if (firstPublish) afterPublish(slug);
    else setPublishNote(`Updated. recruitgrid.app/${slug} is live.`);
  }

  async function unpublishProfile() {
    if (!confirm('Take your profile page down? The URL will stop working until you publish again.')) return;
    const { error } = await supabase.from('profiles').update({ public_published: false }).eq('id', user.id);
    if (error) {
      alert("Couldn't unpublish: " + error.message);
      return;
    }
    setPublished(false);
  }

  async function manageBilling() {
    setManagingBilling(true);
    try {
      const res = await fetch('/api/create-portal-session', { method: 'POST' });
      const body = await res.json();
      if (!res.ok) {
        alert("Couldn't open billing: " + (body.error || 'unknown error'));
        setManagingBilling(false);
        return;
      }
      window.location.href = body.url;
    } catch (err) {
      alert("Couldn't open billing: " + err.message);
      setManagingBilling(false);
    }
  }


  // Everything the athlete typed, in a format they can open in Excel or
  // Sheets. Generated in the browser from state that's already loaded — no
  // API route, no server cost, nothing new to secure.
  //
  // Not gated by plan, on purpose. This is their own work; charging to get
  // it back out would be the kind of lock-in this product argues against.
  function toCsv(rows, columns) {
    const cell = (v) => {
      const str = v === null || v === undefined ? '' : String(v);
      // Quote if the value contains a delimiter, a quote, or a newline —
      // coach notes routinely contain commas and line breaks.
      return /[",\n\r]/.test(str) ? '"' + str.replace(/"/g, '""') + '"' : str;
    };
    const header = columns.map((c) => cell(c.label)).join(',');
    const body = rows.map((r) => columns.map((c) => cell(c.get(r))).join(',')).join('\r\n');
    // BOM so Excel opens UTF-8 correctly instead of mangling accented names.
    return '\uFEFF' + header + '\r\n' + body;
  }

  function download(filename, text, type = 'text/csv;charset=utf-8') {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const exportStamp = () => localToday();

  function exportCoaches() {
    download(
      `recruitgrid-coaches-${exportStamp()}.csv`,
      toCsv(coaches, [
        { label: 'Name', get: (c) => c.name },
        { label: 'School', get: (c) => c.school },
        { label: 'Level', get: (c) => c.level },
        { label: 'Sport', get: (c) => c.sport },
        { label: 'Email', get: (c) => c.email },
        { label: 'Status', get: (c) => STATUS_LABELS[c.status] || c.status },
        { label: 'Notes', get: (c) => c.notes },
        { label: 'Added', get: (c) => (c.created_at || '').slice(0, 10) },
      ])
    );
  }

  function exportCamps() {
    download(
      `recruitgrid-camps-${exportStamp()}.csv`,
      toCsv(camps, [
        { label: 'Camp', get: (c) => c.name },
        { label: 'Type', get: (c) => c.type },
        { label: 'Status', get: (c) => c.status },
        { label: 'Location', get: (c) => c.location },
        { label: 'Dates', get: (c) => c.dates },
        { label: 'Link', get: (c) => c.url },
        { label: 'Notes', get: (c) => c.notes },
      ])
    );
  }

  function exportFilm() {
    download(
      `recruitgrid-film-${exportStamp()}.csv`,
      toCsv(film, [
        { label: 'Title', get: (f) => f.title },
        { label: 'Sport', get: (f) => f.sport },
        { label: 'Link', get: (f) => f.url },
        { label: 'Description', get: (f) => f.description },
        { label: 'Added', get: (f) => (f.created_at || '').slice(0, 10) },
      ])
    );
  }

  function exportEverything() {
    download(
      `recruitgrid-all-data-${exportStamp()}.json`,
      JSON.stringify(
        {
          exported_at: new Date().toISOString(),
          account_email: user.email,
          profile: infoForm,
          coaches,
          camps,
          film,
          email_templates: templates,
        },
        null,
        2
      ),
      'application/json'
    );
  }

  async function deleteAccount() {
    if (deleteConfirmText.trim().toLowerCase() !== user.email.toLowerCase()) {
      alert('Type your email address exactly to confirm.');
      return;
    }
    if (!confirm('This permanently deletes your account and everything in it: roster, film, photos, published profile. This cannot be undone. Continue?')) {
      return;
    }
    setDeleting(true);
    try {
      const res = await fetch('/api/delete-account', { method: 'POST' });
      const body = await res.json();
      if (!res.ok) {
        alert("Couldn't delete account: " + (body.error || 'unknown error'));
        setDeleting(false);
        return;
      }
      await supabase.auth.signOut();
      window.location.href = '/';
    } catch (e) {
      alert("Couldn't delete account: " + e.message);
      setDeleting(false);
    }
  }

  // ---------- TEAM ----------
  async function createTeam(e) {
    e.preventDefault();
    setTeamError('');
    if (!teamNameInput.trim()) {
      setTeamError('Team name is required.');
      return;
    }
    const inviteCode = Math.random().toString(36).slice(2, 8).toUpperCase();
    const { data: created, error } = await supabase
      .from('teams')
      .insert({ owner_id: user.id, name: teamNameInput.trim(), invite_code: inviteCode })
      .select()
      .single();
    if (error) {
      setTeamError(error.code === '42501' ? 'Creating a team needs an active Team / Club plan.' : "Couldn't create the team: " + error.message);
      return;
    }
    setTeam(created);
    setTeamMembers([]);
    setTeamNameInput('');
  }

  async function joinTeamByCode(e) {
    e.preventDefault();
    if (!joinCodeInput.trim()) return;
    await joinTeamWithCode(joinCodeInput);
  }

  async function joinTeamWithCode(code) {
    setTeamError('');
    setTeamStatus('');
    setActiveTab('team');
    const { data, error } = await supabase.rpc('join_team', { invite_code_input: String(code).trim().toUpperCase() });
    if (error) {
      setTeamError(error.message);
      return;
    }
    const row = data?.[0];
    if (row) setJoinedTeam({ id: row.team_id, name: row.team_name });
    setJoinCodeInput('');
    setTeamStatus(`Joined ${row?.team_name || 'the team'}.`);

    try {
      const res = await fetch('/api/grant-team-access', { method: 'POST' });
      const body = await res.json();
      if (res.ok && body.current_period_end) {
        setSubscription({ status: 'active', plan: 'Team Member', current_period_end: body.current_period_end });
        const until = new Date(body.current_period_end).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
        setTeamStatus(`Joined ${row?.team_name || 'the team'}. Full access is on until ${until}.`);
      }
    } catch {
      // Team join itself already succeeded; the access grant can be
      // retried later without re-joining, so a failure here isn't fatal.
    }
  }

  async function leaveTeam() {
    if (!confirm('Leave this team? Your team access ends today. Everything in your account stays yours.')) return;
    const res = await fetch('/api/team/leave', { method: 'POST' }).catch(() => null);
    if (!res?.ok) {
      alert("Couldn't leave the team. Try again.");
      return;
    }
    setJoinedTeam(null);
    setTeamUpdate(null);
    setTeamShare(false);
    setTeamShowcase(false);
    if (subscription?.plan === 'Team Member') setSubscription({ ...subscription, status: 'canceled', current_period_end: new Date().toISOString() });
  }

  // The invite link's code, once the account has loaded (see load()).
  useEffect(() => {
    if (!pendingTeamCode) return;
    const code = pendingTeamCode;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPendingTeamCode('');
    joinTeamWithCode(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingTeamCode]);

  // The two switches an athlete on a team controls (supabase/94).
  async function setTeamSwitch(column, on) {
    const prev = column === 'team_share_progress' ? teamShare : teamShowcase;
    const set = column === 'team_share_progress' ? setTeamShare : setTeamShowcase;
    set(on);
    const { error } = await supabase.from('profiles').update({ [column]: on }).eq('id', user.id);
    if (error) { set(prev); alert("Couldn't save that. Try again."); }
  }

  function copyInviteCode() {
    navigator.clipboard.writeText(team.invite_code).then(() => alert('Invite code copied.'));
  }

  // Spreadsheet import (app/app/ImportRoster.jsx, lib/roster-import.js). An
  // Athlete-plan feature, as the pricing page says; a free account gets the
  // upgrade prompt instead. The insert policy in supabase/21 still caps free
  // accounts at ten whatever this does.
  function openImport() {
    if (isFreeTier) {
      setUpgradeReason('import');
      return;
    }
    setImportOpen(true);
  }

  async function importCoaches(rows) {
    const now = new Date().toISOString();
    const payload = rows.map((r) => ({ ...r, user_id: user.id, status_changed_at: statusImpliesContact(r.status) ? now : null }));
    let added = 0;
    for (let i = 0; i < payload.length; i += 100) {
      const { data, error } = await supabase.from('coaches').insert(payload.slice(i, i + 100)).select();
      if (error) {
        return { added, error: (added ? `Added ${added}, then stopped. ` : '') + saveErrorMessage(error, 'coach') };
      }
      added += data.length;
      setCoaches((cs) => [...data, ...cs]);
    }
    return { added };
  }

  function startCheckout(planId) {
    const link = STRIPE_LINKS[planId];
    if (!link) {
      alert('No checkout link is set up yet for this plan.');
      return;
    }
    // The account id rides along (client_reference_id) so the payment lands
    // here even if a different email is typed at checkout. See checkout-link.js.
    window.open(checkoutUrl(link, user.id, user.email), '_blank', 'noopener');
  }

  // Close the account menu on any click outside it. Listening on the document
  // rather than an overlay keeps the rest of the page clickable — closing the
  // menu and pressing what you aimed at should be one action, not two.
  useEffect(() => {
    if (!accountMenuOpen) return;
    const close = (e) => {
      if (!e.target.closest?.('[data-account-menu]')) setAccountMenuOpen(false);
    };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, [accountMenuOpen]);

  // Camps marked attended that have never had a word written about them.
  //
  // Keyed on the status, not the date. A registered camp whose date has passed
  // does not mean anyone went — plans fall through, and asking "how did it go?"
  // about a camp someone skipped is worse than not asking. Marking a camp
  // attended is an explicit statement that they were there.
  //
  // It also covers the case the date rule could not: a camp typed in by hand
  // has no camp_date, because user_camps.dates is free text. Those are most of
  // the ones that matter — a showcase an athlete hears about from their club is
  // rarely in the shared catalogue, and under a date rule none of those people
  // would ever have seen this prompt.
  //
  // camp_date is still stored and still worth having, but only to show the date
  // in the prompt when we happen to know it.
  //
  // Declared above the loading/auth early returns because the effect below is a
  // hook, and a hook after an early return changes call order between renders.
  const campsAwaitingRecap = camps
    .filter((c) => c.status === 'attended' && !c.recap_at && !recapDismissed.includes(c.id))
    .sort((a, b) => (a.camp_date || '') < (b.camp_date || '') ? 1 : -1);

  const nextRecapId = campsAwaitingRecap[0]?.id ?? null;

  // Surfaced a beat after the dashboard settles rather than on first paint —
  // same reasoning as the install prompt, and it keeps the state change out of
  // the effect body, which React 19 flags.
  useEffect(() => {
    if (recapCamp || !nextRecapId) return;
    const next = camps.find((c) => c.id === nextRecapId);
    if (!next) return;
    const t = setTimeout(() => { setRecapCamp(next); setRecapText(next.recap || ''); }, 1800);
    return () => clearTimeout(t);
  }, [nextRecapId, recapCamp, camps]);

  // This month's checklist. Hand ticks are stored on the profile by month
  // (profiles.checklist_ticks), so they follow the athlete between devices and
  // the parent update can see them; a new month starts clean. They used to
  // live in the browser under monthTickKey, so any left there are carried
  // over once and then cleared. Declared above the early returns for the same
  // reason as the effect above.
  const checklist = monthlyChecklist(profile?.grad_year);
  const monthKey = checklist?.monthKey || '';
  const monthTickKey = user && checklist ? `rg-month-${user.id}-${monthKey}` : '';
  const savedTicks = profile?.checklist_ticks?.[monthKey];
  useEffect(() => {
    if (!monthTickKey || !profile) return;
    let local = [];
    try { local = JSON.parse(localStorage.getItem(monthTickKey) || '[]'); } catch { local = []; }
    const stored = Array.isArray(savedTicks) ? savedTicks : [];
    const merged = [...new Set([...stored, ...(Array.isArray(local) ? local : [])])];
    const t = setTimeout(() => setMonthTicks(merged), 0);
    if (merged.length > stored.length) {
      supabase
        .from('profiles')
        .upsert({ id: user.id, checklist_ticks: { ...(profile.checklist_ticks || {}), [monthKey]: merged } }, { onConflict: 'id' })
        .then(({ error }) => {
          if (!error) { try { localStorage.removeItem(monthTickKey); } catch { /* nothing to clear */ } }
        });
    }
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthTickKey, profile?.id]);

  // Open at the top. Browsers restore the last scroll position on refresh or
  // when a phone reopens the app, which landed people at the bottom of the
  // roster. Switching tabs starts at the top too — except goToTab, which is
  // taking someone to a particular section and does its own scrolling.
  const scrollToSection = useRef(false);
  useEffect(() => {
    if (loading) return;
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }, [loading]);
  useEffect(() => {
    if (scrollToSection.current) {
      scrollToSection.current = false;
      return;
    }
    window.scrollTo(0, 0);
  }, [activeTab]);

  // /app?write=<coach id>&template=t_followup — the button in the "coach
  // opened your profile" email. Opens the write step for that one coach.
  // Read once, after the roster has loaded, then cleared from the address bar
  // so a refresh doesn't open it again.
  // The Coach Finder strip appears at three schools, where most families
  // stop (14 of 17 list-builders on 2026-12-01), rather than only at the
  // ten-school limit almost nobody reached. Fetched once per page load, and
  // only for an athlete or parent with three or more schools.
  const rosterHasThree = coaches.length >= 3;
  useEffect(() => {
    if (loading || role === 'coach' || activeTab !== 'roster' || !rosterHasThree || finderStripHidden || finderTeaser) return;
    let gone = false;
    fetch('/api/coach-finder/count', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (!gone && d && d.count > 0) setFinderTeaser(d); })
      .catch(() => {});
    return () => { gone = true; };
  }, [loading, role, activeTab, rosterHasThree, finderStripHidden, finderTeaser]);

  // Which of the schools with no coach address RecruitGrid has one for. Asked
  // again when that list of schools changes, or the team is picked.
  const fcSchools = coaches.filter(needsAddress).map((c) => `${c.id}:${c.school}`).sort().join('|');
  const fcGender = fcTeam || athleteGenderFrom(new Set(camps.map((c) => c.camp_id).filter(Boolean)), sharedCamps);
  useEffect(() => {
    if (loading || role === 'coach' || activeTab !== 'roster' || !fcSchools) return;
    let gone = false;
    fetch(`/api/first-coach?gender=${fcGender}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (!gone) setFirstCoach(d?.items ? d : { items: [] }); })
      // Today falls back to the link to the school's own page.
      .catch(() => { if (!gone) setFirstCoach({ items: [] }); });
    return () => { gone = true; };
  }, [loading, role, activeTab, fcSchools, fcGender]);
  // Google Drive clips a coach can't open (lib/film-link-check.js). Looked at
  // when the Film Locker is open, each link once per visit; "Check again" asks
  // about the private ones.
  const filmToCheck = film.map((f) => f.url).filter((u) => u && !filmAnswers[u]).join('\n');
  useEffect(() => {
    if (loading || role === 'coach' || activeTab !== 'film' || !filmToCheck) return;
    let gone = false;
    askAboutFilm(filmToCheck.split('\n')).then((now) => { if (!gone && Object.keys(now).length) setFilmAnswers((old) => mergeAnswers(old, now)); });
    return () => { gone = true; };
  }, [loading, role, activeTab, filmToCheck]);
  // College Finder's coach lines: one sport and team at a time, fetched when
  // the tab is open. The answer says whether this account gets names and
  // addresses (Athlete plans, owner, accounts from before Nov 11) or only
  // which schools have one.
  const cfSport = finderSport(collegeSport ?? finderSportForProfile(profile?.sport));
  // The Team filter starts on the athlete's own team when anything says
  // which: the profile's sport, then the camps they track, then the
  // coaches already on their roster. "Either team" only when nothing does.
  const cfTeamGuess = (() => {
    const fromProfile = genderOfText(profile?.sport);
    if (fromProfile) return fromProfile;
    const fromCamps = athleteGenderFrom(new Set(camps.map((c) => c.camp_id).filter(Boolean)), sharedCamps);
    if (fromCamps) return fromCamps;
    const tally = { men: 0, women: 0 };
    for (const c of coaches) { const g = genderOfText(c.sport); if (g) tally[g] += 1; }
    return tally.men > tally.women ? 'men' : tally.women > tally.men ? 'women' : '';
  })();
  const cfTeam = collegeTeam ?? cfTeamGuess;
  const cfCoachKey = cfSport.coach ? `${cfSport.coach}|${coachGender(cfSport, cfTeam)}` : '';
  useEffect(() => {
    if (loading || activeTab !== 'college' || !cfCoachKey || collegeCoaches.key === cfCoachKey) return;
    let gone = false;
    const [sport, gender] = cfCoachKey.split('|');
    fetch(`/api/college-coaches?${new URLSearchParams({ sport, gender })}`, { cache: 'no-store' })
      .then((r) => r.json().catch(() => ({})).then((j) => ({ ok: r.ok, j })))
      .then(({ ok, j }) => {
        if (!gone) setCollegeCoaches({ key: cfCoachKey, status: ok ? 'done' : 'error', allowed: !!j.allowed, free: j.free || null, results: ok ? j.results || [] : [] });
      })
      .catch(() => { if (!gone) setCollegeCoaches({ key: cfCoachKey, status: 'error', allowed: false, results: [] }); });
    return () => { gone = true; };
  }, [loading, activeTab, cfCoachKey, collegeCoaches.key]);

  // /app?tab=college and friends: open that tab once the account has loaded.
  // The old /app/finder page forwards here. The parameter is dropped from the
  // address bar first, so a refresh lands where the family left off.
  useEffect(() => {
    if (loading) return;
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (!tab) return;
    params.delete('tab');
    const rest = params.toString();
    window.history.replaceState(null, '', window.location.pathname + (rest ? `?${rest}` : ''));
    if (TABS.some((t) => t.id === tab)) setTimeout(() => setActiveTab(tab), 0);
  }, [loading]);

  const hideFinderStrip = () => {
    setFinderStripHidden(true);
    try { window.localStorage.setItem('rg-finder-strip-until', String(Date.now() + 14 * 86400000)); } catch { /* fine */ }
  };

  const deepLinkDone = useRef(false);
  useEffect(() => {
    if (loading || deepLinkDone.current || !templates.length) return;
    const params = new URLSearchParams(window.location.search);
    // /app?setup=1 — the button in the setup reminder emails.
    if (params.get('setup') === '1') {
      deepLinkDone.current = true;
      window.history.replaceState(null, '', window.location.pathname);
      const t = setTimeout(() => { if (role !== 'coach') setSetupOpen(true); }, 0);
      return () => clearTimeout(t);
    }
    const coachId = params.get('write');
    if (!coachId) return;
    deepLinkDone.current = true;
    window.history.replaceState(null, '', window.location.pathname);
    const t = setTimeout(() => writeToCoach(coachId, params.get('template') || 't_followup'), 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, templates.length]);

  // Today in the athlete's own day, not UTC — a game tonight should still be
  // "upcoming" at 9pm. Multi-day events stay up until their last day passes.
  const todayLocal = new Date().toLocaleDateString('en-CA');
  const isUpcoming = (ev) => (ev.end_date || ev.date) >= todayLocal;
  const upcomingEvents = events.filter(isUpcoming);
  const pastEventCount = events.length - upcomingEvents.length;

  if (loading) return <main className="auth-wrap"><p>Loading…</p></main>;
  if (!user) return <main className="auth-wrap"><p>Loading…</p></main>;
  if (role !== 'coach' && beforeHighSchool(profile?.grad_year)) return <YoungPause gradYear={profile.grad_year} hasPage={!!profile.public_published} onSignOut={signOut} />;

  const visibleTabs = role === 'coach' ? TABS.filter((t) => !COACH_HIDDEN_TABS.includes(t.id)) : TABS;
  // What the bar renders. visibleTabs stays the full set so currentTab below
  // still accepts 'plans' and 'team' — they are reachable, just not on the bar.
  const barTabs = visibleTabs.filter((t) => !menuTabIds(role).includes(t.id));
  // Derived rather than stored, so switching to/from the coach role can
  // never strand someone on a tab that's no longer rendered (the default
  // activeTab is 'roster', which coaches don't have).
  const currentTab = visibleTabs.some((t) => t.id === activeTab)
    ? activeTab
    : role === 'coach'
    ? 'team'
    : 'roster';

  // lib/plan-access.js: a plan with a fixed end (Season Pass, Team, the
  // two-week gift) stops counting on its end date, the way the database
  // already treats it. Plans that renew through Stripe are unchanged.
  const isPaid = hasPaidAccess(subscription);
  const hasTeamPass = isPaid && /^team.*club/i.test(String(subscription?.plan || ''));
  // A gift is the full plan with no payment behind it: no Stripe billing to
  // manage, and the plan cards still offer every plan to keep it.
  const isGift = isPaid && isGiftPlan(subscription?.plan);
  // Two weeks from a teammate invite (lib/referrals.js), or a Season Pass
  // someone gave them (lib/season-gift.js): the full plan with no Stripe
  // billing behind it, so there's nothing to manage or cancel.
  const isInvite = isPaid && isInvitePlan(subscription?.plan);
  const noBilling = isPaid && !isGift && !isInvite && !subscription?.stripe_customer_id && isFixedTerm(subscription?.plan);
  // The three-day trial is gone. It started at signup rather than at first
  // use, so its clock ran during the one session most people ever had, and
  // what it unlocked — unlimited coaches and film above the free 10 and 2 —
  // was headroom nobody came close to: of nineteen accounts, seventeen let a
  // trial expire having added zero coaches.
  //
  // It also put "Trial · 3d left" in the header of a brand-new account: a
  // countdown toward losing something, shown to someone who hasn't yet been
  // given a reason to want it. The free tier is the trial now, and its whole
  // advantage is that it doesn't expire — a parent who comes back three weeks
  // later, which is how a recruiting season actually moves, finds their work
  // where they left it instead of a paywall.
  //
  // profiles.trial_started_at is left in place: it's harmless history, and
  // dropping a column is the one part of this that can't be undone.
  // Fails open. If the subscription read errored we genuinely do not know, and
  // blocking is the wrong guess — the insert policy in
  // supabase/21-enforce-free-limits.sql is the real gate and stays in force
  // either way, so the worst case is a free account briefly getting past a soft
  // UI limit the database still refuses. The other direction paywalls someone
  // who is paying, over a network blip, with no error shown anywhere.
  const isFreeTier = !isPaid && !subscriptionUnknown;

  // Free accounts see every camp in Browse All Camps; this row stands in for
  // the price, eligibility and sign-up link (Dec 19, 2026). The box opens only
  // when they tap the pill, so nobody gets a pop-up.
  const campPassLock = (id) => (
    <>
      <div className="camp-lock">
        <span>Price, eligibility &amp; sign-up link</span>
        <button
          type="button"
          className="pass-pill"
          aria-expanded={campPassOpen === id}
          onClick={() => setCampPassOpen(campPassOpen === id ? null : id)}
        >
          🔒 Season Pass
        </button>
      </div>
      {campPassOpen === id && (
        <div className="pass-box">
          <b>See this camp&apos;s price and sign-up link</b>
          <div>
            Season Pass shows the price, who can attend and the official sign-up link for all {sharedCamps.length} upcoming
            camps, plus Coach Finder. $39 for 4 months, and it doesn&apos;t auto-renew.
          </div>
          <div className="pass-box-actions">
            <button type="button" className="btn gold small" onClick={() => startCheckout('season')}>Get Season Pass</button>
            <button type="button" className="link-btn" onClick={() => setCampPassOpen(null)}>Not now</button>
            <button type="button" className="link-btn" onClick={() => setActiveTab('plans')}>All plans</button>
          </div>
        </div>
      )}
    </>
  );
  // Season Pass and Team/Club are fixed 4-month windows that don't
  // auto-renew, so showing when they end matters — Athlete renews on its
  // own (cancel anytime), so there's nothing useful to show there.
  const planEndsLabel = (() => {
    if (!isPaid || !subscription.current_period_end) return null;
    if (!isFixedTerm(subscription.plan)) return null;
    return new Date(subscription.current_period_end).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  })();
  const planBadgeText = isPaid
    ? `${planLabel(subscription.plan) || 'Paid'}${planEndsLabel ? ` · ends ${planEndsLabel}` : ''}`
    : 'Free plan · Upgrade';

  // A section opens itself when it already holds something, so nothing anyone
  // has filled in is ever hidden behind a collapsed heading. It only folds away
  // for people who haven't filled it in — which is exactly who the length of
  // this form was costing.
  const hasAthleteDetails = Boolean(infoForm.position || infoForm.height || infoForm.gpa || infoForm.ncaaId);
  const hasPublicProfile = Boolean(infoForm.bio || infoForm.instagram || infoForm.twitter || infoForm.facebook);
  const hasQuestionnaireDetails = Boolean(
    infoForm.weight || infoForm.jerseyNumber || infoForm.testScores || infoForm.intendedMajor ||
    infoForm.clubTeam || infoForm.clubCoach || infoForm.hsCoach || infoForm.keyStats || infoForm.parentContact
  );

  // Jump to one of the account sections. The tab has to render before the
  // element exists, so the scroll waits a frame; a collapsed <details> target
  // is opened rather than scrolled to as a shut box.
  function goToTab(tab, anchor) {
    if (tab !== activeTab) scrollToSection.current = true;
    setActiveTab(tab);
    setAccountMenuOpen(false);
    requestAnimationFrame(() => {
      const el = document.getElementById(anchor);
      if (!el) return;
      if (el.tagName === 'DETAILS') el.open = true;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // Only coaches with an address. The compose modal already refuses to send
  // without one, so offering the rest here would be an invitation to a dead end.
  const coachesWithEmail = coaches.filter((c) => (c.email || '').trim());

  const FREE_COACH_LIMIT = 10;
  const FREE_FILM_UPLOAD_LIMIT = 2;
  // Spots used on the Free plan: the schools on the list plus schools removed
  // after contact that aren't back on it. Same count as fcp_roster_spots_used
  // in supabase/83. Re-adding a removed school takes its old spot back.
  const onListKeys = new Set(coaches.map((c) => rosterKey(c.school)));
  const spentOffList = spentSchools.filter((k) => k && !onListKeys.has(k));
  const spotsUsed = coaches.length + spentOffList.length;
  const atSpotLimit = (school) => isFreeTier
    && spotsUsed - (spentOffList.includes(rosterKey(school)) ? 1 : 0) >= FREE_COACH_LIMIT;

  const stats = {
    total: coaches.length,
    contacted: coaches.filter((c) => ['contacted', 'followup', 'responded', 'committed'].includes(c.status)).length,
    followup: coaches.filter((c) => c.status === 'followup').length,
    responded: coaches.filter((c) => ['responded', 'committed'].includes(c.status)).length,
    questionnaires: coaches.filter((c) => c.questionnaire_submitted_at).length,
  };

  // Only meaningful on My Info, and only once a profile has loaded — an empty
  // snapshot means we have not read the row yet, not that everything changed.
  const infoDirty = !!infoSnapshot && JSON.stringify(infoForm) !== infoSnapshot;

  const laneCounts = {
    dream: coaches.filter((c) => c.tier === 'dream').length,
    target: coaches.filter((c) => c.tier === 'target').length,
    safety: coaches.filter((c) => c.tier === 'safety').length,
    none: coaches.filter((c) => !c.tier).length,
  };

  // Readiness is deliberately built only from things already stored, so it can
  // never be wrong about an athlete. Each step is the smallest next action, in
  // the order that actually unblocks the next one: a published profile makes
  // the link in every template resolve, so it goes first.
  const readinessSteps = [
    { id: 'publish', done: !!profile?.public_published, label: 'Publish your profile',
      hint: 'My Info → Publish. Until then the link in every email is blank.', tab: 'myinfo' },
    { id: 'film', done: film.length > 0, label: 'Add film',
      hint: 'One Hudl or YouTube link is enough to start.', tab: 'film' },
    { id: 'coaches', done: coaches.length >= 10, label: 'Build a list of 10 coaches',
      hint: `${coaches.length} of 10 so far.`, tab: 'roster' },
    { id: 'lanes', done: laneCounts.dream > 0 && laneCounts.target > 0 && laneCounts.safety > 0,
      label: 'Fill all three lanes',
      hint: 'A list of only dream schools is a wish, not a plan.', tab: 'roster' },
    { id: 'email', done: stats.contacted > 0, label: 'Email your first coach',
      hint: 'Templates tab → Write to a coach with this.', tab: 'templates' },
    { id: 'questionnaire', done: stats.questionnaires > 0, label: 'Submit one questionnaire',
      hint: 'Questionnaires tab. Most take four minutes.', tab: 'questionnaires' },
    { id: 'camp', done: camps.length > 0, label: 'Save a camp',
      hint: 'Camps tab: the ones with deadlines closest are listed first.', tab: 'camps' },
  ];
  const readinessDone = readinessSteps.filter((s) => s.done).length;

  // Checklist items that tick themselves, from stored data in the browser's own
  // time zone (an email sent the evening of the 31st belongs to that month).
  // Same function the parent update uses, so the two always agree.
  const autoDone = checklistAutoDone({ coaches, film, camps });
  const checklistItems = resolveChecklist(checklist, autoDone, monthTicks);
  const checklistDone = checklistItems.filter((it) => it.done).length;
  const toggleMonthTick = async (id) => {
    const previous = monthTicks;
    const next = monthTicks.includes(id) ? monthTicks.filter((x) => x !== id) : [...monthTicks, id];
    setMonthTicks(next);
    const ticks = { ...(profile?.checklist_ticks || {}), [monthKey]: next };
    const { error } = await supabase.from('profiles').upsert({ id: user.id, checklist_ticks: ticks }, { onConflict: 'id' });
    if (error) {
      setMonthTicks(previous);
      alert("Couldn't save that tick: " + error.message);
      return;
    }
    setProfile((prev) => (prev ? { ...prev, checklist_ticks: ticks } : prev));
  };
  const readinessPct = Math.round((readinessDone / readinessSteps.length) * 100);
  const nextStep = readinessSteps.find((s) => !s.done);

  // Roster view toggle: all, questionnaire submitted, still needs one, or one lane.
  const visibleCoaches =
    rosterView === 'questionnaires'
      ? coaches.filter((c) => c.questionnaire_submitted_at)
      : rosterView === 'needs'
        ? coaches.filter((c) => !c.questionnaire_submitted_at)
        : TIER_OPTIONS.includes(rosterView)
          ? coaches.filter((c) => c.tier === rosterView)
          : rosterView === 'untiered'
            ? coaches.filter((c) => !c.tier)
            : coaches;

  const committedCoaches = coaches.filter((c) => c.status === 'committed');

  const approvedAsRows = approvedSubmissions.map((s) => [
    s.name,
    s.division,
    `https://www.google.com/search?q=${encodeURIComponent(s.name + " men's basketball athletics")}`,
    s.state || '',
    s.conference || '',
  ]);

  // College Finder rows. The school list for the sport (every division; the
  // chips filter), joined to the coach lines by school name. Basketball D1
  // rows are [name, conference] with no state, and many D3/JUCO rows leave
  // the state blank, so the state falls back to the derived lookup.
  const cfStateOf = (name, st) => (st || '').trim() || SCHOOL_STATES[name] || '';
  const cfFromRow = (r) => ({ school: r[0], division: r[1], state: cfStateOf(r[0], r[3]), conference: r[4] || '' });
  // Each list school's staff page, the key that joins it to its coach line.
  const cfWithPage = (r) => ({ ...r, staffUrl: staffDirectoryFor(r.school, { state: r.state, level: r.division }) });
  const cfListRows = currentTab !== 'college' ? [] : cfListFor().map(cfWithPage);
  function cfListFor() {
    if (cfSport.list === 'basketball') {
      return [
        ...D1_SCHOOLS.map((r) => ({ school: r[0], division: 'D1', state: cfStateOf(r[0]), conference: r[1] || '' })),
        ...[...D2_SCHOOLS, ...D3_JUCO_SCHOOLS, ...approvedAsRows].map(cfFromRow),
      ];
    }
    if (cfSport.list === 'dance') return FINDER_DIVISIONS.flatMap((d) => danceSchools(d)).map(cfFromRow);
    if (cfSport.list) return FINDER_DIVISIONS.flatMap((d) => schoolsForSport(cfSport.list, d)).map(cfFromRow);
    return [];
  }
  const cfCoachesReady = !cfCoachKey || collegeCoaches.key === cfCoachKey;
  const cfAllRows = currentTab !== 'college' ? [] : mergeFinderRows(cfListRows, cfCoachesReady ? collegeCoaches.results : []);
  // A state left picked from another sport stays a chip (so it can be
  // removed) but stops filtering once no row has it.
  const cfStatesHere = [...new Set(cfAllRows.map((r) => r.state).filter(Boolean))].sort();
  const cfRows = filterFinderRows(cfAllRows, {
    divisions: collegeDivisions,
    states: collegePickedStates.filter((st) => cfStatesHere.includes(st)),
    search: collegeSearch,
  });
  const cfWithCoach = cfRows.filter((r) => r.coach).length;
  const cfPickedHere = collegePickedStates.filter((st) => cfStatesHere.includes(st));
  const cfAllowed = cfCoachesReady && collegeCoaches.allowed;
  // The roster's own spelling of each school, plus every coach address on
  // it, so a row can say it is already there.
  const cfRosterBySchool = new Map();
  for (const c of coaches) for (const k of schoolKeys(c.school)) if (!cfRosterBySchool.has(k)) cfRosterBySchool.set(k, c);
  // Free plan: which way a row with a coach line looks (app/app/FinderRow.jsx).
  // Locked once the roster holds ten or the ten free addresses are used.
  const cfFree = cfCoachesReady && !cfAllowed ? collegeCoaches.free : null;
  const cfFreeLeft = cfFree ? Math.max(0, cfFree.of - cfFree.used) : null;
  const cfLocked = !cfAllowed && ((isFreeTier && spotsUsed >= FREE_COACH_LIMIT) || cfFreeLeft === 0);
  const cfMode = cfAllowed ? 'full' : cfLocked ? 'locked' : 'free';
  // What the roster's sport field gets for a coach added from here.
  const cfRosterSport =
    finderSportForProfile(profile?.sport) === cfSport.value && profile?.sport
      ? profile.sport
      : cfSport.label.replace(/^(.*) \((Girls|Boys)\)$/, '$2 $1');
  const cfChecked = (d) => (d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }) : '');

  async function submitSchoolSuggestion(e) {
    e.preventDefault();
    if (!suggestForm.name.trim()) {
      alert('School name is required.');
      return;
    }
    const { error } = await supabase.from('school_submissions').insert({
      user_id: user.id,
      name: suggestForm.name.trim(),
      division: suggestForm.division,
      state: suggestForm.state.trim(),
      conference: suggestForm.conference.trim(),
    });
    if (error) {
      alert("Couldn't submit: " + error.message);
      return;
    }
    setSuggestStatus('Thanks. Submitted for review. It\'ll show up here once approved.');
    setSuggestForm({ name: '', division: 'D1', state: '', conference: '' });
    setTimeout(() => {
      setSuggestSchoolOpen(false);
      setSuggestStatus('');
    }, 2000);
  }

  const campResults = camps.filter((c) => {
    const q = campSearch.trim().toLowerCase();
    const matchesQ = !q || [c.name, c.location, c.notes].some((f) => (f || '').toLowerCase().includes(q));
    const matchesStatus = !campStatusFilter || c.status === campStatusFilter;
    const matchesType = !campTypeFilter || c.type === campTypeFilter;
    return matchesQ && matchesStatus && matchesType;
  });

  // Which catalog entries this athlete has already pulled into their own
  // list, so the Track button can show as done instead of silently adding
  // a duplicate.
  const trackedCampIds = new Set(camps.map((c) => c.camp_id).filter(Boolean));

  // No gender is stored for an athlete, and the roster's sport dropdown says
  // "Basketball", not "Men's Basketball". The camps they chose to track are the
  // honest signal: an athlete tracking men's camps is looking at men's
  // programs. Only a clear majority counts; a mix, or none, gives ''.
  const athleteGender = athleteGenderFrom(trackedCampIds, sharedCamps);

  // Sports offered are derived from the rows themselves rather than a list
  // in here, so adding camps for a new sport is still a SQL-only change —
  // the reason the catalog moved into Supabase in the first place (19).
  const catalogSports = [
    ...new Set(sharedCamps.map((c) => (c.sport || '').split('-')[0]).filter(Boolean)),
  ].sort();

  // Asked once, when we have no usable sport for this person. Not a gate: the
  // row sits above the list, everything is visible behind it, and "show me
  // everything" is one tap.
  const mySportSlug = sportSlugOf(profile?.sport, catalogSports);

  // "On your list" — events that involve schools already on the roster. See
  // lib/list-matches.js for why matching is exact-only.
  const listSchoolCount = new Set(coaches.map((c) => schoolKey(c.school)).filter(Boolean)).size;
  const onListEvents = listMatches(coaches, sharedCamps, profile?.sport, athleteGender);
  // A camp already tracked shows once, in the camp list, with an "On your
  // list" tag — not a second time in the panel. The panel is for what's not
  // on the plan yet.
  const onListUntracked = onListEvents.filter((e) => !trackedCampIds.has(e.camp.id));
  const onListByCampId = new Map(onListEvents.map((e) => [e.camp.id, e.schools]));

  // ---- Today: the few things worth doing right now, most urgent first.
  // Built only from what's already stored, so it's never wrong about the
  // athlete; capped at five so it reads as a plan, not a pile.
  const fcItems = (firstCoach?.items || []).filter((x) => coaches.some((c) => c.id === x.coachId && needsAddress(c)));
  const todayItems = (() => {
    if (role === 'coach') return [];
    const DAY = 86400000;
    const localDay = (ms) => {
      const d = new Date(ms);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };
    const today = localDay(loadedAt);
    const weekOut = localDay(loadedAt + 7 * DAY);
    const shortDay = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const ago = (ts) => {
      const mins = Math.floor((loadedAt - new Date(ts).getTime()) / 60000);
      return mins < 60 ? `${Math.max(mins, 1)}m ago` : mins < 1440 ? `${Math.floor(mins / 60)}h ago` : mins < 2880 ? 'yesterday' : `${Math.floor(mins / 1440)} days ago`;
    };
    const coachLabel = (c) => (c.name && c.name !== 'Coaching Staff' ? c.name : `${c.school} staff`);
    const items = [];

    // Teammate invites (lib/referrals.js): good news first.
    const inviteDay = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
    if (inviteeReward) {
      items.push({
        key: 'invite-reward',
        icon: '🎉',
        tone: 'hot',
        text: <><b>Two weeks of Athlete are yours</b>{` from your teammate’s invite${inviteeReward.until ? `, until ${inviteDay(inviteeReward.until)}` : ''}. Coach Finder and every camp are open.`}</>,
        action: 'Open Coach Finder',
        onClick: () => { setInviteeReward(null); setActiveTab('college'); },
      });
    }
    for (const j of (invite?.joined || []).slice(0, 2)) {
      items.push({
        key: `joined-${j.id}`,
        icon: '🎉',
        tone: 'hot',
        text: <><b>{`${j.firstName || 'A teammate'} joined from your invite.`}</b>{` ${j.rewarded ? (j.until ? `You both have Athlete until ${inviteDay(j.until)}.` : 'You both get two weeks of Athlete; yours comes off your next renewal.') : 'Thanks for spreading the word.'}`}</>,
        action: 'Got it',
        onClick: () => seenJoined(j.id),
      });
    }

    if (!published) {
      items.push({ key: 'publish', icon: '🪪', text: <><b>Publish your profile:</b> the link in every email is blank until you do.</>, action: 'Finish setup', onClick: () => setSetupOpen(true) });
    }

    for (const c of coaches.filter((x) => x.next_step_on && x.next_step_on <= today).sort((a, b) => a.next_step_on.localeCompare(b.next_step_on)).slice(0, 2)) {
      const late = c.next_step_on < today;
      items.push({
        key: `step-${c.id}`,
        icon: '📅',
        tone: late ? 'late' : 'due',
        text: <><b>{late ? `Was due ${shortDay(c.next_step_on)}` : 'Due today'}:</b> {c.next_step_note || 'Follow up'} · {c.school}</>,
        action: (c.email || '').trim() ? 'Write' : 'Open coach',
        onClick: () => { if (!writeToCoach(c.id, 't_followup')) openEditCoach(c); },
        done: () => saveNextStep(c.id, '', ''),
      });
    }

    const opened = coaches
      .filter((c) => c.link_last_opened_at && loadedAt - new Date(c.link_last_opened_at).getTime() < 7 * DAY)
      .filter((c) => { const last = lastContactAt(c); return !last || new Date(last) < new Date(c.link_last_opened_at); })
      .sort((a, b) => new Date(b.link_last_opened_at) - new Date(a.link_last_opened_at));
    for (const c of opened.slice(0, 2)) {
      items.push({
        key: `open-${c.id}`,
        icon: '👀',
        tone: 'hot',
        text: <><b>{coachLabel(c)}</b> ({c.school}) opened your profile {ago(c.link_last_opened_at)}.</>,
        action: (c.email || '').trim() ? 'Write a follow-up' : 'Open coach',
        onClick: () => { if (!writeToCoach(c.id, 't_followup')) openEditCoach(c); },
      });
    }

    const campSoon = camps
      .filter((c) => c.status === 'registered' && c.camp_date && c.camp_date >= today && c.camp_date <= weekOut)
      .sort((a, b) => a.camp_date.localeCompare(b.camp_date))[0];
    if (campSoon) {
      items.push({
        key: `camp-${campSoon.id}`,
        icon: '🏀',
        text: <><b>{campSoon.name}</b> is {campSoon.camp_date === today ? 'today' : shortDay(campSoon.camp_date)}. Tell the coaches going that you&apos;ll be there.</>,
        action: 'Write',
        onClick: () => openBatch(coaches.find((x) => (x.school || '') && (campSoon.name || '').toLowerCase().includes((x.school || '').toLowerCase()))?.tier || 'target', 't_before_camp'),
      });
    }

    const quietBefore = loadedAt - 30 * DAY;
    const quiet = coaches.filter((c) => {
      if (c.tier !== 'target' && c.tier !== 'dream') return false;
      if (!(c.email || '').trim() || ['responded', 'committed'].includes(c.status)) return false;
      const last = lastContactAt(c);
      return !last || new Date(last).getTime() < quietBefore;
    });
    if (quiet.length) {
      const lane = quiet.some((c) => c.tier === 'target') ? 'target' : 'dream';
      const inLane = quiet.filter((c) => c.tier === lane);
      const n = inLane.length;
      const only = n === 1 ? inLane[0] : null;
      // An address on the list and no email yet is a first email waiting to
      // be sent, not a coach who hasn't heard back "in 30+ days".
      const neverWritten = inLane.every((c) => !lastContactAt(c));
      items.push({
        key: 'quiet',
        icon: '✉️',
        text: neverWritten ? (
          only ? <><b>Send your first email to {only.school || only.name}.</b> The coach&apos;s address is on your list.</>
            : <><b>{n} {TIER_LABELS[lane]} schools</b> are ready for a first email.</>
        ) : (
          <><b>{n} {TIER_LABELS[lane]} school{n === 1 ? '' : 's'}</b> {n === 1 ? 'hasn’t' : 'haven’t'} heard from you in 30+ days.</>
        ),
        action: only && neverWritten ? 'Write it' : 'Write to them',
        onClick: () => { if (!(only && neverWritten && writeToCoach(only.id, 't_intro'))) openBatch(lane); },
      });
    }

    const noEmail = coaches.filter((c) => !(c.email || '').trim() && c.status === 'not_contacted');
    // Schools RecruitGrid already has a coach's address for come first
    // (lib/first-coach.js). Until that answer arrives, nothing: a row that
    // says "find it" and then changes its mind is worse than a short wait.
    if (noEmail.length && published && fcItems.length) {
      const it = fcItems.find((x) => x.coachId === fcOpen) || fcItems[0];
      const have = it.kind === 'staff' ? 'the program’s email' : 'a coach’s email';
      items.push({
        key: 'emails',
        icon: '✉️',
        text: it.needTeam ? (
          <><b>Write to {coaches.some((c) => lastContactAt(c) || (c.email || '').trim()) ? 'your next' : 'your first'} coach.</b>{` Pick your team and we’ll show who to write to at ${it.school}.`}</>
        ) : it.limit ? (
          <><b>{noEmail.length} school{noEmail.length === 1 ? '' : 's'}</b> on your list {noEmail.length === 1 ? 'needs' : 'need'} a coach&apos;s email. Start with {it.school}.</>
        ) : coaches.some((c) => lastContactAt(c) || (c.email || '').trim()) ? (
          <><b>{noEmail.length} more school{noEmail.length === 1 ? '' : 's'} to write to.</b>{` We have ${have} for ${it.school}.`}</>
        ) : (
          <><b>Write to your first coach.</b>{` We have ${have} for ${it.school}.`}</>
        ),
        action: it.limit ? 'Find it' : it.needTeam ? 'Pick your team' : 'See the coach',
        onClick: () => { setFcError(''); setFcOpen(it.coachId); },
        panel: fcOpen ? it : null,
      });
    } else if (noEmail.length && published && (firstCoach || !fcSchools)) {
      const first = noEmail[0];
      items.push({
        key: 'emails',
        icon: '🔎',
        text: <><b>{noEmail.length} school{noEmail.length === 1 ? '' : 's'}</b> on your list {noEmail.length === 1 ? 'needs' : 'need'} a coach&apos;s email. Start with {first.school}.</>,
        action: 'Find it',
        href: staffDirectoryFor(first.school, { level: first.level }) || staffSearchFor(first.school, first.sport),
      });
    }

    const soonEvent = onListUntracked.find((e) => e.camp.date && e.camp.date >= today && e.camp.date <= localDay(loadedAt + 21 * DAY));
    if (soonEvent) {
      items.push({
        key: `onlist-${soonEvent.camp.id}`,
        icon: '📍',
        text: <><b>{soonEvent.schools.map((sc) => sc.name).join(', ')}</b> · {soonEvent.kind === 'showcase' ? 'at a showcase' : 'camp'} {shortDay(soonEvent.camp.date)}.</>,
        action: 'See it',
        onClick: () => setActiveTab('camps'),
      });
    }

    // A published profile with no photo (added 2026-12-19, basketball
    // tournament season): the photo is how a coach matches the profile to the
    // player on the court. Last, so it never pushes out anything urgent.
    if (published && !avatarUrl) {
      items.push({
        key: 'photo',
        icon: '📸',
        text: <><b>Add a photo so coaches can spot you.</b> A clear one in your jersey helps a coach match your profile to the player on the court.</>,
        action: 'Add a photo',
        onClick: () => setActiveTab('myinfo'),
      });
    }

    return items.slice(0, 5);
  })();
  const needsSportPick = !mySportSlug && !sportPickDismissed && catalogSports.length > 1;

  // Derived from the rows, same as sports — a state only appears in the filter
  // once there's a camp there, so it grows on its own as camps are added.
  const catalogStates = [
    ...new Set(sharedCamps.map((c) => (c.state || '').trim()).filter(Boolean)),
  ].sort();

  // Questionnaire finder: static data ([school, state, level, gender, url]),
  // filter options derived from the rows so they stay in sync with the data.
  // The finder is the curated list + links this athlete added on their own
  // coaches (shown immediately, tagged "Yours") + links other athletes added
  // that have been approved into the shared list. Deduped by URL, own first.
  const normQSport = (s) => {
    const l = (s || '').toLowerCase();
    if (l.includes('basketball')) return 'Basketball';
    if (l.includes('football')) return 'Football';
    return s || '';
  };
  const myQuestionnaireUrls = new Set(
    coaches.filter((c) => c.questionnaire_url).map((c) => c.questionnaire_url)
  );
  const allQuestionnaires = (() => {
    // Shared rows are NOT de-duplicated by link: many schools run one form for
    // every sport or for both teams, and each needs its own row to show up
    // under its own filter (lib/questionnaire-directory.js).
    //
    // The athlete's own roster links go last, and only when the link isn't
    // already in the shared list: a coach row has no state or gender. The
    // "Yours" tag comes from myQuestionnaireUrls, so a shared row a user also
    // saved still shows it.
    const seen = new Set(sharedQuestionnaires.map((r) => r[5]));
    const own = [];
    for (const c of coaches) {
      if (!c.questionnaire_url || seen.has(c.questionnaire_url)) continue;
      seen.add(c.questionnaire_url);
      own.push([c.school || '', '', c.level || '', '', normQSport(c.sport), c.questionnaire_url]);
    }
    return [...sharedQuestionnaires, ...own];
  })();

  const qSports = [...new Set(allQuestionnaires.map((r) => r[4]).filter(Boolean))].sort();
  const qStates = [...new Set(allQuestionnaires.map((r) => r[1]).filter(Boolean))].sort();
  const qLevels = [...new Set(allQuestionnaires.map((r) => r[2]).filter(Boolean))].sort();
  const questionnaireResults = allQuestionnaires.filter(([school, st, level, gender, sport]) => {
    if (qSport !== 'all' && sport !== qSport) return false;
    if (qState !== 'all' && st !== qState) return false;
    if (qLevel !== 'all' && level !== qLevel) return false;
    // "Both" schools use one form for either sport, so they belong under
    // both Men and Women filters.
    if (qGender !== 'all' && gender !== qGender && gender !== 'Both') return false;
    const q = qSearch.trim().toLowerCase();
    return !q || school.toLowerCase().includes(q) || st.toLowerCase().includes(q);
  });

  // The first-questionnaire card.
  const qAnswers = questionnaireFields();
  const landingPending = Boolean(landingSchoolOf(user)) && !landingChecked;
  const firstQView = role === 'coach' || landingPending ? null : firstQuestionnaire({
    coaches,
    rows: sharedQuestionnaires,
    sport: infoForm.sport || '',
    athleteGender,
    answers: qAnswers.length,
    landing: landingHidden ? null : landingSchool,
    canAdd: !landingSchool || !atSpotLimit(landingSchool.name),
    saved: firstQ,
  });
  // The profile link with that school's own code, so an open shows up as them.
  const firstQFields = qAnswers.map((f) => (f.key === 'profile' && firstQView?.coach ? { ...f, value: `https://${profileLinkFor(firstQView.coach)}` } : f));
  const firstQList = landingListOf(user, infoForm.sport);
  // The card already offers the school the strip below would.
  const firstQHasLanding = Boolean(firstQView && firstQView.cameFor && !firstQView.coach);

  const catalogMatches = sharedCamps.filter((c) => {
    const [sport, gender] = (c.sport || '').split('-');
    if (catalogSport !== 'all' && sport !== catalogSport) return false;
    // Co-ed events belong in both lists: a boy filtering to Boys should still
    // see the co-ed tennis camps he's eligible for.
    if (catalogGender !== 'all' && gender !== catalogGender && gender !== 'coed') return false;
    if (catalogDivision !== 'all' && divisionFamily(c.division) !== catalogDivision) return false;
    if (catalogState !== 'all' && (c.state || '').trim() !== catalogState) return false;
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return true;
    // Attending programs are searchable, so typing a school finds the
    // showcases it is sending a coach to as well as its own camps.
    return [c.school, c.camp_name, c.city, c.state, c.division, c.region, ...namedPrograms(c)].some((f) =>
      (f || '').toLowerCase().includes(q)
    );
  });
  // College camps and showcases are listed separately: a school's own camp and
  // an events company's showcase are different purchases, and a parent should
  // never have to read the fine print to tell which one they are looking at.
  const catalogResults = catalogMatches.filter((c) => !isShowcase(c));
  const showcaseResults = catalogMatches.filter(isShowcase);

  return (
    <>
      {/* A full-width bar like the public site's (SiteNav), rather than the
          rounded card this used to be. The account menu and plan badge are
          unchanged; Resources sits alongside them. Camps already has its own tab. */}
      <header className="app-bar">
        <div data-account-menu className="app-bar-left">
          <Link href="/" className="app-bar-brand">Recruit<span>Grid</span></Link>
          <button
            type="button"
            onClick={() => setAccountMenuOpen((v) => !v)}
            aria-expanded={accountMenuOpen}
            className="app-bar-account"
          >
            {user.email}
            <span style={{ color: 'var(--gold)' }} aria-hidden="true">{accountMenuOpen ? '▴' : '▾'}</span>
          </button>

          {accountMenuOpen && (
            <div
              role="menu"
              style={{ position: 'absolute', top: '100%', left: 0, marginTop: 8, zIndex: 200, minWidth: 268, background: '#fff', border: '1px solid var(--line)', borderRadius: 11, boxShadow: '0 12px 34px rgba(0,0,0,.18)', padding: 7 }}
            >
              <button type="button" className="menu-item" onClick={() => { setActiveTab('plans'); setAccountMenuOpen(false); }}>
                Plans &amp; billing<span className="menu-note">{isPaid ? planLabel(subscription.plan) || 'Paid' : 'Free'}</span>
              </button>
              {role !== 'coach' && (
                <button type="button" className="menu-item" onClick={() => { setActiveTab('team'); setAccountMenuOpen(false); }}>
                  Team
                </button>
              )}
              <button type="button" className="menu-item" onClick={() => { setActiveTab('college'); setAccountMenuOpen(false); }}>Coach Finder</button>
              <Link className="menu-item" href="/resources" onClick={() => setAccountMenuOpen(false)}>
                Resources
              </Link>
              <div className="menu-sep" />
              <button type="button" className="menu-item" onClick={() => goToTab('account', 'signin-email')}>Sign-in email</button>
              <button type="button" className="menu-item" onClick={() => goToTab('account', 'email')}>Email settings</button>
              {role !== 'coach' && (
                <button type="button" className="menu-item" onClick={() => goToTab('account', 'parent-updates')}>Weekly update for a parent</button>
              )}
              {profile?.is_owner && (
                <button type="button" className="menu-item" onClick={() => goToTab('account', 'announce')}>Owner · What&apos;s-new email</button>
              )}
              <button type="button" className="menu-item" onClick={() => goToTab('account', 'download')}>Download my data</button>
              <div className="menu-sep" />
              <button type="button" className="menu-item" onClick={signOut}>Sign out</button>
              <button type="button" className="menu-item menu-danger" onClick={() => goToTab('account', 'delete')}>Delete my account</button>
            </div>
          )}
        </div>
        <div className="app-bar-right">
          <Link href="/resources" className="app-bar-link">Resources</Link>
          {role === 'coach' && <span className="plan-badge">Coach</span>}
          <button className="plan-badge" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('plans')}>
            {planBadgeText}
          </button>
        </div>
      </header>
    <main className="app-shell">

      <InstallPrompt />

      <div className="app-tabs">
        {barTabs.map((t) => (
          <button
            key={t.id}
            className={currentTab === t.id ? 'active' : ''}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ---------- ROSTER ---------- */}
      {currentTab === 'roster' && (
        <>
          {role !== 'coach' && teamUpdate && joinedTeam && (
            <div className="coach-update">
              <div className="lab">From your coach</div>
              <p>{teamUpdate.body}</p>
              <small>{joinedTeam.name} · {new Date(teamUpdate.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</small>
            </div>
          )}
          {role !== 'coach' && (
            <div className="today">
              <div className="today-head">
                <span className="today-title">Today</span>
                <span className="today-date">
                  {new Date(loadedAt).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </span>
              </div>
              {firstQView && (
                <FirstQuestionnaire
                  view={firstQView}
                  fields={firstQFields}
                  list={firstQList}
                  busy={landingBusy}
                  onOpen={(url) => updateFirstQ({ opened: { school: firstQView.school, url } })}
                  onSent={(url) => markFirstQuestionnaireSent(firstQView, url)}
                  onPick={() => pickQuestionnaire(firstQView.phase === 'pick' ? firstQList : null)}
                  onWrite={() => { if (!writeToCoach(firstQView.coach.id, 't_intro')) openEditCoach(firstQView.coach); }}
                  onAddEmail={() => {
                    // The same school's coach, if RecruitGrid has one, opens
                    // right below instead of the full coach form.
                    const have = published && fcItems.find((x) => x.coachId === firstQView.coach?.id && !x.limit);
                    if (have) { setFcError(''); setFcOpen(have.coachId); } else openEditCoach(firstQView.coach);
                  }}
                  onClose={() => updateFirstQ({ closed: true })}
                />
              )}
              {todayItems.length === 0 ? (
                !firstQView && <div className="today-empty">You&apos;re caught up. Nothing due today. 👍</div>
              ) : (
                <ul className="today-list">
                  {todayItems.map((it) => (
                    <li key={it.key} className={`today-item ${it.tone || ''}${it.panel ? ' open' : ''}`}>
                      <span className="today-icon" aria-hidden="true">{it.icon}</span>
                      <span className="today-text">{it.text}</span>
                      {!it.panel && (
                      <span className="today-actions">
                        {it.done && (
                          <button type="button" className="today-done" onClick={it.done} title="Mark done">Done</button>
                        )}
                        {it.href ? (
                          <a className="btn ghost small" href={it.href} target="_blank" rel="noopener noreferrer">{it.action} ↗</a>
                        ) : (
                          <button type="button" className="btn gold small" onClick={it.onClick}>{it.action} →</button>
                        )}
                      </span>
                      )}
                      {it.panel && (
                        <FirstCoach
                          item={it.panel}
                          at={fcItems.indexOf(it.panel)}
                          count={fcItems.length}
                          of={firstCoach.of}
                          left={firstCoach.left}
                          busy={fcBusy}
                          error={fcError}
                          onTeam={(team) => { setFcTeam(team); saveTeam(user.id, team); }}
                          onWrite={() => writeFirstCoach(it.panel)}
                          onNext={() => { setFcError(''); setFcOpen(fcItems[(fcItems.indexOf(it.panel) + 1) % fcItems.length].coachId); }}
                          onClose={() => setFcOpen(null)}
                          onUpgrade={() => setUpgradeReason('finder')}
                        />
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {/* Notifications ask (app/app/PushToggle.jsx): only once a
                  coach has been emailed, when an open is worth hearing about. */}
              {hasEmailedCoach && <PushToggle variant="today" />}
            </div>
          )}

          {/* Teammate invite (lib/referrals.js): asked the day a coach opened
              the profile, when RecruitGrid has just proved itself. */}
          {role !== 'coach' && invite?.link && coachOpenedToday && inviteWeekOk && !inviteHidden && (invite.rewarded ?? 0) < (invite.max ?? 3) && (
            <div className="invite-strip">
              <span className="invite-strip-icon" aria-hidden="true">🤝</span>
              <span className="invite-strip-text">
                <b>A coach looked. Bring a teammate.</b>{' You both get 2 weeks of Athlete when they sign up and add a school. '}
                <span className="invite-strip-link">{invite.link.replace('https://', '')}</span>
              </span>
              <span className="invite-strip-actions">
                <button type="button" className="btn gold small" onClick={shareInvite}>Text it</button>
                <button type="button" className="btn ghost small invite-strip-copy" onClick={copyInvite}>{inviteCopied ? 'Copied' : 'Copy'}</button>
                <button type="button" className="invite-strip-x" onClick={hideInvite} aria-label="Hide teammate invites">×</button>
              </span>
            </div>
          )}

          <div className="roster-stats">
            <div className="roster-stat">
              <div className="roster-stat-num">{stats.total}</div>
              <div className="roster-stat-label">Coaches</div>
            </div>
            <div className="roster-stat">
              <div className="roster-stat-num">{stats.contacted}</div>
              <div className="roster-stat-label">Contacted</div>
            </div>
            <div className="roster-stat">
              <div className="roster-stat-num">{stats.followup}</div>
              <div className="roster-stat-label">Needs follow-up</div>
            </div>
            <div className="roster-stat">
              <div className="roster-stat-num">{stats.responded}</div>
              <div className="roster-stat-label">Responded</div>
            </div>
            <div className="roster-stat">
              <div className="roster-stat-num">{stats.questionnaires}</div>
              <div className="roster-stat-label">Questionnaires</div>
            </div>
          </div>

          {/* This month, as a slim strip under the stats: in view with the
              roster rather than pushed below readiness. Hints show on hover. */}
          {checklist && role !== 'coach' ? (
            <div className="month-strip" title={checklist.intro}>
              <div className="month-strip-head">
                <span className="month-strip-title">This month · {checklist.title}</span>
                <span className="month-strip-count">{checklistDone}/{checklistItems.length} done</span>
              </div>
              <ul className="month-strip-items">
                {checklistItems.map((it) => (
                  <li key={it.id} className={it.done ? 'month-strip-item done' : 'month-strip-item'} title={it.hint}>
                    <button
                      type="button"
                      className="month-check"
                      onClick={() => !it.auto && toggleMonthTick(it.id)}
                      disabled={it.auto}
                      aria-pressed={it.done}
                      aria-label={it.done ? `Done: ${it.label}` : `Mark done: ${it.label}`}
                      title={it.auto ? 'Ticked from your RecruitGrid activity this month' : it.done ? 'Untick' : 'Tick when done'}
                    >
                      {it.done ? '✓' : ''}
                    </button>
                    {it.batch && coachesWithEmail.length > 0 ? (
                      <button type="button" className="month-strip-label" onClick={() => openBatch('target', it.batch)}>
                        {it.label}{'\u00a0'}<span className="month-strip-go">→</span>
                      </button>
                    ) : it.tab ? (
                      <button type="button" className="month-strip-label" onClick={() => setActiveTab(it.tab)}>
                        {it.label}{'\u00a0'}<span className="month-strip-go">→</span>
                      </button>
                    ) : it.href ? (
                      <a className="month-strip-label" href={it.href} target="_blank" rel="noopener noreferrer">
                        {it.label}{'\u00a0'}<span className="month-strip-go">↗</span>
                      </a>
                    ) : (
                      <span className="month-strip-label plain">{it.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ) : role !== 'coach' && profile && !profile.grad_year ? (
            <div className="month-strip">
              <span className="month-strip-title">This month</span>{' '}
              <span className="month-strip-count">
                Add your graduation year in{' '}
                <button type="button" className="link-btn" onClick={() => setActiveTab('myinfo')}>My Info</button>{' '}
                for a checklist for each month of high school.
              </span>
            </div>
          ) : null}

          {camps.filter((c) => c.status === 'registered').length > 0 && (
            <>
              <div className="panel-head">
                <h2>Upcoming Camps</h2>
              </div>
              {camps
                .filter((c) => c.status === 'registered')
                .map((c) => {
                  const campCoaches = (c.coach_ids || [])
                    .map((id) => coaches.find((co) => co.id === id)?.name)
                    .filter(Boolean);
                  return (
                    <div className="camp-card" key={c.id}>
                      <div className="camp-head">
                        <div>
                          <div className="camp-name">{c.name}</div>
                          <div className="camp-meta">
                            {c.dates || ''} {c.dates && c.location ? '·' : ''} {c.location || ''}
                          </div>
                        </div>
                        <button className="btn ghost small" onClick={() => updateCampStatus(c.id, 'attended')}>
                          Mark Attended
                        </button>
                      </div>
                      <div className="name-sub" style={{ marginTop: 6 }}>
                        <b>Coaches:</b> {campCoaches.length > 0 ? campCoaches.join(', ') : 'None linked yet. Edit this camp from the Camps tab to add some.'}
                      </div>
                    </div>
                  );
                })}
            </>
          )}

          <div className="panel-head">
            <h2>Coach Roster</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {coachesWithEmail.length > 0 && (
                <button className="btn ghost" onClick={() => openBatch('target')}>
                  ✉ Write to coaches
                </button>
              )}
              <button className="btn ghost" onClick={openImport}>
                Import a list
              </button>
              <button className="btn gold" onClick={openAddCoach}>
                + Add Coach
              </button>
            </div>
          </div>

          {finderTeaser && !finderStripHidden && role !== 'coach' && coaches.length >= 3 && (() => {
            const reach = `${finderTeaser.atLeast ? 'over ' : ''}${finderTeaser.count.toLocaleString('en-US')} ${(finderTeaser.sport || '').toLowerCase()} programs`.replace(/ +/g, ' ');
            const near = finderTeaser.nearby && finderTeaser.states?.length
              ? `, ${finderTeaser.nearby.toLocaleString('en-US')} of them in ${finderTeaser.states.join(' and ')}`
              : '';
            return (
              <div className="finder-strip">
                <div className="finder-strip-text">
                  {finderTeaser.allowed ? (
                    <><b>Coach Finder is open to you.</b> It has coach addresses for {reach}{near}.</>
                  ) : (
                    <><b>Coach Finder</b> has coach addresses for {reach}{near}. Add any of them to your list in one click.</>
                  )}
                </div>
                <div className="finder-strip-actions">
                  {finderTeaser.allowed ? (
                    <button type="button" className="btn gold small" onClick={() => setActiveTab('college')}>Open Coach Finder →</button>
                  ) : (
                    <button type="button" className="btn gold small" onClick={() => setUpgradeReason('finder')}>See plans</button>
                  )}
                  <button type="button" className="link-btn finder-strip-hide" onClick={hideFinderStrip}>Not now</button>
                </div>
              </div>
            );
          })()}

          <div className="readiness">
            <div className="readiness-head">
              <div>
                <div className="readiness-title">Recruiting readiness</div>
                <div className="readiness-sub">
                  {nextStep ? <>Next: <b>{nextStep.label}</b> · {nextStep.hint}</> : 'Every step done. Keep the roster moving.'}
                </div>
                {!published && role !== 'coach' && (
                  <button type="button" className="btn gold small" style={{ marginTop: 10 }} onClick={() => setSetupOpen(true)}>
                    Finish setup · 3 minutes →
                  </button>
                )}
              </div>
              <div className="readiness-pct">{readinessPct}%</div>
            </div>
            <div className="readiness-bar"><span style={{ width: `${readinessPct}%` }} /></div>
            <div className="readiness-steps">
              {readinessSteps.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  className={st.done ? 'readiness-step done' : 'readiness-step'}
                  onClick={() => setActiveTab(st.tab)}
                  title={st.hint}
                >
                  <span className="readiness-tick">{st.done ? '✓' : '○'}</span>
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {coaches.length > 0 && (
            <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={rosterView === 'all' ? 'btn small' : 'btn ghost small'}
                onClick={() => setRosterView('all')}
              >
                All ({coaches.length})
              </button>
              {TIER_OPTIONS.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={rosterView === t ? 'btn small' : 'btn ghost small'}
                  onClick={() => setRosterView(t)}
                >
                  {TIER_LABELS[t]} ({laneCounts[t]}<span style={{ opacity: 0.55 }}>/{TIER_SHAPE[t]}</span>)
                </button>
              ))}
              {laneCounts.none > 0 && (
                <button
                  type="button"
                  className={rosterView === 'untiered' ? 'btn small' : 'btn ghost small'}
                  onClick={() => setRosterView('untiered')}
                >
                  No lane ({laneCounts.none})
                </button>
              )}
              <button
                type="button"
                className={rosterView === 'questionnaires' ? 'btn small' : 'btn ghost small'}
                onClick={() => setRosterView('questionnaires')}
              >
                📋 Questionnaire submitted ({stats.questionnaires})
              </button>
              <button
                type="button"
                className={rosterView === 'needs' ? 'btn small' : 'btn ghost small'}
                onClick={() => setRosterView('needs')}
              >
                ◦ Needs questionnaire ({coaches.length - stats.questionnaires})
              </button>
            </div>
          )}

          {(coaches.length === 0 || landingSchool?.tracked) && role !== 'coach' && landingSchool && !landingHidden && !firstQHasLanding && !onRoster(coaches, landingSchool.name) && (() => {
            const link = landingLinkFor(landingSchool, infoForm.sport, athleteGender);
            return (
              <div className="landing-strip">
                <div className="landing-strip-text">
                  <b>{landingSchool.tracked ? `Track ${landingSchool.name}?` : `You found us looking at ${landingSchool.name}.`}</b>
                  {landingSchool.sent
                    ? ' Add it to your list with its questionnaire marked sent.'
                    : landingSchool.tracked
                    ? (link ? ' Add it to your list, and fill out their questionnaire while you\u2019re here.' : ' Add it to your list.')
                    : (link ? ' Start your list with it, and fill out their questionnaire while you\u2019re here.' : ' Start your list with it.')}
                </div>
                <button type="button" className="btn ghost small" onClick={() => addLandingSchool()} disabled={landingBusy}>
                  {landingBusy ? 'Adding…' : `Add ${landingSchool.name}`}
                </button>
                {link && !landingSchool.sent && (
                  <a className="staff-link" href={link.href} {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    {`${link.label} \u2197`}
                  </a>
                )}
                <button type="button" className="landing-strip-x" aria-label="Hide this" onClick={hideLanding}>×</button>
              </div>
            );
          })()}

          {coaches.length === 0 ? (
            <div className="empty">
              <b>No coaches yet</b>
              Add the first program on your list to start tracking outreach.
            </div>
          ) : visibleCoaches.length === 0 ? (
            <div className="empty">
              <b>{rosterView === 'needs' ? 'Every school has its questionnaire in' : 'No questionnaires logged yet'}</b>
              {rosterView === 'needs'
                ? 'Nice. Nothing outstanding on your roster.'
                : 'Log one from the Questionnaires tab, or the 📋 button on a coach.'}
            </div>
          ) : (
            <table className="roster-table">
              <thead>
                <tr>
                  <th>Coach</th>
                  <th>School</th>
                  <th>Lane</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {visibleCoaches.map((c) => {
                  const metAtCamps = camps.filter((camp) => (camp.coach_ids || []).includes(c.id));
                  return (
                  <tr key={c.id}>
                    <td>
                      <div className="name-cell">
                        <div className="jersey">{initials(c.name || '?')}</div>
                        <div>
                          <div className="name-main">{c.name}</div>
                          {c.email ? (
                            <div className="name-sub">{c.email}</div>
                          ) : c.school ? (
                            <a
                              className="name-sub staff-link"
                              href={staffDirectoryFor(c.school, { level: c.level }) || staffSearchFor(c.school, c.sport)}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Find email ↗
                            </a>
                          ) : null}
                          {metAtCamps.length > 0 && (
                            <div className="name-sub">Met at: {metAtCamps.map((camp) => camp.name).join(', ')}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      {c.school}
                      <div className="name-sub">
                        {c.sport || ''} {c.sport && c.level ? '·' : ''} {c.level || ''}
                      </div>
                      {(() => {
                        const team = rosterLinkFor(
                          staffDirectoryFor(c.school, { level: c.level }),
                          sportOfText(c.sport) || sportOfText(profile?.sport),
                          genderOfText(c.sport) || genderOfText(profile?.sport),
                        );
                        return team ? (
                          <a className="name-sub staff-link" href={team} target="_blank" rel="noopener noreferrer" title="Who's on the team now, and how many graduate">
                            Team roster ↗
                          </a>
                        ) : null;
                      })()}
                    </td>
                    <td>
                      <select
                        className={`tier-select tier-${c.tier || 'none'}`}
                        value={c.tier || ''}
                        onChange={(e) => updateTier(c.id, e.target.value || null)}
                      >
                        <option value="">set lane</option>
                        {TIER_OPTIONS.map((t) => (
                          <option key={t} value={t}>
                            {TIER_LABELS[t]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select
                        className={`status-select status-${c.status}`}
                        value={c.status}
                        onChange={(e) => updateStatus(c.id, e.target.value)}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {STATUS_LABELS[s]}
                          </option>
                        ))}
                      </select>
                      {c.status_changed_at &&
                        (() => {
                          const days = Math.floor((Date.now() - new Date(c.status_changed_at).getTime()) / (24 * 60 * 60 * 1000));
                          if (c.status === 'responded') {
                            return <div className="name-sub" style={{ marginTop: 4 }}>Responded {days === 0 ? 'today' : `${days}d ago`}</div>;
                          }
                          if (c.status === 'contacted' || c.status === 'followup') {
                            // Counted from the last time the coach was actually
                            // written to, not from when the status was first set —
                            // an email sent today is not "38d ago".
                            const last = lastContactAt(c) || c.status_changed_at;
                            const since = Math.floor((Date.now() - new Date(last).getTime()) / (24 * 60 * 60 * 1000));
                            const overdue = since >= 14;
                            // The ✉ Emailed line below already says when; only
                            // repeat it here when it needs a nudge.
                            if (!overdue && c.last_emailed_at && last === c.last_emailed_at) return null;
                            return (
                              <div className="name-sub" style={{ marginTop: 4, color: overdue ? 'var(--red)' : undefined }}>
                                {overdue
                                  ? `No reply in ${since}d. Follow up?`
                                  : `${STATUS_LABELS[c.status]} ${since === 0 ? 'today' : `${since}d ago`}`}
                              </div>
                            );
                          }
                          return null;
                        })()}
                      {/* Resend reported this address bounced (supabase/88,
                          2026-12-11). Usually the coach changed jobs; saving a
                          new address clears it. */}
                      {c.email_bounced_at && (
                        <div className="name-sub" style={{ marginTop: 4, color: 'var(--red)', fontWeight: 600 }}>
                          ⚠ Email bounced. This address no longer works; the coach may have moved.{' '}
                          <button
                            type="button"
                            onClick={() => openEditCoach(c)}
                            style={{ background: 'none', border: 0, padding: 0, color: 'inherit', textDecoration: 'underline', font: 'inherit', cursor: 'pointer' }}
                          >
                            Update it
                          </button>
                        </div>
                      )}
                      {c.next_step_on && (() => {
                        const today = dayString(new Date());
                        const soon = dayString(new Date(Date.now() + 7 * 86400000));
                        const tone = c.next_step_on < today ? 'late' : c.next_step_on <= soon ? 'soon' : '';
                        const when = new Date(`${c.next_step_on}T00:00:00`).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          ...(c.next_step_on.slice(0, 4) !== today.slice(0, 4) ? { year: 'numeric' } : {}),
                        });
                        return (
                          <div className={`next-step ${tone}`}>
                            <button type="button" className="next-step-text" onClick={() => openEditCoach(c)} title="Edit the next step">
                              📅 {c.next_step_on === today ? 'Today' : tone === 'late' ? `Was due ${when}` : when}
                              {c.next_step_note ? `: ${c.next_step_note}` : ''}
                            </button>
                            <button type="button" className="next-step-done" onClick={() => saveNextStep(c.id, '', '')} title="Mark this next step done">
                              Done
                            </button>
                          </div>
                        );
                      })()}
                      {/* Outreach + questionnaire on ONE wrapping line, separated
                          by a dot, so the cell reads as a single activity cluster
                          instead of a tall stack of one-fact rows. */}
                      {(() => {
                        const parts = [];
                        if (c.last_emailed_at) {
                          const days = Math.floor((Date.now() - new Date(c.last_emailed_at).getTime()) / (24 * 60 * 60 * 1000));
                          parts.push(<span key="email">✉ Emailed {days === 0 ? 'today' : `${days}d ago`}</span>);
                        }
                        // The link in the email to this coach was opened by a
                        // person (see /api/opened). Hours matter here — "opened
                        // 2h ago" is the moment to follow up.
                        if (c.link_last_opened_at) {
                          const mins = Math.floor((Date.now() - new Date(c.link_last_opened_at).getTime()) / 60000);
                          const ago = mins < 60 ? `${Math.max(mins, 1)}m ago` : mins < 1440 ? `${Math.floor(mins / 60)}h ago` : `${Math.floor(mins / 1440)}d ago`;
                          parts.push(
                            <span key="opened" style={{ color: 'var(--gold-dim)', fontWeight: 600 }} title="The profile link in your email to this coach was opened">
                              👀 Opened your profile {ago}{c.link_open_count > 1 ? ` · ${c.link_open_count} times` : ''}
                            </span>
                          );
                        }
                        if (c.questionnaire_submitted_at) {
                          const days = Math.floor((Date.now() - new Date(c.questionnaire_submitted_at).getTime()) / (24 * 60 * 60 * 1000));
                          parts.push(
                            <span key="q" style={{ color: 'var(--green)' }}>
                              📋 Questionnaire {days === 0 ? 'submitted today' : `submitted ${days}d ago`}
                              {c.questionnaire_url && (
                                <>
                                  {' · '}
                                  <a href={c.questionnaire_url} target="_blank" rel="noopener noreferrer">form</a>
                                </>
                              )}
                            </span>
                          );
                        } else {
                          // Not submitted — always a clickable path. Stored or verified
                          // link opens the real form; otherwise a search fallback, since
                          // we only have verified links for a subset of schools.
                          const stored = c.questionnaire_url;
                          const match = stored ? null : findQuestionnaire(c.school, c.sport);
                          const url = stored || (match && match[5]);
                          if (url) {
                            parts.push(<a key="q" href={url} target="_blank" rel="noopener noreferrer">📋 Fill questionnaire ↗</a>);
                          } else if (c.school) {
                            const q = encodeURIComponent(`${c.school} ${c.sport || ''} recruiting questionnaire`.trim());
                            parts.push(<a key="q" href={`https://www.google.com/search?q=${q}`} target="_blank" rel="noopener noreferrer">📋 Find questionnaire ↗</a>);
                          }
                        }
                        if (!parts.length) return null;
                        return (
                          <div className="name-sub" style={{ marginTop: 4, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '2px 8px' }}>
                            {parts.reduce((acc, el, i) => {
                              if (i > 0) acc.push(<span key={`sep${i}`} style={{ opacity: 0.35 }}>·</span>);
                              acc.push(el);
                              return acc;
                            }, [])}
                          </div>
                        );
                      })()}
                    </td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-btn" title="Compose email" onClick={() => openCompose(c)}>
                          ✉
                        </button>
                        <button className="icon-btn" title="Mark as emailed (sent from elsewhere)" onClick={() => logEmailSent(c.id)}>
                          ✓
                        </button>
                        <button
                          className="icon-btn"
                          title={c.questionnaire_submitted_at ? 'Questionnaire submitted. Click to undo' : 'Mark questionnaire submitted'}
                          style={c.questionnaire_submitted_at ? { color: 'var(--green)' } : undefined}
                          onClick={() => toggleQuestionnaire(c.id)}
                        >
                          📋
                        </button>
                        <button className="icon-btn" title="Edit" onClick={() => openEditCoach(c)}>
                          ✎
                        </button>
                        <button className="icon-btn" title="Delete" onClick={() => deleteCoach(c.id)}>
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </>
      )}

      {/* ---------- FILM ---------- */}
      {currentTab === 'film' && (
        <>
          <div className="panel-head">
            <h2>Film Locker</h2>
            <button className="btn gold" onClick={openAddFilm}>
              + Add Film
            </button>
          </div>
          <FilmLockerNotice film={film} answers={filmAnswers} onAnswers={(now) => setFilmAnswers((old) => mergeAnswers(old, now))} />
          {film.length === 0 ? (
            <div className="empty">
              <b>Your locker is empty</b>
              Add a link to your highlight reel or game film, or upload a file.
            </div>
          ) : (
            <div className="film-grid">
              {film.map((f) => (
                <div className="film-card" key={f.id}>
                  {filmThumb(f)}
                  <div className="film-body">
                    <div className="film-title">{f.is_pinned && <span className="film-pin">Pinned</span>}{f.title}</div>
                    <div className="film-meta">
                      {[f.category === 'full_game' ? 'Full game' : f.category === 'highlight' ? 'Highlights' : '', f.season, f.jersey_number ? `#${f.jersey_number}` : '', f.sport].filter(Boolean).join(' · ')}
                    </div>
                    <div className="film-desc">{f.description || ''}</div>
                    {filmAnswers[f.url] === 'private' && <span className="film-private">Private · coaches can&apos;t open it</span>}
                    <div className="film-foot">
                      {f.url ? (
                        <a className="film-link" href={f.url} target="_blank" rel="noopener noreferrer">
                          Open original ↗
                        </a>
                      ) : (
                        <span className="film-meta">No link yet</span>
                      )}
                      <div className="row-actions">
                        <button className="icon-btn" title="Edit" onClick={() => openEditFilm(f)}>
                          ✎
                        </button>
                        <button className="icon-btn" title="Delete" onClick={() => deleteFilm(f.id)}>
                          ✕
                        </button>
                      </div>
                    </div>
                    <div className="film-share">
                      {f.share_id ? (
                        <>
                          <input readOnly value={`recruitgrid.app/f/${f.share_id}`} onFocus={(e) => e.target.select()} />
                          <div className="film-share-actions">
                            <button className="btn ghost small" onClick={() => copyShareLink(f.share_id)}>
                              Copy link
                            </button>
                            <button className="btn ghost small" onClick={() => removeShareLink(f)}>
                              Turn off
                            </button>
                          </div>
                        </>
                      ) : (
                        <button className="btn ghost small" onClick={() => createShareLink(f)}>
                          Create share link
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ---------- TEMPLATES ---------- */}
      {currentTab === 'templates' && (
        <>
          <div className="panel-head">
            <h2>Email Templates</h2>
            {templatesView === 'emails' && (
              <button className="btn gold" onClick={openAddTemplate}>
                + New Template
              </button>
            )}
          </div>
          <div role="tablist" aria-label="Template type" style={{ display: 'inline-flex', background: 'var(--line)', borderRadius: 8, padding: 3, marginBottom: 16 }}>
            {[['emails', 'Emails'], ['x', 'Replies on X']].map(([id, label]) => (
              <button
                key={id}
                role="tab"
                aria-selected={templatesView === id}
                onClick={() => setTemplatesView(id)}
                style={{ border: 0, borderRadius: 6, padding: '7px 14px', fontSize: 13.5, fontWeight: templatesView === id ? 700 : 500, background: templatesView === id ? '#fff' : 'transparent', color: templatesView === id ? 'var(--ink)' : 'var(--sub)', boxShadow: templatesView === id ? '0 1px 2px rgba(0,0,0,.08)' : 'none', cursor: 'pointer' }}
              >
                {label}
              </button>
            ))}
          </div>
          {templatesView === 'x' && (
            <XReplies
              coaches={coaches}
              phone={infoForm.phone || ''}
              published={published}
              athlete={{
                name: infoForm.name || '',
                gradPos: [infoForm.gradYear, infoForm.position].filter(Boolean).join(' '),
                school: [infoForm.school, [infoForm.schoolCity, infoForm.schoolState].filter(Boolean).join(', ')].filter(Boolean).map((x, i) => (i ? `(${x})` : x)).join(' '),
              }}
              linkFor={profileLinkFor}
              onEmail={openXEmail}
              onRemind={saveNextStep}
              onGoTo={(tab) => goToTab(tab)}
            />
          )}
          <div className="tmpl-list" style={templatesView === 'x' ? { display: 'none' } : undefined}>
            {templates.map((t) => (
              <div className={`tmpl-card${openTemplateId === t.id ? ' open' : ''}`} key={t.id}>
                <div className="tmpl-head">
                  <div className="tmpl-name" style={{ cursor: 'pointer' }} onClick={() => setOpenTemplateId(openTemplateId === t.id ? null : t.id)}>
                    {t.name}
                  </div>
                  <div className="row-actions">
                    <button className="icon-btn" title="Edit" onClick={() => openEditTemplate(t)}>
                      ✎
                    </button>
                    <button className="icon-btn" title="Delete" onClick={() => deleteTemplate(t.id)}>
                      ✕
                    </button>
                  </div>
                </div>
                <div className="tmpl-subject">{t.subject}</div>
                {openTemplateId === t.id && <div className="tmpl-body">{t.body}</div>}

                {useTemplateFor === t.id ? (
                  coachesWithEmail.length === 0 ? (
                    <div className="hint" style={{ marginTop: 10 }}>
                      No coach on your roster has an email yet. Add one from Coach Roster and it
                      will show up here.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 10, flexWrap: 'wrap' }}>
                      <select
                        defaultValue=""
                        onChange={(e) => {
                          const coach = coachesWithEmail.find((c) => c.id === e.target.value);
                          if (!coach) return;
                          setUseTemplateFor(null);
                          openCompose(coach, t.id);
                        }}
                        style={{ maxWidth: 300 }}
                      >
                        <option value="" disabled>
                          Which coach?
                        </option>
                        {coachesWithEmail.map((c) => (
                          <option key={c.id} value={c.id}>
                            {[c.name, c.school].filter(Boolean).join(' · ')}
                          </option>
                        ))}
                      </select>
                      <button type="button" className="btn ghost small" onClick={() => setUseTemplateFor(null)}>
                        Cancel
                      </button>
                    </div>
                  )
                ) : (
                  <button
                    type="button"
                    className="btn ghost small"
                    style={{ marginTop: 10 }}
                    onClick={() => setUseTemplateFor(t.id)}
                  >
                    Write to a coach with this
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* ---------- COLLEGE FINDER ---------- */}
      {/* One tab since Dec 8 2026: the school list everyone browses, with the
          Coach Finder's coach line on each row. The Athlete plans see the
          coach, the address and the date it was read; everyone else sees
          that a row has one, and Add to roster works as it always has. */}
      {currentTab === 'college' && (
        <div className="cf-card">
          {/* Accounts from before Nov 11 have the Coach Finder without a
              plan, so only a plan (or gift) says "Athlete plan". */}
          <div className="cf-eyebrow">
            {cfAllowed ? (isPaid ? 'Athlete plan · Coach Finder on' : 'Coach Finder on') : 'Every program in your sport'}
          </div>
          <h2 className="cf-h">College <span>Finder</span></h2>
          <details className="cf-how">
            <summary>
              {cfSport.coach ? 'From each school’s own staff page, dated.' : 'Collected by hand from each team’s own page.'}{' '}
              <span className="cf-how-link">How this list is made</span>
            </summary>
            <div className="cf-how-body">
              <p>
                <b>Schools.</b>{' '}
                {cfSport.list === 'basketball'
                  ? 'Hand-collected lists for D1, D2, D3, NAIA and JUCO, plus every school whose staff page we have read for basketball. D2 is still partial and conferences change, so confirm on the school’s athletics site before you rely on it in an email.'
                  : cfSport.list === 'dance'
                    ? 'College dance programs with each squad’s own name, so you can search a team name as easily as a school. Collected by hand from official team pages, so it is deepest on D1 and is not complete. Dance has no federal filing to check it against, so confirm on the school’s own page.'
                    : cfSport.list
                      ? 'Every college that reported this sport in the U.S. Department of Education’s 2024 Equity in Athletics filing, plus any school whose staff page lists a coach for it. The filing is self-reported and from 2024, and programs do get cut, so confirm on the school’s athletics site.'
                      : 'Every college whose own staff page lists a coach for this sport with an email address. A school we can’t place in a division shows as NCAA, division not listed.'}
              </p>
              {cfSport.coach && (
                <p>
                  <b>Coach lines.</b> Read from each school’s own staff page, with the date we checked it. One
                  contact per school: the recruiting coordinator when the page lists one, otherwise the head
                  coach, or a program contact when no coach address is published. Coaches change jobs, so
                  check the date. Every coach’s address at a glance is Coach Finder, part of Season Pass and the
                  Athlete plans. On the Free plan, adding a school to your roster puts its verified coach email
                  there, for up to 10 schools. Schools with no address on file never use one of the 10.
                </p>
              )}
            </div>
          </details>

          {cfFree && cfSport.coach && (
            <div className="cf-freenote">
              {cfLocked
                ? <>You’ve used your <b>10 free coach emails</b>. Every school, staff page and roster link stays open, and Season Pass shows every coach’s address here.</>
                : <>Free plan: add a school to your roster and its verified coach email shows there. <b>{cfFreeLeft} of 10</b> coach emails left.</>}
            </div>
          )}

          <div className="cf-panel">
            <div className={`cf-top${cfSport.team ? '' : ' cf-top-two'}`}>
              <label className="cf-lab">
                Search
                <input value={collegeSearch} onChange={(e) => setCollegeSearch(e.target.value)} placeholder="School or conference" />
              </label>
              <label className="cf-lab">
                Sport
                <select value={cfSport.value} onChange={(e) => setCollegeSport(e.target.value)}>
                  {FINDER_SPORTS.map((sp) => (
                    <option key={sp.value} value={sp.value}>{sp.label}</option>
                  ))}
                </select>
              </label>
              {cfSport.team && (
                <label className="cf-lab">
                  Team
                  <select value={cfTeam} onChange={(e) => setCollegeTeam(e.target.value)}>
                    <option value="">Either team</option>
                    <option value="women">Women’s</option>
                    <option value="men">Men’s</option>
                  </select>
                </label>
              )}
            </div>
            <div className="cf-lab">Division</div>
            <div className="cf-chips">
              {divisionChips(cfAllRows).map((d) => {
                const on = collegeDivisions.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    className={`cf-chip${on ? ' on' : ''}`}
                    aria-pressed={on}
                    onClick={() => setCollegeDivisions((cur) => (on ? cur.filter((x) => x !== d) : [...cur, d]))}
                  >
                    {d === 'NCAA' ? 'NCAA, division not listed' : d}
                  </button>
                );
              })}
            </div>
            <div className="cf-lab">
              States{collegePickedStates.length ? <span className="cf-picked"> · {collegePickedStates.length} picked</span> : null}
            </div>
            <div className="cf-chips">
              {collegePickedStates.map((st) => (
                <button
                  key={st}
                  type="button"
                  className="cf-chip on"
                  aria-label={`Remove ${st}`}
                  onClick={() => setCollegePickedStates((cur) => cur.filter((x) => x !== st))}
                >
                  {st} ×
                </button>
              ))}
              {cfStatesHere.some((st) => !collegePickedStates.includes(st)) && (
                <select
                  className="cf-addstate"
                  value=""
                  aria-label="Add a state"
                  onChange={(e) => {
                    const st = e.target.value;
                    if (st) setCollegePickedStates((cur) => (cur.includes(st) ? cur : [...cur, st]));
                  }}
                >
                  <option value="">+ Add state</option>
                  {cfStatesHere.filter((st) => !collegePickedStates.includes(st)).map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="cf-countrow">
            <div className="cf-countline">
              <b className="cf-count">{cfRows.length.toLocaleString('en-US')}</b> {cfRows.length === 1 ? 'program' : 'programs'}
              {cfPickedHere.length > 0 && ` in ${cfPickedHere.join(', ')}`}
              {cfSport.coach && !cfCoachesReady && <span> · loading coach lines…</span>}
              {cfSport.coach && cfCoachesReady && collegeCoaches.status === 'error' && (
                <span>
                  {' '}· coach lines did not load.{' '}
                  <button type="button" className="link-btn" onClick={() => setCollegeCoaches((c) => ({ ...c, key: '' }))}>Try again</button>
                </span>
              )}
              {cfSport.coach && cfCoachesReady && collegeCoaches.status === 'done' && cfWithCoach > 0 && (
                <span> · <b>{cfWithCoach.toLocaleString('en-US')}</b> with a coach address</span>
              )}
            </div>
            <button type="button" className="btn ghost small" onClick={() => setSuggestSchoolOpen(true)}>
              + Suggest a School
            </button>
          </div>

          {cfRows.slice(0, 200).map((r) => {
            const level = FINDER_DIVISIONS.includes(r.division) ? r.division : '';
            const staffPage = r.coach?.sourceUrl || r.staffUrl || staffDirectoryFor(r.school, { state: r.state, level: level || 'D1' });
            const rosterCoach = schoolKeys(r.school).map((k) => cfRosterBySchool.get(k)).find(Boolean) || null;
            const teamRoster = cfSport.coach
              ? rosterLinkFor(r.staffUrl || staffDirectoryFor(r.school, { state: r.state, level: level || 'D1' }), cfSport.coach, coachGender(cfSport, r.coach?.team || cfTeam))
              : '';
            const rowKey = `${r.school}|${r.state}`;
            return (
              <FinderRow
                key={rowKey}
                r={{ ...r, level }}
                mode={cfMode}
                hasTeams={!!cfSport.team}
                team={cfTeam}
                staffPage={cfCoachesReady ? staffPage : ''}
                teamRoster={teamRoster}
                checked={cfChecked}
                rosterCoach={rosterCoach}
                added={collegeAdded[r.school]}
                passOpen={cfPassOpen === rowKey}
                viewCount={cfWithCoach}
                onTogglePass={() => setCfPassOpen((cur) => (cur === rowKey ? null : rowKey))}
                onAdd={(row) => addFinderCoach(row, cfRosterSport, cfSport.coach, cfTeam)}
                onQuickAdd={quickAddCoachFromCollege}
                onGetPass={() => startCheckout('season')}
                onAllPlans={() => setActiveTab('plans')}
              />
            );
          })}
          {cfRows.length > 200 && (
            <div className="hint" style={{ marginTop: 10 }}>
              Showing the first 200 of {cfRows.length.toLocaleString('en-US')}. Pick a state or division to narrow it.
            </div>
          )}
          {cfRows.length === 0 && cfCoachesReady && (
            <div className="hint" style={{ marginTop: 10 }}>No programs match. Try another state or division, or clear the search.</div>
          )}
        </div>
      )}

      {/* ---------- QUESTIONNAIRES ---------- */}
      {currentTab === 'questionnaires' && (
        <>
          <div className="panel-head">
            <h2>Recruiting Questionnaires</h2>
          </div>
          <div className="banner">
            <b>What&apos;s in here:</b> {allQuestionnaires.length}{' '}verified links straight to college prospect
            questionnaires. Filling one out is how most programs add you to their recruiting list, so it&apos;s
            often step one. Fill your details once in <b>My Info → Recruiting Questionnaire</b>, hit Copy, and
            paste into any form here.
          </div>
          <div className="field-row" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', marginBottom: 14 }}>
            <div className="field">
              <label>Search school or state</label>
              <input value={qSearch} onChange={(e) => setQSearch(e.target.value)} placeholder="School or state" />
            </div>
            <div className="field">
              <label>Sport</label>
              <select value={qSport} onChange={(e) => setQSport(e.target.value)}>
                <option value="all">All sports</option>
                {qSports.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>State</label>
              <select value={qState} onChange={(e) => setQState(e.target.value)}>
                <option value="all">All states</option>
                {qStates.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Division</label>
              <select value={qLevel} onChange={(e) => setQLevel(e.target.value)}>
                <option value="all">All divisions</option>
                {qLevels.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Team</label>
              <select value={qGender} onChange={(e) => setQGender(e.target.value)}>
                <option value="all">Boys &amp; girls</option>
                <option value="Men">Boys</option>
                <option value="Women">Girls</option>
              </select>
            </div>
          </div>
          <QuestionnaireKit fields={questionnaireFields()} onCopyAll={copyQuestionnaire} copiedAll={questionnaireCopied} title="Your answers, one tap each" />
          <div className="panel-head" style={{ marginBottom: 10 }}>
            <div className="hint" style={{ marginBottom: 0 }}>{questionnaireResults.length} questionnaires</div>
          </div>
          {questionnaireResults.length === 0 ? (
            <div className="empty"><b>No questionnaires match</b>Try a different state or division.</div>
          ) : (
            questionnaireResults.slice(0, 200).map((row) => {
              const [school, st, level, gender, sport, url] = row;
              // One link can be several rows (one form, every sport), so the
              // row is what is asked about, not the link.
              const rowKey = `${school}|${gender}|${sport}|${url}`;
              const team = gender === 'Both' ? 'Boys & girls' : gender === 'Men' ? 'Boys' : gender === 'Women' ? 'Girls' : '';
              // Athlete-added rows have blank state/gender — only show the parts we have.
              const meta = [qSport === 'all' ? sport : '', st, level, team].filter(Boolean).join(' · ');
              const mine = myQuestionnaireUrls.has(url);
              return (
                <div key={rowKey} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
                  <div>
                    <span style={{ fontWeight: 700, fontSize: 14 }}>{school}</span>{' '}
                    {meta && <span className="merge-tag">{meta}</span>}
                    {mine && <span className="merge-tag" style={{ background: 'rgba(63,122,78,0.12)', color: 'var(--green)', marginLeft: 6 }}>Yours</span>}
                  </div>
                  {qDoneUrls.has(url) ? (
                    <span className="name-sub" style={{ color: 'var(--green)', whiteSpace: 'nowrap' }}>✓ In your roster</span>
                  ) : qConfirmRow === rowKey ? (
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', whiteSpace: 'nowrap' }}>
                      <span className="name-sub">Filled it out?</span>
                      <button className="btn gold small" onClick={() => { addQuestionnaireToRoster(row); setQConfirmRow(null); }}>
                        Yes, track it
                      </button>
                      <button className="btn ghost small" onClick={() => setQConfirmRow(null)}>
                        Not yet
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      <button
                        className="btn ghost small"
                        style={{ whiteSpace: 'nowrap' }}
                        onClick={() => copyQuestionnaireLink(row)}
                        title="A link to your profile with this school's own code. Paste it in the form's website or film field, and you'll see when this school opens it"
                      >
                        {qLinkCopied === school ? 'Copied ✓' : 'Copy profile link'}
                      </button>
                      <button className="btn ghost small" style={{ whiteSpace: 'nowrap' }} onClick={() => openQuestionnaire(url, rowKey)}>
                        Open form ↗
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
          {questionnaireResults.length > 200 && (
            <div className="hint" style={{ marginTop: 10 }}>Showing the first 200. Narrow your search to see more.</div>
          )}
        </>
      )}

      {/* ---------- CAMPS ---------- */}
      {currentTab === 'camps' && (
        <>
          {needsSportPick && (
            <div className="migrate-prompt" style={{ marginBottom: 18, borderColor: 'var(--gold)' }}>
              <h2 style={{ fontSize: 17, marginBottom: 4 }}>Which sport are you recruiting for?</h2>
              <div className="hint" style={{ marginBottom: 12 }}>
                We&apos;ll put those camps first: here, in the questionnaire finder, and in the weekly
                email. Nothing is hidden, and you can change it any time.
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {catalogSports.map((sp) => (
                  <button key={sp} type="button" className="btn ghost small" onClick={() => pickSport(sp)}>
                    {SPORT_LABELS[sp] || sp}
                  </button>
                ))}
                <button
                  type="button"
                  className="btn ghost small"
                  style={{ color: 'var(--sub)' }}
                  onClick={() => setSportPickDismissed(true)}
                >
                  Show me everything
                </button>
              </div>
            </div>
          )}
          <div className="panel-head">
            <h2>Camps &amp; Showcases</h2>
            <button className="btn gold" onClick={openAddCamp}>
              + Add Camp
            </button>
          </div>

          {/* On your list: the schools already on the roster, joined to where
              their coaches will be. Shown first because it is the one answer
              no catalogue gives on its own. */}
          <div className="on-list">
            <div className="on-list-head">
              <h3>On your list</h3>
              {onListUntracked.length > 0 && (
                <span className="hint" style={{ marginBottom: 0 }}>
                  {onListUntracked.length} not tracked yet
                </span>
              )}
            </div>
            {listSchoolCount === 0 ? (
              <>
                <div className="hint" style={{ marginBottom: 10 }}>
                  Add the schools you&apos;re interested in, and this shows which ones have a camp coming up or
                  will have a coach at a showcase, so you know where to be seen by the programs you want.
                </div>
                <button type="button" className="btn small" onClick={() => setActiveTab('roster')}>
                  Add a school →
                </button>
              </>
            ) : onListUntracked.length === 0 && onListEvents.length > 0 ? (
              <div className="hint" style={{ marginBottom: 0 }}>
                You&apos;re tracking every upcoming camp and showcase at the schools on your list. They&apos;re below,
                marked <b>On your list</b>. New ones will show up here.
              </div>
            ) : onListEvents.length === 0 ? (
              <div className="hint" style={{ marginBottom: 0 }}>
                None of the {listSchoolCount} school{listSchoolCount === 1 ? '' : 's'}{' '}on your list has a camp or
                showcase posted right now. Most summer camps go up January through April. They&apos;ll appear here
                as they do.
              </div>
            ) : (
              <>
                {onListUntracked.slice(0, 8).map(({ camp: c, kind, schools }) => {
                  const tracked = trackedCampIds.has(c.id);
                  const when = c.date
                    ? new Date(c.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
                    : 'Date TBD';
                  return (
                    <div className="on-list-row" key={c.id}>
                      <div className="on-list-main">
                        <div className="camp-meta">
                          {[when, [c.city, c.state].filter(Boolean).join(', ') || null, kind === 'showcase' ? 'Showcase' : 'College camp']
                            .filter(Boolean)
                            .join(' · ')}
                        </div>
                        <div className="camp-name">{[c.school, c.camp_name].filter(Boolean).join(' · ')}</div>
                        <div className="name-sub">
                          {kind === 'showcase' ? 'From your list: ' : 'Your school: '}
                          {schools.map((sc, i) => (
                            <span key={sc.name}>
                              {i > 0 && ', '}
                              <b>{sc.name}</b>
                              {sc.tier && TIER_LABELS[sc.tier] ? <span className={`tier-tag tier-${sc.tier}`}>{TIER_LABELS[sc.tier]}</span> : null}
                            </span>
                          ))}
                        </div>
                        {!isFreeTier && c.source_url && (
                          <a className="film-link" href={c.source_url} target="_blank" rel="noopener noreferrer">
                            {kind === 'showcase' ? 'Event page ↗' : 'Registration ↗'}
                          </a>
                        )}
                      </div>
                      {!isFreeTier && (
                        <button
                          className={tracked ? 'btn ghost small' : 'btn gold small'}
                          disabled={tracked}
                          onClick={() => trackSharedCamp(c)}
                        >
                          {tracked ? 'Tracking ✓' : '+ Track'}
                        </button>
                      )}
                    </div>
                  );
                })}
                {onListUntracked.length > 8 && (
                  <div className="hint" style={{ marginTop: 8, marginBottom: 0 }}>
                    + {onListUntracked.length - 8} more further out.
                  </div>
                )}
                {isFreeTier && (
                  <div className="on-list-upsell">
                    <span>Cost, registration links and tracking for these are in the paid plan.</span>
                    <button type="button" className="btn gold small" onClick={() => setActiveTab('plans')}>
                      See plans →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
          <div className="field-row" style={{ gridTemplateColumns: '2fr 1fr 1fr', marginBottom: 14 }}>
            <div className="field">
              <label>Search</label>
              <input value={campSearch} onChange={(e) => setCampSearch(e.target.value)} placeholder="Name, city, state..." />
            </div>
            <div className="field">
              <label>Status</label>
              <select value={campStatusFilter} onChange={(e) => setCampStatusFilter(e.target.value)}>
                <option value="">All statuses</option>
                {CAMP_STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s[0].toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Type</label>
              <select value={campTypeFilter} onChange={(e) => setCampTypeFilter(e.target.value)}>
                <option value="">All types</option>
                {CAMP_TYPE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {campResults.length === 0 ? (
            <div className="empty">
              <b>No camps match</b>
              Try a different search or add one directly.
            </div>
          ) : (
            campResults.map((c) => (
              <div className="camp-card" key={c.id}>
                <div className="camp-head">
                  <div>
                    <div className="camp-name">{c.name}</div>
                    <div className="camp-meta">
                      {c.type} {c.location ? `· ${c.location}` : ''} {c.dates ? `· ${c.dates}` : ''}
                    </div>
                    {c.camp_id && onListByCampId.has(c.camp_id) && (
                      <div className="name-sub" style={{ marginTop: 4 }}>
                        On your list:{' '}
                        {onListByCampId.get(c.camp_id).map((sc, i) => (
                          <span key={sc.name}>
                            {i > 0 && ', '}
                            <b>{sc.name}</b>
                            {sc.tier && TIER_LABELS[sc.tier] ? <span className={`tier-tag tier-${sc.tier}`}>{TIER_LABELS[sc.tier]}</span> : null}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="row-actions">
                    <select className={`status-select status-${c.status}`} value={c.status} onChange={(e) => updateCampStatus(c.id, e.target.value)}>
                      {CAMP_STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s[0].toUpperCase() + s.slice(1)}
                        </option>
                      ))}
                    </select>
                    <button className="icon-btn" title="Edit" onClick={() => openEditCamp(c)}>
                      ✎
                    </button>
                    <button className="icon-btn" title="Delete" onClick={() => deleteCamp(c.id)}>
                      ✕
                    </button>
                  </div>
                </div>
                {c.recap && (
                  <div style={{ marginTop: 8, paddingLeft: 10, borderLeft: '3px solid var(--gold)' }}>
                    <div style={{ fontSize: 11.5, letterSpacing: '.5px', textTransform: 'uppercase', color: 'var(--sub)', marginBottom: 2 }}>
                      How it went
                    </div>
                    <div style={{ fontSize: 13.5, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{c.recap}</div>
                  </div>
                )}
                {c.url && (
                  <a className="film-link" href={c.url} target="_blank" rel="noopener noreferrer">
                    Registration link ↗
                  </a>
                )}
                {c.notes && <div className="name-sub" style={{ marginTop: 6 }}>{c.notes}</div>}
                {c.camp_date && c.camp_date >= localToday() && (
                  <label className="camp-on-profile">
                    <input type="checkbox" checked={!!c.show_on_profile} onChange={(e) => toggleCampOnProfile(c.id, e.target.checked)} />
                    <span>Show on my profile under Where to watch{published ? '' : ' (once it’s published)'}</span>
                  </label>
                )}
                {(c.coach_ids || []).length > 0 && (
                  <div className="name-sub" style={{ marginTop: 6 }}>
                    <b>Coaches:</b>{' '}
                    {c.coach_ids
                      .map((id) => coaches.find((co) => co.id === id)?.name)
                      .filter(Boolean)
                      .join(', ')}
                  </div>
                )}
              </div>
            ))
          )}

          <div className="panel-head" style={{ marginTop: 30 }}>
            <h2>Browse All Camps</h2>
            <span className="hint" style={{ marginBottom: 0 }}>
              {sharedCamps.length} upcoming camps · updated monthly
            </span>
          </div>

          {/* Free accounts browse every camp (Dec 19, 2026). Price, eligibility
              and the sign-up link stay with the paid plans: see campPassLock. */}
          <>
          <div className="hint" style={{ marginBottom: 12 }}>
            The shared list everyone sees. Add one to track it above with your own status and notes.
          </div>
          <div className="field" style={{ marginBottom: 12 }}>
            <input
              value={catalogSearch}
              onChange={(e) => setCatalogSearch(e.target.value)}
              placeholder="Search by school, city, state, or division..."
            />
          </div>
          {/* Sport and division are dropdowns rather than button rows: with
              seven sports and six division levels, buttons wrapped to three
              lines on a phone. Gender stays as buttons below. Three clear
              toggles read faster than a select. */}
          <div className="field-row" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', marginBottom: 10 }}>
            {catalogSports.length > 1 && (
              <div className="field">
                <label>Sport</label>
                <select value={catalogSport} onChange={(e) => setCatalogSport(e.target.value)}>
                  <option value="all">All sports</option>
                  {catalogSports.map((s) => (
                    <option key={s} value={s}>
                      {SPORT_LABELS[s] || s}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="field">
              <label>State</label>
              <select value={catalogState} onChange={(e) => setCatalogState(e.target.value)}>
                <option value="all">All states</option>
                {catalogStates.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Division</label>
              <select value={catalogDivision} onChange={(e) => setCatalogDivision(e.target.value)}>
                <option value="all">All divisions</option>
                {DIVISION_FILTERS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
            {[
              ['all', 'Boys & girls'],
              // Labels say Boys/Girls because the athletes browsing are in high
              // school. The stored values stay men/women: they're internal,
              // never shown, and renaming them would mean another migration
              // against live data for no user-visible gain.
              ['men', 'Boys'],
              ['women', 'Girls'],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                className={catalogGender === val ? 'btn small' : 'btn ghost small'}
                onClick={() => setCatalogGender(val)}
              >
                {label}
              </button>
            ))}
          </div>
          {catalogResults.length === 0 ? (
            <div className="empty">
              <b>No college camps match</b>
              {sharedCamps.length === 0
                ? 'The shared camp list is empty.'
                : showcaseResults.length
                  ? 'There are showcases below that match.'
                  : 'Try a different search, or switch the filter above.'}
            </div>
          ) : (
            catalogResults.slice(0, 60).map((c) => {
              const tracked = trackedCampIds.has(c.id);
              return (
                <div className="camp-card" key={c.id}>
                  <div className="camp-head">
                    <div>
                      <div className="camp-name">{[c.school, c.camp_name].filter(Boolean).join(' · ')}</div>
                      <div className="camp-meta">
                        {[
                          c.date ? new Date(c.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : null,
                          [c.city, c.state].filter(Boolean).join(', ') || null,
                          c.division,
                          !isFreeTier && c.cost != null ? `$${c.cost}` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                    </div>
                    <button
                      className={tracked ? 'btn ghost small' : 'btn gold small'}
                      disabled={tracked}
                      onClick={() => trackSharedCamp(c)}
                    >
                      {tracked ? 'Tracking ✓' : '+ Track'}
                    </button>
                  </div>
                  {isFreeTier ? (
                    campPassLock(c.id)
                  ) : (
                    <>
                      {c.eligibility && <div className="name-sub">Eligibility: {c.eligibility}</div>}
                      {c.source_url && (
                        <a className="film-link" href={c.source_url} target="_blank" rel="noopener noreferrer">
                          Registration ↗
                        </a>
                      )}
                    </>
                  )}
                </div>
              );
            })
          )}
          {catalogResults.length > 60 && (
            <div className="hint" style={{ marginTop: 10 }}>
              Showing the first 60. Narrow your search to see more.
            </div>
          )}

          {showcaseResults.length > 0 && (
            <>
              <div className="panel-head" style={{ marginTop: 30 }}>
                <h2>Showcases</h2>
                <span className="hint" style={{ marginBottom: 0 }}>
                  {showcaseResults.length} matching
                </span>
              </div>
              <div className="hint" style={{ marginBottom: 12 }}>
                Run by an events company, not by one college. Several programs send a coach, so each one gets a
                short look rather than a long one. Only listed when the event names the programs attending, 
                check them against your own list before paying, and count travel in the cost.
              </div>
              {showcaseResults.slice(0, 60).map((c) => {
                const tracked = trackedCampIds.has(c.id);
                const programs = namedPrograms(c);
                return (
                  <div className="camp-card" key={c.id}>
                    <div className="camp-head">
                      <div>
                        <div className="camp-name">{[c.school, c.camp_name].filter(Boolean).join(' · ')}</div>
                        <div className="camp-meta">
                          {[
                            c.date ? new Date(c.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : null,
                            [c.city, c.state].filter(Boolean).join(', ') || null,
                            !isFreeTier && c.cost != null ? `$${c.cost}` : null,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </div>
                      </div>
                      <button
                        className={tracked ? 'btn ghost small' : 'btn gold small'}
                        disabled={tracked}
                        onClick={() => trackSharedCamp(c)}
                      >
                        {tracked ? 'Tracking ✓' : '+ Track'}
                      </button>
                    </div>
                    <div className="name-sub">
                      <b>{programs.length} program{programs.length === 1 ? '' : 's'} attending:</b> {programs.join(', ')}
                    </div>
                    {isFreeTier ? (
                      campPassLock(c.id)
                    ) : (
                      <>
                        {c.eligibility && <div className="name-sub">{c.eligibility}</div>}
                        {c.source_url && (
                          <a className="film-link" href={c.source_url} target="_blank" rel="noopener noreferrer">
                            Event page ↗
                          </a>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
              {showcaseResults.length > 60 && (
                <div className="hint" style={{ marginTop: 10 }}>
                  Showing the first 60. Narrow your search to see more.
                </div>
              )}
            </>
          )}
          </>
        </>
      )}

      {/* ---------- MY INFO ---------- */}
      {currentTab === 'myinfo' && (
        <>
          <div className="panel-head">
            <h2>My Info</h2>
          </div>



          {committedCoaches.length > 0 && (
            <div className="migrate-prompt" style={{ marginBottom: 20, textAlign: 'center', borderColor: 'var(--gold)' }}>
              <h2 style={{ fontSize: 20 }}>
                🎉 Committed to {committedCoaches.map((c) => c.school || c.name).join(', ')}!
              </h2>
              <div className="hint">Congratulations. That&apos;s the whole point of all this work.</div>
            </div>
          )}

          {!role && (
            <div className="migrate-prompt" style={{ marginBottom: 20 }}>
              <h2 style={{ fontSize: 16 }}>Are you an athlete or a club/team coach?</h2>
              <div className="hint" style={{ marginBottom: 12 }}>
                This just changes which fields show up below. You can change it later.
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn gold" onClick={() => chooseRole('athlete')}>
                  I&apos;m an athlete
                </button>
                <button type="button" className="btn ghost" onClick={() => chooseRole('coach')}>
                  I&apos;m a club/team coach
                </button>
              </div>
            </div>
          )}

          {role === 'coach' && (
            <div className="migrate-prompt" style={{ marginBottom: 20 }}>
              <h2 style={{ fontSize: 16 }}>Your Team</h2>
              {team ? (
                <>
                  <div className="hint" style={{ marginBottom: 10 }}>
                    <b>{team.name}</b> · {teamMembers.length} of {teamLimit} athletes
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                    <input readOnly value={team.invite_code} style={{ maxWidth: 160 }} />
                    <button type="button" className="btn ghost small" onClick={copyInviteCode}>
                      Copy invite code
                    </button>
                  </div>
                </>
              ) : (
                <div className="hint" style={{ marginBottom: 10 }}>
                  You haven&apos;t created a team yet. Set one up to get an invite code for your athletes.
                </div>
              )}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={team ? 'btn ghost small' : 'btn gold small'}
                  onClick={() => setActiveTab('team')}
                >
                  {team ? 'Manage team →' : 'Set up my team →'}
                </button>
                <button type="button" className="btn ghost small" onClick={() => chooseRole('athlete')}>
                  Actually, I&apos;m an athlete
                </button>
              </div>
            </div>
          )}

          <div id="your-details" className="field">
            <label>Profile photo</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              {avatarUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatarUrl} alt="" style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover' }} />
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minWidth: 0 }}>
                <input type="file" accept="image/*" onChange={uploadAvatar} />
                {avatarUrl && (
                  <button type="button" className="btn ghost small" style={{ alignSelf: 'flex-start' }} onClick={() => setCropSrc(avatarUrl)}>
                    Adjust current photo
                  </button>
                )}
              </div>
            </div>
            <div className="hint" style={{ marginTop: 6 }}>
              {avatarStatus || 'Shown on your published profile page. You can drag and zoom to center your face.'}
            </div>
            {cropSrc && <PhotoCropper src={cropSrc} onCancel={closeCropper} onSave={saveCroppedAvatar} />}
          </div>

          <form onSubmit={saveInfo}>
            <div className="field-row">
              <div className="field">
                <label>Your name</label>
                <input value={infoForm.name} onChange={(e) => setInfoForm({ ...infoForm, name: e.target.value })} />
              </div>
              <div className="field">
                <label>{role === 'coach' ? 'Sport you coach' : 'Your sport'}</label>
                <input value={infoForm.sport} onChange={(e) => setInfoForm({ ...infoForm, sport: e.target.value })} />
              </div>
            </div>
            <div className="field-row">
              {role !== 'coach' && (
                <div className="field">
                  <label>Graduation year</label>
                  <input value={infoForm.gradYear} onChange={(e) => setInfoForm({ ...infoForm, gradYear: e.target.value })} />
                </div>
              )}
              <div className="field">
                <label>Your email</label>
                <input type="email" value={infoForm.email} onChange={(e) => setInfoForm({ ...infoForm, email: e.target.value })} />
              </div>
            </div>
            {/* The address coaches reply to (Dec 11 2026). School accounts can
                filter outside mail and usually close at graduation, so a coach's
                reply may never arrive. A note only; saving still works. */}
            {role !== 'coach' && looksLikeSchoolEmail(infoForm.email || user?.email) && (
              <div className="hint" style={{ marginTop: -6, marginBottom: 12 }}>
                Coaches will reply to this email. School emails can block outside mail and usually end at graduation, so a personal email is safer.
              </div>
            )}
            {role !== 'coach' && (
              <div className="field">
                <label>Your phone</label>
                <input
                  type="tel"
                  autoComplete="tel"
                  placeholder="(702) 555-0123"
                  value={infoForm.phone}
                  onChange={(e) => setInfoForm({ ...infoForm, phone: e.target.value })}
                />
                <div className="hint" style={{ marginTop: 6, marginBottom: 0 }}>
                  Added under your name at the bottom of emails you write in RecruitGrid, so a coach can call or text.
                  Not shown on your profile page unless you tick the box.
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, textTransform: 'none', fontSize: 12.5, letterSpacing: 0, color: 'var(--sub)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    style={{ width: 'auto' }}
                    checked={infoForm.showPhone}
                    onChange={(e) => setInfoForm({ ...infoForm, showPhone: e.target.checked })}
                  />
                  <span>Also show my phone on my public profile</span>
                </label>
                {infoForm.showPhone && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12.5, color: 'var(--sub)' }}>
                      <span>Whose number is it?</span>
                      <select
                        style={{ width: 'auto' }}
                        value={infoForm.phoneLabel || ''}
                        onChange={(e) => setInfoForm({ ...infoForm, phoneLabel: e.target.value })}
                      >
                        <option value="">No label</option>
                        <option value="athlete">Athlete</option>
                        <option value="parent">Parent</option>
                        <option value="coach">Coach</option>
                      </select>
                    </div>
                    <div className="hint hint-sm" style={{ marginTop: 6, marginBottom: 0 }}>
                      Profile links often end up in social media bios, where anyone can open them. Only show a
                      number you&apos;re comfortable being public. A parent&apos;s number is a common choice.
                    </div>
                  </div>
                )}
              </div>
            )}
            <div className="field-row">
              <div className="field">
                <label>{role === 'coach' ? 'Club / organization name' : 'High school'}</label>
                <input value={infoForm.school} onChange={(e) => setInfoForm({ ...infoForm, school: e.target.value })} />
              </div>
              {role !== 'coach' && (
                <div className="field-row" style={{ gridTemplateColumns: '2fr 1fr' }}>
                  <div className="field">
                    <label>City</label>
                    <input value={infoForm.schoolCity} onChange={(e) => setInfoForm({ ...infoForm, schoolCity: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>State</label>
                    <input value={infoForm.schoolState} onChange={(e) => setInfoForm({ ...infoForm, schoolState: e.target.value })} placeholder="e.g. TX" />
                  </div>
                </div>
              )}
            </div>
            {role !== 'coach' && (
              <>
                <details open={hasAthleteDetails} style={SECTION_STYLE}>
                  <summary style={SUMMARY_STYLE}>
                    Athlete details<span style={SUMMARY_HINT}>position · height · GPA · NCAA ID</span>
                  </summary>
                  <div style={{ paddingBottom: 14 }}>
                <div className="field-row" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
                  <div className="field">
                    <label>Position</label>
                    <input value={infoForm.position} onChange={(e) => setInfoForm({ ...infoForm, position: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>Height</label>
                    <input value={infoForm.height} onChange={(e) => setInfoForm({ ...infoForm, height: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>GPA</label>
                    <input value={infoForm.gpa} onChange={(e) => setInfoForm({ ...infoForm, gpa: e.target.value })} />
                  </div>
                </div>
                <div className="field">
                  <label>NCAA Eligibility Center ID</label>
                  <input value={infoForm.ncaaId} onChange={(e) => setInfoForm({ ...infoForm, ncaaId: e.target.value })} />
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, textTransform: 'none', fontSize: 12.5, letterSpacing: 0, color: 'var(--sub)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      style={{ width: 'auto' }}
                      checked={infoForm.showNcaaPublicly}
                      onChange={(e) => setInfoForm({ ...infoForm, showNcaaPublicly: e.target.checked })}
                    />
                    <span>Also show my NCAA ID on my public profile</span>
                  </label>
                </div>
                  </div>
                </details>
                <details open={hasPublicProfile} style={SECTION_STYLE}>
                  <summary style={SUMMARY_STYLE}>
                    Public profile<span style={SUMMARY_HINT}>bio · Instagram · X · Facebook</span>
                  </summary>
                  <div style={{ paddingBottom: 14 }}>
                <div className="field-row" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
                  <div className="field">
                    <label>Instagram</label>
                    <input value={infoForm.instagram} onChange={(e) => setInfoForm({ ...infoForm, instagram: e.target.value })} placeholder="@handle" />
                  </div>
                  <div className="field">
                    <label>X / Twitter</label>
                    <input value={infoForm.twitter} onChange={(e) => setInfoForm({ ...infoForm, twitter: e.target.value })} placeholder="@handle" />
                  </div>
                  <div className="field">
                    <label>Facebook</label>
                    <input value={infoForm.facebook} onChange={(e) => setInfoForm({ ...infoForm, facebook: e.target.value })} placeholder="Profile or page name" />
                  </div>
                </div>
                <div className="field">
                  <label>Public bio</label>
                  {/* Dec 19 2026: concrete questions instead of a blank box, so a
                      bio says something a coach can't read off the stats, in the
                      athlete's own voice. No generated text on purpose. */}
                  <div className="hint hint-sm" style={{ marginTop: 0, marginBottom: 6 }}>
                    Two or three plain sentences. Answer these in your own words: What&apos;s your role on the team?
                    What&apos;s one part of your game you&apos;re working on right now? What do you want to study?
                  </div>
                  <textarea
                    value={infoForm.bio}
                    onChange={(e) => setInfoForm({ ...infoForm, bio: e.target.value })}
                    placeholder="e.g. I'm the starting point guard and I run our press break. This season I'm working on finishing with my left hand. I want to study nursing."
                  />
                </div>
                  </div>
                </details>
              </>
            )}

            {/* Its own section, directly above the questionnaire: as a card at
                the bottom of the tab it sat below the fold and went unnoticed. */}
            {role !== 'coach' && (
              <details id="schedule" open style={SECTION_STYLE}>
                <summary style={SUMMARY_STYLE}>
                  Where to watch<span style={SUMMARY_HINT}>upcoming games, tournaments &amp; showcases</span>
                </summary>
                <div style={{ paddingBottom: 14 }}>
                  <div className="hint" style={{ marginBottom: 12 }}>
                    These show on your public profile, above your film. A coach who likes your film wants to
                    know where to watch you next. This answers it without them having to write and ask. Past
                    dates drop off on their own.
                  </div>
                  {upcomingEvents.length === 0 ? (
                    <div className="hint" style={{ marginBottom: 12 }}>Nothing listed yet. Two or three dates is enough.</div>
                  ) : (
                    <div className="schedule-list" style={{ marginBottom: 12 }}>
                      {upcomingEvents.map((ev) => (
                        <div className="schedule-item" key={ev.id}>
                          <div className="schedule-when">{eventLabel(ev)}</div>
                          <div>
                            <div className="schedule-what">{ev.title}</div>
                            <div className="hint" style={{ fontSize: 12.5 }}>
                              {[EVENT_KINDS.find(([k]) => k === ev.kind)?.[1], ev.location, ev.time_note].filter(Boolean).join(' · ')}
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button type="button" className="btn ghost small" onClick={() => openEditEvent(ev)}>Edit</button>
                            <button type="button" className="btn ghost small" onClick={() => deleteEvent(ev)}>Remove</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <button type="button" className="btn ghost small" onClick={openAddEvent}>+ Add a date</button>
                  {/* supabase/87: 'cities' hides times, courts and notes from the
                      public page (and the public API); coaches get an email button. */}
                  <div className="field" style={{ marginTop: 14, marginBottom: 0 }}>
                    <label>What coaches see on your profile</label>
                    <div className="sched-choice">
                      {[
                        ['cities', 'Dates and cities', 'Date, event and city. Times and courts stay private, with an Email for game times button.'],
                        ['full', 'Full details', 'Also shows times, courts and your notes.'],
                      ].map(([v, t, d]) => (
                        <label key={v} className={infoForm.scheduleDetail === v ? 'on' : ''}>
                          <input
                            type="radio"
                            name="schedule-detail"
                            checked={infoForm.scheduleDetail === v}
                            onChange={() => setInfoForm({ ...infoForm, scheduleDetail: v })}
                          />
                          <span><b>{t}</b><span>{d}</span></span>
                        </label>
                      ))}
                    </div>
                    <div className="hint" style={{ fontSize: 12.5, marginTop: 6 }}>Press Save Info below to keep your choice.</div>
                  </div>
                  {pastEventCount > 0 && (
                    <div className="hint" style={{ marginTop: 10, fontSize: 12.5 }}>
                      {pastEventCount} past {pastEventCount === 1 ? 'date is' : 'dates are'} kept here but hidden from your public profile.
                    </div>
                  )}
                </div>
              </details>
            )}

            {role !== 'coach' && (
              <details id="questionnaire" open={hasQuestionnaireDetails} style={SECTION_STYLE}>
                <summary style={SUMMARY_STYLE}>
                  Recruiting questionnaire<span style={SUMMARY_HINT}>the extra details schools ask for</span>
                </summary>
                <div className="hint" style={{ marginBottom: 14 }}>
                  Fill this once: the details every college&apos;s prospect form asks for. Then hit
                  Copy and paste it into any school&apos;s questionnaire instead of retyping it each time.
                </div>
                <div className="field-row">
                  <div className="field">
                    <label>Weight</label>
                    <input value={infoForm.weight} onChange={(e) => setInfoForm({ ...infoForm, weight: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>Jersey number</label>
                    <input value={infoForm.jerseyNumber} onChange={(e) => setInfoForm({ ...infoForm, jerseyNumber: e.target.value })} />
                  </div>
                </div>
                <div className="field-row">
                  <div className="field">
                    <label>SAT / ACT</label>
                    <input value={infoForm.testScores} onChange={(e) => setInfoForm({ ...infoForm, testScores: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>Intended major</label>
                    <input value={infoForm.intendedMajor} onChange={(e) => setInfoForm({ ...infoForm, intendedMajor: e.target.value })} />
                  </div>
                </div>
                <div className="field-row">
                  <div className="field">
                    <label>Club / AAU team</label>
                    <input value={infoForm.clubTeam} onChange={(e) => setInfoForm({ ...infoForm, clubTeam: e.target.value })} />
                    {/* Team name only (supabase/87). The coach fields never go public. */}
                    <label style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 6, textTransform: 'none', letterSpacing: 0, fontSize: 13 }}>
                      <input type="checkbox" checked={!!infoForm.showClubTeam} onChange={(e) => setInfoForm({ ...infoForm, showClubTeam: e.target.checked })} style={{ width: 'auto' }} />
                      Show my club team on my public profile
                    </label>
                  </div>
                  <div className="field">
                    <label>Club / AAU coach (name &amp; contact)</label>
                    <input value={infoForm.clubCoach} onChange={(e) => setInfoForm({ ...infoForm, clubCoach: e.target.value })} />
                  </div>
                </div>
                {/* Its own field since Dec 10 2026 (supabase/86): families were
                    putting both coaches in the club boxes. */}
                <div className="field-row">
                  <div className="field">
                    <label>High school coach (name &amp; contact)</label>
                    <input value={infoForm.hsCoach} onChange={(e) => setInfoForm({ ...infoForm, hsCoach: e.target.value })} />
                  </div>
                  <div className="field" aria-hidden="true" />
                </div>
                <ReferencesEditor
                  refs={infoForm.coachRefs || []}
                  show={infoForm.showCoachRefs}
                  oldNotes={[
                    { label: 'High school coach', text: infoForm.hsCoach },
                    { label: 'Club coach', text: infoForm.clubCoach },
                  ]}
                  onChange={(coachRefs) => setInfoForm({ ...infoForm, coachRefs })}
                  onShowChange={(showCoachRefs) => setInfoForm({ ...infoForm, showCoachRefs })}
                />
                {(() => {
                  const fields = fieldsForSport(infoForm.sport);
                  if (!fields) return null;
                  const setStat = (k, v) =>
                    setInfoForm({ ...infoForm, stats: { ...(infoForm.stats || {}), [k]: v } });
                  const isTrack = sportKey(infoForm.sport) === 'track';
                  const preview = statLine(infoForm.sport, infoForm.stats);
                  return (
                    <div className="field">
                      <label>Season stats <span className="muted-note">(all optional)</span></label>
                      <div className="stat-grid">
                        {isTrack
                          ? TRACK_PAIRS.map(([ek, mk], i) => (
                              <div className="stat-pair" key={ek}>
                                <input
                                  placeholder={i === 0 ? 'Event (400m)' : 'Second event'}
                                  value={(infoForm.stats || {})[ek] || ''}
                                  onChange={(e) => setStat(ek, e.target.value)}
                                />
                                <input
                                  placeholder={i === 0 ? 'Best (49.31)' : 'Best'}
                                  value={(infoForm.stats || {})[mk] || ''}
                                  onChange={(e) => setStat(mk, e.target.value)}
                                />
                              </div>
                            ))
                          : fields.map((f) => (
                              <div className="stat-cell" key={f.key}>
                                <input
                                  placeholder={f.placeholder}
                                  value={(infoForm.stats || {})[f.key] || ''}
                                  onChange={(e) => setStat(f.key, e.target.value)}
                                />
                                <span>{f.pct ? f.label + ' %' : f.label}</span>
                              </div>
                            ))}
                      </div>
                      {preview && <div className="stat-preview">Coaches will see: <b>{preview}</b></div>}
                      <label style={{ marginTop: 10 }}>Which season and level are these from? <span className="muted-note">(optional)</span></label>
                      <input
                        placeholder="e.g. 2025-26 Varsity, or Club season 2026"
                        value={infoForm.statsContext || ''}
                        onChange={(e) => setInfoForm({ ...infoForm, statsContext: e.target.value })}
                      />
                    </div>
                  );
                })()}
                <div className="field">
                  <label>Anything the numbers don&rsquo;t say</label>
                  <textarea
                    placeholder="e.g. moved to point guard in January, first 8 games were off the bench"
                    value={infoForm.keyStats}
                    onChange={(e) => setInfoForm({ ...infoForm, keyStats: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Parent / guardian contact</label>
                  <input value={infoForm.parentContact} onChange={(e) => setInfoForm({ ...infoForm, parentContact: e.target.value })} />
                </div>
                <QuestionnaireKit fields={questionnaireFields()} onCopyAll={copyQuestionnaire} copiedAll={questionnaireCopied} />
                <div className="hint" style={{ marginTop: 8, paddingBottom: 14 }}>
                  The kit pulls in your name, grad year, position, height, GPA, school and NCAA ID from above, and
                  it sits above the questionnaire finder too. Save first so it&apos;s stored for next time. For the profile link, use <b>Copy profile link</b> on the
                  school in the Questionnaires tab instead. That one tells you when that school opens it.
                </div>
              </details>
            )}

            <button type="submit" className="btn gold" style={{ marginTop: 22 }}>
              Save Info
            </button>
            {infoSaved && <span style={{ fontSize: 12, color: '#3f7a4e', marginLeft: 10 }}>Saved ✓</span>}
            {infoDirty && <div className="save-bar-spacer" />}
          </form>

          {infoDirty && (
            <div className="save-bar" role="status">
              <span className="save-bar-text">Unsaved changes</span>
              <button type="button" className="btn gold" onClick={() => saveInfo()}>
                Save Info
              </button>
            </div>
          )}

          {role !== 'coach' && (
          <div id="profile-page" className="migrate-prompt" style={{ marginTop: 26 }}>
            <h2 style={{ fontSize: 18 }}>Public Profile Link</h2>
            <div className="hint" style={{ marginBottom: 12 }}>
              Publishing generates a page at recruitgrid.app/your-slug showing your bio, sport, grad year, and film
              locker. <b>Anyone with the link can view it.</b>
            </div>
            <div className="field" style={{ marginBottom: 12 }}>
              <label>Profile URL</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontFamily: 'var(--font-mono-fcp)', fontSize: 13, color: 'var(--sub)' }}>recruitgrid.app/</span>
                <input value={publishSlug} onChange={(e) => setPublishSlug(e.target.value)} style={{ flex: 1, minWidth: 160 }} />
              </div>
            </div>
            {publishError && <p className="error" style={{ marginBottom: 12 }}>{publishError}</p>}
            {publishNote && <p className="hint" style={{ marginBottom: 12, color: 'var(--gold-dim)' }}>{publishNote}</p>}
            {published && (
              <div className="field" style={{ marginBottom: 12 }}>
                <label>Your public link</label>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <input
                    readOnly
                    value={`recruitgrid.app/${slugify(publishSlug)}`}
                    onFocus={(e) => e.target.select()}
                    style={{ flex: 1, minWidth: 200 }}
                  />
                  <button type="button" className="btn small" onClick={copyProfileLink}>
                    {profileLinkCopied ? 'Copied' : 'Copy link'}
                  </button>
                </div>
                <div className="hint" style={{ marginTop: 6 }}>
                  Copies the full https:// address so it turns into a clickable link in your email.
                </div>
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn gold" onClick={publishProfile}>
                Publish / Update Public Profile
              </button>
              {published && (
                <button type="button" className="btn ghost" onClick={unpublishProfile}>
                  Unpublish
                </button>
              )}
            </div>
          </div>
          )}

        </>
      )}


      {/* ---------- ACCOUNT ---------- */}
      {/* Reached only from the header menu — not on the tab bar. These are
          account settings, not the profile a coach sees, and living at the
          bottom of My Info meant scrolling past someone's GPA to cancel a
          subscription. */}
      {currentTab === 'account' && (
        <>
          <div className="panel-head">
            <h2>Account</h2>
          </div>
          <p className="hint" style={{ marginBottom: 18 }}>
            Your sign-in, what we email you, your data, and closing the account.
            Nothing here is shown on your public profile.
          </p>
          {/* Separate from the form above on purpose: this changes how you sign
              in, does not take effect until a link is clicked, and must not be
              swept up by the profile Save button. */}
          <div id="signin-email" style={{ marginTop: 30, paddingTop: 22, borderTop: '1px solid var(--line)' }}>
            <h3 style={{ marginBottom: 4 }}>Sign-in email</h3>
            <p className="hint" style={{ marginTop: 0 }}>
              You currently sign in as <b>{user?.email}</b>. This is the address your magic
              link goes to, separate from the contact email above, which is what coaches see.
            </p>

            {loginEmailState === 'sent' ? (
              // Worded for "Secure email change" being ON in Supabase, which it
              // is: confirmation is required from BOTH addresses. Saying "check
              // the new inbox" sent someone hunting in one place while the
              // second link sat unopened, looking exactly like a broken feature.
              // If that setting is ever turned off, this copy has to change too.
              <div className="empty" style={{ textAlign: 'left' }}>
                <b>Check both inboxes</b>
                We sent a link to <b>{newLoginEmail}</b> and a confirmation to <b>{user?.email}</b>.
                Your sign-in address changes once you have clicked both, asking the address you
                already use is what stops someone else moving your account. Until then, keep
                signing in as {user?.email}.
              </div>
            ) : (
              <form onSubmit={changeLoginEmail}>
                <div className="field" style={{ maxWidth: 420 }}>
                  <label>New sign-in email</label>
                  <input
                    type="email"
                    value={newLoginEmail}
                    onChange={(e) => { setNewLoginEmail(e.target.value); setLoginEmailState('idle'); }}
                    placeholder="you@example.com"
                  />
                </div>
                {loginEmailState === 'error' && (
                  <p className="hint" style={{ color: 'var(--red)' }}>{loginEmailMsg}</p>
                )}
                <button type="submit" className="btn ghost" disabled={loginEmailState === 'working'}>
                  {loginEmailState === 'working' ? 'Sending…' : 'Send confirmation link'}
                </button>
              </form>
            )}
          </div>

          <div id="email" className="migrate-prompt util-card" style={{ marginTop: 26 }}>
            <h2 style={{ fontSize: 16 }}>Email settings</h2>
            <div className="hint" style={{ marginBottom: 14 }}>
              Separate emails. Turning one off never affects the others.
            </div>

            <PushToggle variant="settings" />

            <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 14, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={emailOpenAlerts}
                onChange={(e) => setEmailPref('email_open_alerts', e.target.checked)}
                style={{ marginTop: 3 }}
              />
              <span>
                <b style={{ fontSize: 14 }}>A coach opened your profile</b>
                <div className="hint" style={{ marginTop: 2 }}>
                  An email when a coach opens the profile link you sent them, with a button to write a follow-up. At
                  most once a day per coach. Free on every plan.
                </div>
              </span>
            </label>

            <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 14, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={emailReminders}
                onChange={(e) => setEmailPref('email_reminders', e.target.checked)}
                style={{ marginTop: 3 }}
              />
              <span>
                <b style={{ fontSize: 14 }}>Reminders</b>
                <div className="hint" style={{ marginTop: 2 }}>
                  An email a week before a camp you&apos;ve marked as registered, and on the day a coach&apos;s next
                  step is due. Free on every plan.
                </div>
              </span>
            </label>

            <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={emailNewsletter}
                onChange={(e) => setEmailPref('email_newsletter', e.target.checked)}
                style={{ marginTop: 3 }}
              />
              <span>
                <b style={{ fontSize: 14 }}>Weekly email</b>
                <div className="hint" style={{ marginTop: 2 }}>
                  One recruiting tip and any camps added that week, on Tuesdays. Off unless you
                  turn it on. Unsubscribe any time.
                </div>
              </span>
            </label>
          </div>

          {profile?.is_owner && (
            <div id="announce" className="migrate-prompt util-card" style={{ marginTop: 26 }}>
              <h2 style={{ fontSize: 16 }}>Owner · What&apos;s-new email</h2>
              <div className="hint" style={{ marginBottom: 12 }}>
                Only your account sees this. This time it&apos;s the winter break recruiting plan, for Sunday Dec 20. It goes to
                every athlete and parent account that hasn&apos;t had it and hasn&apos;t turned off update emails, except
                accounts from the last 7 days (they&apos;re in the daily challenge). Nobody gets it twice.
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn ghost small" disabled={!!announceState.busy} onClick={() => announce('preview')}>
                  {announceState.busy === 'preview' ? 'Sending…' : 'Send a preview to me'}
                </button>
                {announceState.count === null ? (
                  <button type="button" className="btn ghost small" disabled={!!announceState.busy} onClick={() => announce('count')}>
                    {announceState.busy === 'count' ? 'Checking…' : 'Check who gets it'}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn gold small"
                    disabled={!!announceState.busy || !announceState.count}
                    onClick={() => announce('send')}
                  >
                    {announceState.busy === 'send' ? 'Sending…' : `Send to ${announceState.count} account${announceState.count === 1 ? '' : 's'}`}
                  </button>
                )}
              </div>
              {announceState.text && (
                <p className="hint" style={{ marginTop: 10, marginBottom: 0, color: announceState.error ? 'var(--red)' : undefined }}>
                  {announceState.text}
                </p>
              )}
            </div>
          )}

          <div id="parent-updates" className="migrate-prompt util-card" style={{ marginTop: 26 }}>
            <h2 style={{ fontSize: 16 }}>Weekly update for a parent</h2>
            <div className="hint" style={{ marginBottom: 14 }}>
              A short email every Sunday morning: coaches contacted, which coaches opened the profile, schools that
              have gone quiet, camps coming up and this month&apos;s checklist. Free on every plan. The parent confirms
              it from their own inbox first, and can stop it any time.
            </div>
            {(() => {
              const parentEmail = profile?.parent_email || '';
              const confirmed = !!parentEmail && profile?.parent_confirmed_email === parentEmail;
              if (parentEmail) {
                return (
                  <>
                    <div style={{ fontSize: 14, marginBottom: 10 }}>
                      {confirmed ? (
                        <><b>On:</b> going to {parentEmail} every Sunday.</>
                      ) : (
                        <><b>Waiting for confirmation:</b> we emailed {parentEmail}. Nothing is sent until they click Confirm.</>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {confirmed ? (
                        <button type="button" className="btn ghost small" disabled={!!parentBusy} onClick={() => parentUpdates('preview')}>
                          {parentBusy === 'preview' ? 'Sending…' : "Send this week's update now"}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn ghost small"
                          disabled={!!parentBusy}
                          onClick={() => parentUpdates('invite', parentEmail)}
                        >
                          {parentBusy === 'invite' ? 'Sending…' : 'Resend confirmation'}
                        </button>
                      )}
                      <button type="button" className="btn ghost small" disabled={!!parentBusy} onClick={() => parentUpdates('remove')}>
                        {parentBusy === 'remove' ? 'Turning off…' : 'Turn off'}
                      </button>
                    </div>
                  </>
                );
              }
              return (
                <form
                  onSubmit={(e) => { e.preventDefault(); parentUpdates('invite'); }}
                  style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}
                >
                  <div className="field" style={{ flex: '1 1 220px', marginBottom: 0 }}>
                    <label>Parent or guardian email</label>
                    <input
                      type="email"
                      required
                      value={parentEmailInput}
                      onChange={(e) => setParentEmailInput(e.target.value)}
                      placeholder="parent@example.com"
                    />
                  </div>
                  <button type="submit" className="btn gold" disabled={!!parentBusy}>
                    {parentBusy === 'invite' ? 'Sending…' : 'Send confirmation'}
                  </button>
                </form>
              );
            })()}
            {parentMsg.text && (
              <p className="hint" style={{ marginTop: 10, marginBottom: 0, color: parentMsg.error ? 'var(--red)' : undefined }}>
                {parentMsg.text}
              </p>
            )}
          </div>

          <div id="download" className="migrate-prompt util-card" style={{ marginTop: 26 }}>
            <h2 style={{ fontSize: 16 }}>Download my data</h2>
            <div className="hint" style={{ marginBottom: 12 }}>
              Everything you&apos;ve entered, as spreadsheet files you can open in Excel or Google Sheets. Yours to
              keep, on any plan.
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn ghost small" onClick={exportCoaches} disabled={coaches.length === 0}>
                Coaches ({coaches.length})
              </button>
              <button type="button" className="btn ghost small" onClick={exportCamps} disabled={camps.length === 0}>
                Camps ({camps.length})
              </button>
              <button type="button" className="btn ghost small" onClick={exportFilm} disabled={film.length === 0}>
                Film ({film.length})
              </button>
              <button type="button" className="btn ghost small" onClick={exportEverything}>
                Everything (JSON)
              </button>
            </div>
          </div>

          <div id="delete" className="migrate-prompt util-card" style={{ marginTop: 26, borderColor: 'var(--red)' }}>
            <h2 style={{ fontSize: 16, color: 'var(--red)' }}>Delete my account</h2>
            <div className="hint" style={{ marginBottom: 12 }}>
              Permanently deletes your account and everything in it: roster, film, photos, templates, camps, and
              your published profile if you have one. This can&apos;t be undone.
            </div>
            <div className="field" style={{ marginBottom: 12 }}>
              <label>Type your email ({user.email}) to confirm</label>
              <input value={deleteConfirmText} onChange={(e) => setDeleteConfirmText(e.target.value)} placeholder={user.email} />
            </div>
            <button
              type="button"
              className="btn ghost"
              style={{ color: 'var(--red)', borderColor: 'var(--red)' }}
              onClick={deleteAccount}
              disabled={deleting}
            >
              {deleting ? 'Deleting…' : 'Delete my account permanently'}
            </button>
          </div>
        </>
      )}

      {/* ---------- TEAM ---------- */}
      {currentTab === 'team' && (
        <>
          <div className="panel-head">
            <h2>Team</h2>
          </div>

          {role === 'coach' && <SchoolOverview onLoaded={setDirectsSchools} />}

          {team ? (
            <CoachTeam sport={profile?.sport || ''} loadedAt={loadedAt} onRenew={() => startCheckout('team')} />
          ) : joinedTeam ? (
            <>
              <div className="hint" style={{ marginBottom: 12 }}>
                You&apos;re on <b>{joinedTeam.name}</b>&apos;s roster. Your coach sees your name and, once you publish
                one, a link to your profile. Anything more is up to you:
              </div>
              <div className="migrate-prompt" style={{ marginBottom: 14 }}>
                <label className="team-switch">
                  <span>
                    <b>Share my progress with my coach</b>
                    <span className="hint" style={{ display: 'block' }}>
                      Your coach sees how many schools are on your list, how many coaches you’ve emailed, replies and
                      camps you track. Never which schools or coaches, what you wrote, replies, notes or film.
                    </span>
                  </span>
                  <input type="checkbox" checked={teamShare} onChange={(e) => setTeamSwitch('team_share_progress', e.target.checked)} />
                </label>
                <label className="team-switch">
                  <span>
                    <b>Show me on the team page</b>
                    <span className="hint" style={{ display: 'block' }}>
                      The page your coach shares at tournaments, with your photo, number, position, grad year, height
                      and a link to your profile. Only shows once your profile is published.
                    </span>
                  </span>
                  <input type="checkbox" checked={teamShowcase} onChange={(e) => setTeamSwitch('team_showcase', e.target.checked)} />
                </label>
              </div>
              {teamUpdate && (
                <div className="coach-update">
                  <div className="lab">Latest from your coach</div>
                  <p>{teamUpdate.body}</p>
                </div>
              )}
              <button className="btn ghost" onClick={leaveTeam}>
                Leave team
              </button>
            </>
          ) : (
            <>
              {/* Creating a team needs an active Team/Club Pass (supabase/93).
                  A club coach without one sees the plan and a way to buy it
                  rather than a form that can only fail. */}
              {hasTeamPass ? (
                <div className="migrate-prompt" style={{ marginBottom: 16 }}>
                  <h2 style={{ fontSize: 16 }}>Create your team</h2>
                  <div className="hint" style={{ marginBottom: 10 }}>
                    Name your team and you’ll get an invite code to share with up to {teamLimit} athletes.
                  </div>
                  <form onSubmit={createTeam} style={{ display: 'flex', gap: 8 }}>
                    <input value={teamNameInput} onChange={(e) => setTeamNameInput(e.target.value)} placeholder="Team name" style={{ flex: 1 }} />
                    <button type="submit" className="btn gold">
                      Create
                    </button>
                  </form>
                </div>
              ) : role === 'coach' && !directsSchools ? (
                <div className="migrate-prompt" style={{ marginBottom: 16 }}>
                  <h2 style={{ fontSize: 16 }}>Team / Club plan · $360 per season</h2>
                  <div className="hint" style={{ marginBottom: 10 }}>
                    Up to 12 athletes for 4 months, about $30 each, on one payment. Every athlete gets the full
                    plan. After you pay, come back to this page to name your team and get your invite code.
                  </div>
                  <button type="button" className="btn gold" onClick={() => startCheckout('team')}>
                    Get the Team plan
                  </button>
                </div>
              ) : null}
              <div className="migrate-prompt">
                <h2 style={{ fontSize: 16 }}>Join a team</h2>
                <div className="hint" style={{ marginBottom: 10 }}>Have an invite code from your coach? Enter it here.</div>
                <form onSubmit={joinTeamByCode} style={{ display: 'flex', gap: 8 }}>
                  <input value={joinCodeInput} onChange={(e) => setJoinCodeInput(e.target.value)} placeholder="Invite code" style={{ flex: 1 }} />
                  <button type="submit" className="btn gold">
                    Join
                  </button>
                </form>
              </div>
            </>
          )}
          {teamError && <p className="error" style={{ marginTop: 10 }}>{teamError}</p>}
          {teamStatus && <p role="status" style={{ marginTop: 10 }}>{teamStatus}</p>}
        </>
      )}

      {/* ---------- PLANS ---------- */}
      {currentTab === 'plans' && (
        <>
          <div className="panel-head">
            <h2>Plans</h2>
          </div>
          <p className="hint" style={{ marginBottom: 16 }}>
            Public pricing, no sales call, cancel in one click. Paid plans cover unlimited roster, film, and the
            full camp database.
          </p>
          <div className="plan-grid">
            {PLANS.map((p) => {
              // The plan name comes from the Stripe product ("Athlete",
              // "Athlete Monthly", "Season Pass", "Team/Club Pass"). "Athlete
              // Monthly" contains "athlete", so the yearly card must also
              // require that it is NOT the monthly one.
              const planLower = (subscription?.plan || '').toLowerCase();
              const isCurrentPaid = isPaid && !isGift && (
                p.id === 'annual' ? planLower.includes('athlete') && !planLower.includes('month')
                : p.id === 'monthly' ? planLower.includes('month')
                : planLower.includes(p.id)
              );
              const isCurrentFree = p.id === 'free' && isFreeTier;
              const isCurrent = isCurrentPaid || isCurrentFree;
              const link = STRIPE_LINKS[p.id];
              return (
                <div className={`plan-card${p.highlight ? ' featured' : ''}`} key={p.id}>
                  {/* No "Most popular" flag (Dec 2026): with a handful of paying
                      families that isn't something we can say yet. */}
                  <div className="plan-name">{p.name}</div>
                  <div className="plan-price">
                    {p.price}
                    <span> {p.cadence}</span>
                  </div>
                  <div className="plan-blurb">{p.blurb}</div>
                  <ul className="plan-feats">
                    {p.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                  {isCurrent ? (
                    <div className="plan-current">
                      Your current plan
                      {isCurrentPaid && planEndsLabel && `, ends ${planEndsLabel}`}
                    </div>
                  ) : p.id === 'free' ? null : (
                    <button className={`btn ${p.highlight ? 'gold' : 'ghost'} plan-cta`} onClick={() => startCheckout(p.id)}>
                      {link ? `Choose ${p.name}` : 'Coming soon'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {isGift && (
            <div className="migrate-prompt util-card" style={{ marginTop: 26 }}>
              <h2 style={{ fontSize: 16 }}>Your gift of the full plan</h2>
              <div className="hint">
                You have everything in the Athlete plan until {planEndsLabel}, with no card and nothing to cancel. After
                that the account goes back to the Free plan and keeps everything you added. To keep the full plan, choose
                one above.
              </div>
            </div>
          )}

          {(isInvite || noBilling) && (
            <div className="migrate-prompt util-card" style={{ marginTop: 26 }}>
              <h2 style={{ fontSize: 16 }}>{isInvite ? 'Your two weeks from a teammate invite' : `Your ${planLabel(subscription?.plan) || 'plan'}`}</h2>
              <div className="hint">
                {`You have everything in the Athlete plan until ${planEndsLabel}, with no card on file and nothing to cancel. After that the account goes back to the Free plan and keeps everything you added.`}
              </div>
            </div>
          )}

          {isPaid && !isGift && !isInvite && !noBilling && (
            <div id="billing" className="migrate-prompt util-card" style={{ marginTop: 26 }}>
              <h2 style={{ fontSize: 16 }}>Manage billing</h2>
              <div className="hint" style={{ marginBottom: 12 }}>
                Cancel your subscription or downgrade to the Free plan, update your payment method, or view past
                invoices, handled directly by Stripe.
              </div>
              <button type="button" className="btn ghost" onClick={manageBilling} disabled={managingBilling}>
                {managingBilling ? 'Opening…' : 'Manage / Cancel Subscription'}
              </button>
            </div>
          )}
        </>
      )}

      {/* ---------- SUGGEST A SCHOOL MODAL ---------- */}
      {suggestSchoolOpen && (
        <div className="modal-overlay" onClick={() => setSuggestSchoolOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Suggest a School</h3>
            <div className="hint" style={{ marginBottom: 12 }}>
              Missing a program? Submit it here. It gets reviewed before it&apos;s added to the shared list everyone
              sees, so it won&apos;t show up immediately.
            </div>
            <form onSubmit={submitSchoolSuggestion}>
              <div className="field">
                <label>School name</label>
                <input value={suggestForm.name} onChange={(e) => setSuggestForm({ ...suggestForm, name: e.target.value })} />
              </div>
              <div className="field-row">
                <div className="field">
                  <label>Division</label>
                  <select value={suggestForm.division} onChange={(e) => setSuggestForm({ ...suggestForm, division: e.target.value })}>
                    <option value="D1">D1</option>
                    <option value="D2">D2</option>
                    <option value="D3">D3</option>
                    <option value="NAIA">NAIA</option>
                    <option value="JUCO">JUCO</option>
                  </select>
                </div>
                <div className="field">
                  <label>State</label>
                  <input value={suggestForm.state} onChange={(e) => setSuggestForm({ ...suggestForm, state: e.target.value })} placeholder="e.g. TX" />
                </div>
              </div>
              <div className="field">
                <label>Conference (optional)</label>
                <input value={suggestForm.conference} onChange={(e) => setSuggestForm({ ...suggestForm, conference: e.target.value })} />
              </div>
              {suggestStatus && <p role="status">{suggestStatus}</p>}
              <div className="modal-actions">
                <button type="button" className="btn ghost" onClick={() => setSuggestSchoolOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn gold">
                  Submit for Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------- COACH MODAL ---------- */}
      {coachModalOpen && (
        <div className="modal-overlay" onClick={() => setCoachModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editingCoachId ? 'Edit Coach' : 'Add Coach'}</h3>
            <form onSubmit={saveCoach}>
              <div className="field-row">
                <div className="field">
                  <label>Coach name</label>
                  <input value={coachForm.name} onChange={(e) => setCoachForm({ ...coachForm, name: e.target.value })} />
                </div>
                <div className="field">
                  <label>School</label>
                  <input value={coachForm.school} onChange={(e) => setCoachForm({ ...coachForm, school: e.target.value })} />
                  {coachForm.school.trim().length >= 3 && (() => {
                    const dir = staffDirectoryFor(coachForm.school, { level: coachForm.level });
                    return (
                      <a
                        className="field-sub staff-link"
                        href={dir || staffSearchFor(coachForm.school, coachForm.sport)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {dir ? 'Coaches & emails: staff directory ↗' : 'Search for the coaching staff ↗'}
                      </a>
                    );
                  })()}
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label>Sport / program</label>
                  <select
                    value={coachSportOther ? '__other' : coachForm.sport}
                    onChange={(e) => {
                      const v = e.target.value;
                      setCoachSportOther(v === '__other');
                      setCoachForm({ ...coachForm, sport: v === '__other' ? coachForm.sport : v });
                    }}
                  >
                    <option value="">Choose a sport</option>
                    {SPORT_OPTIONS.map((sp) => (
                      <option key={sp} value={sp}>
                        {sp}
                      </option>
                    ))}
                    <option value="__other">Other / more specific&hellip;</option>
                  </select>
                  {coachSportOther && (
                    <input
                      className="field-sub"
                      value={coachForm.sport}
                      placeholder="e.g. Men's Basketball"
                      onChange={(e) => setCoachForm({ ...coachForm, sport: e.target.value })}
                    />
                  )}
                </div>
                <div className="field">
                  <label>Level</label>
                  <select value={coachForm.level} onChange={(e) => setCoachForm({ ...coachForm, level: e.target.value })}>
                    {/* Imported rows can arrive with no level. Blank searches
                        every staff directory; a guessed D1 would search the
                        wrong one, so "Not sure" is a real choice. */}
                    <option value="">Not sure</option>
                    {LEVEL_OPTIONS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Lane</label>
                  <select value={coachForm.tier} onChange={(e) => setCoachForm({ ...coachForm, tier: e.target.value })}>
                    {TIER_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {TIER_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label>Coach&apos;s email</label>
                  <input type="email" value={coachForm.email} onChange={(e) => setCoachForm({ ...coachForm, email: e.target.value })} />
                  {/* The address itself, read off the school's own staff directory
                      (coach_contacts, supabase/75). Shown with its source and
                      date, never auto-filled: the athlete taps "Use this".
                      The name is only filled when the form has none yet, so a
                      coach the athlete already typed is not overwritten by the
                      one the directory ranks first. */}
                  <CoachSuggestion
                    onUpgrade={() => setUpgradeReason('finder')}
                    school={coachForm.school}
                    level={coachForm.level}
                    sport={coachForm.sport || profile?.sport || ''}
                    gender={genderOfText(coachForm.sport || profile?.sport || '') || athleteGender}
                    email={coachForm.email}
                    onUse={({ name, email }) => {
                      const typed = (coachForm.name || '').trim();
                      const keepName = typed && !/^coach(ing)? staff$/i.test(typed);
                      setCoachForm({ ...coachForm, email, name: keepName ? coachForm.name : name });
                    }}
                  />
                  {/* The single most important field on this form, and until now
                      it was a bare box labelled "Email".
                      Of the eleven coaches real athletes had added by 2026-10-26,
                      three had an address. The other eight could not be written
                      to at all: the send screen disables any coach without one.
                      People were not hesitating to email, they were hitting a
                      disabled checkbox and stopping.
                      The staff-directory link already existed, on the SEND
                      screen, which is after they have given up. It belongs here,
                      at the moment the field is empty and the school is known. */}
                  {!(coachForm.email || '').trim() && (coachForm.school || '').trim() && (
                    <div className="hint" style={{ marginTop: 6 }}>
                      Without this you can&apos;t email them.{' '}
                      <a
                        className="staff-link"
                        href={staffDirectoryFor(coachForm.school, { level: coachForm.level }) ||
                              staffSearchFor(coachForm.school, coachForm.sport)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Find it on {coachForm.school.trim()}&apos;s staff page ↗
                      </a>
                    </div>
                  )}
                </div>
                <div className="field">
                  <label>Status</label>
                  <select
                    value={coachForm.status}
                    onChange={(e) => {
                      const status = e.target.value;
                      setCoachForm({
                        ...coachForm,
                        status,
                        // Pre-fill today the moment a status implies contact, so
                        // the common case is one click. Only when it's empty —
                        // never overwrite a date already typed.
                        lastContacted:
                          statusImpliesContact(status) && !coachForm.lastContacted
                            ? timestampToDate(new Date().toISOString())
                            : coachForm.lastContacted,
                      });
                    }}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {/* Only meaningful once contact has happened, so it stays out of
                  the way for the ordinary "adding a coach to email later" case. */}
              {statusImpliesContact(coachForm.status) && (
                <div className="field">
                  <label>Last contacted</label>
                  <input
                    type="date"
                    value={coachForm.lastContacted}
                    max={timestampToDate(new Date().toISOString())}
                    onChange={(e) => setCoachForm({ ...coachForm, lastContacted: e.target.value })}
                  />
                  <div className="hint" style={{ marginTop: 6 }}>
                    Already emailed this coach a while back? Set the real date and your roster will
                    show how long it&apos;s been, so follow-ups don&apos;t slip.
                  </div>
                </div>
              )}
              <div className="field">
                <label>Questionnaire link <span className="muted small">(the school&apos;s prospect form)</span></label>
                <input
                  type="url"
                  placeholder="https://…"
                  value={coachForm.questionnaire_url}
                  onChange={(e) => setCoachForm({ ...coachForm, questionnaire_url: e.target.value })}
                />
              </div>
              <div className="field-row">
                <div className="field" style={{ flex: '0 0 170px' }}>
                  <label>Next step date</label>
                  <input
                    type="date"
                    value={coachForm.next_step_on || ''}
                    onChange={(e) => setCoachForm({ ...coachForm, next_step_on: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Next step</label>
                  <input
                    placeholder="e.g. Register for camp and email Coach first"
                    value={coachForm.next_step_note || ''}
                    onChange={(e) => setCoachForm({ ...coachForm, next_step_note: e.target.value })}
                  />
                </div>
              </div>
              <div className="hint" style={{ marginTop: -6, marginBottom: 12 }}>
                You&apos;ll get an email that morning, and it shows on your roster until it&apos;s done.
              </div>
              <div className="field">
                <label>Notes</label>
                <textarea value={coachForm.notes} onChange={(e) => setCoachForm({ ...coachForm, notes: e.target.value })} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn ghost" onClick={() => setCoachModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn gold">
                  Save Coach
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upgrade prompt, shown only at the wall — the moment someone has
          already done the work and wants more of it. Named for what they were
          actually trying to do, priced against a camp registration, and linking
          straight to checkout rather than sending them to hunt for a Plans tab. */}
      {recapCamp && (
        <div className="modal-overlay" onClick={() => { setRecapDismissed((d) => [...d, recapCamp.id]); setRecapCamp(null); }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>How did it go?</h3>
            <p className="hint" style={{ marginTop: -4 }}>
              <b>{recapCamp.name}</b>
              {recapCamp.camp_date
                ? ` · ${new Date(`${recapCamp.camp_date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`
                : ''}
            </p>
            <div className="field">
              <label>What happened: who you talked to, how you played, anything to remember</label>
              <textarea
                rows={5}
                value={recapText}
                onChange={(e) => setRecapText(e.target.value)}
                placeholder="Spoke with the assistant coach about their 2028 class. Shot well in the scrimmage. They asked for full game film."
              />
            </div>

            {/* The coaches already linked to this camp. This is the whole point
                of the prompt: a follow-up sent this week can open with "I was at
                your camp on Saturday", which is the one thing a hundred other
                emails that month cannot say. */}
            {(() => {
              const met = (recapCamp.coach_ids || [])
                .map((id) => coaches.find((c) => c.id === id))
                .filter(Boolean);
              if (met.length === 0) {
                return (
                  <p className="hint">
                    No coaches linked to this camp yet. Add them from the roster and link them here,
                    and next time you can follow up from this screen.
                  </p>
                );
              }
              return (
                <>
                  <label style={{ display: 'block', marginBottom: 6 }}>Follow up with the coaches you met</label>
                  {met.map((c) => (
                    <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: '1px solid var(--line)' }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{c.name}</div>
                        <div className="name-sub">{[c.school, c.email].filter(Boolean).join(' · ')}</div>
                      </div>
                      <button
                        className="btn ghost small"
                        style={{ whiteSpace: 'nowrap' }}
                        onClick={() => { saveRecap(); openCompose(c); }}
                      >
                        Draft follow-up
                      </button>
                    </div>
                  ))}
                  <p className="hint" style={{ marginTop: 10 }}>
                    Opens a draft in your own email. Nothing is sent for you.
                  </p>
                </>
              );
            })()}

            <div className="modal-actions">
              <button
                type="button"
                onClick={() => { setRecapDismissed((d) => [...d, recapCamp.id]); setRecapCamp(null); }}
              >
                Not now
              </button>
              <button className="btn gold" onClick={saveRecap}>Save</button>
            </div>
          </div>
        </div>
      )}

      {upgradeReason && (
        <UpgradePrompt
          reason={upgradeReason}
          freeLimit={FREE_COACH_LIMIT}
          spentCount={spentOffList.length}
          campWindowDays={45}
          finder={finderTeaser}
          onClose={() => setUpgradeReason(null)}
          onComparePlans={() => setActiveTab('plans')}
          onCheckout={startCheckout}
          parentEmail={profile?.parent_email || ''}
          parentSentTo={parentPitchSentTo || maskEmail(user?.app_metadata?.rg_parent_pitch?.to?.slice(-1)[0])}
          onParentSent={setParentPitchSentTo}
        />
      )}

      {importOpen && (
        <ImportRoster
          existing={coaches}
          defaultSport={infoForm.sport || profile?.sport || ''}
          onImport={importCoaches}
          onClose={() => setImportOpen(false)}
        />
      )}

      {/* ---------- COMPOSE MODAL ---------- */}
      {composeOpen && (
        <div className="modal-overlay" onClick={() => setComposeOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Compose Email</h3>
            <div className="field">
              <label>To</label>
              <input value={composeCoach?.email || '(no email on file)'} readOnly />
            </div>
            <div className="field">
              <label>Template</label>
              <select value={composeTemplateId || ''} onChange={(e) => onComposeTemplateChange(e.target.value)}>
                {/* Only the Replies on X emails open without a saved template. */}
                {!composeTemplateId && <option value="">From Replies on X</option>}
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Subject</label>
              <input value={composeSubject} onChange={(e) => setComposeSubject(e.target.value)} />
            </div>
            <div className="field">
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span>Body</span>
                <button type="button" className="btn ghost small" onClick={appendProfileLink}>
                  + Add profile link
                </button>
              </label>
              <textarea style={{ minHeight: 160 }} value={composeBody} onChange={(e) => setComposeBody(e.target.value)} />
            </div>
            {parentCopyBox}
            <div className="modal-actions mail-actions">
              <button type="button" className="btn ghost" onClick={() => setComposeOpen(false)}>
                Cancel
              </button>
              <button type="button" className="btn ghost" onClick={copyCompose}>
                Copy Text
              </button>
              {thisDevice() !== 'android' && (
                <button type="button" className="btn ghost" onClick={() => sendCompose('mail')}>
                  Mail app
                </button>
              )}
              {early.coachSend && (
                <button type="button" className="btn ghost" onClick={sendComposeFromSite}>
                  Send
                </button>
              )}
              <button type="button" className="btn gold" onClick={() => sendCompose('gmail')}>
                {thisDevice() === 'android' ? 'Open in my email app' : 'Open in Gmail'}
              </button>
            </div>
            {mailNote()}
          </div>
        </div>
      )}

      {/* Hidden while another email is being written: on a phone it would sit
          over the buttons. */}
      {(siteSends.length > 0 || (openedMail && !batch && !composeOpen)) && (
        <div className="site-send-bar" role="status" aria-live="polite">
          {!batch && !composeOpen && openedMailRow(true)}
          {siteSends.map((x) => (
            <div key={x.key} className={`site-send-row ${x.status}`}>
              <span>
                {x.status === 'waiting' && `Sending to ${x.coachLabel}...`}
                {x.status === 'sending' && `Sending to ${x.coachLabel}...`}
                {x.status === 'sent' && `✓ Sent to ${x.coachLabel}`}
                {x.status === 'failed' && `Didn’t send to ${x.coachLabel}. ${x.error}`}
              </span>
              {x.status === 'waiting' && (
                <button type="button" onClick={() => undoSiteSend(x)}>Undo ({x.secondsLeft})</button>
              )}
              {x.status === 'failed' && (
                <>
                  <button type="button" onClick={() => sendFailedViaGmail(x)}>Open in Gmail</button>
                  <button type="button" onClick={() => setSiteSends((list) => list.filter((y) => y.key !== x.key))}>Dismiss</button>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {setupOpen && (
        <SetupWizard
          supabase={supabase}
          user={user}
          infoForm={infoForm}
          film={film}
          alreadyPublished={published}
          publishedSlug={publishSlug}
          athleteGender={athleteGender}
          freeLimit={isFreeTier ? FREE_COACH_LIMIT : null}
          coachCount={spotsUsed}
          role={role || ''}
          landing={landingSchool && !onRoster(coaches, landingSchool.name) ? landingSchool : null}
          parentEmail={profile?.parent_email || ''}
          onParentAdded={(email, confirmed) => setProfile((prev) => prev && {
            ...prev,
            parent_email: email,
            parent_confirmed_email: confirmed ? email : null,
            parent_invited_at: new Date().toISOString(),
          })}
          onProfileSaved={applySetupProfile}
          onFilmAdded={(row) => setFilm((fs) => [row, ...fs])}
          onCoachesAdded={(rows) => setCoaches((cs) => [...rows, ...cs])}
          onChooseCoach={() => { closeSetup(); chooseRole('coach'); setActiveTab('myinfo'); }}
          onClose={closeSetup}
          onFinish={() => { closeSetup(); afterPublish(publishSlug); }}
          onGoRoster={() => { closeSetup(); setActiveTab('roster'); }}
          onWriteFirst={(coachId) => { closeSetup(); if (!writeToCoach(coachId, 't_intro')) afterPublish(publishSlug); }}
        />
      )}

      {/* ---------- WRITE TO YOUR COACHES ---------- */}
      {batch && (() => {
        const laneLabel = TIER_LABELS[batch.lane] || 'your';
        const eventBySchool = new Map();
        for (const ev of onListEvents) {
          for (const sc of ev.schools) {
            const k = schoolKey(sc.name);
            if (k && !eventBySchool.has(k)) eventBySchool.set(k, ev.camp);
          }
        }
        const shortDay = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const campDay = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const close = () => setBatch(null);

        if (batch.step === 'pick') {
          const rows = batchCandidates(batch.lane);
          const toggle = (id) =>
            setBatch({ ...batch, selected: batch.selected.includes(id) ? batch.selected.filter((x) => x !== id) : [...batch.selected, id] });
          return (
            <div className="modal-overlay" onClick={close}>
              <div className="modal batch-modal" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="modal-x" aria-label="Close" onClick={close}>×</button>
                <h3>Write to your {laneLabel} schools</h3>
                <div className="hint" style={{ marginBottom: 10 }}>
                  Five good emails beat fifty copies. Ticked: coaches with an email on file who haven&apos;t heard from
                  you in {BATCH_QUIET_DAYS} days, or opened your profile since you last wrote. Each one opens ready to
                  send, one at a time.
                </div>
                <div style={{ display: 'flex', gap: 6, marginBottom: 6, flexWrap: 'wrap' }}>
                  {BATCH_LANES.map((l) => (
                    <button
                      key={l}
                      type="button"
                      className={batch.lane === l ? 'btn small' : 'btn ghost small'}
                      onClick={() => setBatch({ ...batch, lane: l, selected: batchPreselect(l) })}
                    >
                      {TIER_LABELS[l]} ({laneCounts[l]})
                    </button>
                  ))}
                </div>
                <div className="batch-list">
                  {rows.length === 0 && (
                    <div className="hint" style={{ padding: '12px 0' }}>
                      No {laneLabel} schools on your roster yet.
                    </div>
                  )}
                  {rows.map(({ c, last, openedSince, hasEmail }) => {
                    const ev = eventBySchool.get(schoolKey(c.school));
                    const meta = [
                      last ? `Last emailed ${shortDay(last)}` : 'Not emailed yet',
                      openedSince ? '👀 opened your profile since' : null,
                      ev?.date ? `camp on your list ${campDay(ev.date)}` : null,
                      ['responded', 'committed'].includes(c.status) ? STATUS_LABELS[c.status] : null,
                    ].filter(Boolean).join(' · ');
                    return (
                      <label key={c.id} className={hasEmail ? 'batch-pick' : 'batch-pick off'}>
                        <input
                          type="checkbox"
                          disabled={!hasEmail}
                          checked={hasEmail && batch.selected.includes(c.id)}
                          onChange={() => toggle(c.id)}
                        />
                        <span style={{ flex: 1, minWidth: 0 }}>
                          {c.name && c.name !== 'Coaching Staff' ? `${c.name} · ` : ''}{c.school}
                          <span className="batch-meta">
                            {hasEmail ? meta : (
                              <>
                                No email on file ·{' '}
                                <a
                                  className="staff-link"
                                  href={staffDirectoryFor(c.school, { level: c.level }) || staffSearchFor(c.school, c.sport)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  Find email ↗
                                </a>
                              </>
                            )}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
                <div className="field" style={{ marginTop: 12 }}>
                  <label>Template</label>
                  <select value={batch.templateId || ''} onChange={(e) => setBatch({ ...batch, templateId: e.target.value })}>
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn ghost" onClick={close}>Cancel</button>
                  <button type="button" className="btn gold" disabled={!batch.selected.length} onClick={startBatch}>
                    Start · {batch.selected.length} coach{batch.selected.length === 1 ? '' : 'es'} →
                  </button>
                </div>
              </div>
            </div>
          );
        }

        if (batch.step === 'write') {
          const c = coaches.find((x) => x.id === batch.queue[batch.index]);
          if (!c) return null;
          const last = lastContactAt(c);
          const ev = eventBySchool.get(schoolKey(c.school));
          const dir = staffDirectoryFor(c.school, { level: c.level });
          const hasSlot = !!firstBracketLine(batchBase);
          const labelFor = PERSONAL_LINE_LABEL[builtinKeyOf(templateById(batch.templateId))];
          const lineLabel = labelFor ? labelFor(c.school) : 'Your personal line';
          const lineHint = firstBracketLine(batchBase).replace(/^\[|\]$/g, '');
          const noLine = hasSlot && !batchLine.trim() && !batchBodyEdited;
          return (
            <div className="modal-overlay">
              <div className="modal batch-modal" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="modal-x" aria-label="Close" onClick={close}>×</button>
                {openedMail && <div className="opened-top">{openedMailRow(false)}</div>}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, paddingRight: 30 }}>
                  <h3 style={{ margin: 0 }}>
                    {c.name && c.name !== 'Coaching Staff' ? `${c.name} · ` : ''}{c.school}
                  </h3>
                  <span className="hint" style={{ margin: 0, whiteSpace: 'nowrap' }}>{batch.index + 1} of {batch.queue.length}</span>
                </div>
                <div className="batch-progress">
                  {batch.queue.map((id, i) => (
                    <span key={id} className={i < batch.index ? (['sent', 'sent-site'].includes(batch.results[id]) ? 'done' : 'skip') : i === batch.index ? 'now' : ''} />
                  ))}
                </div>
                <div className="batch-chips">
                  {c.tier && <span className="batch-chip gold">{TIER_LABELS[c.tier]}</span>}
                  <span className="batch-chip">{last ? `Last emailed ${shortDay(last)}` : 'Not emailed yet'}</span>
                  {c.link_last_opened_at && <span className="batch-chip">👀 Opened your profile {shortDay(c.link_last_opened_at)}</span>}
                  {ev?.date && <span className="batch-chip">Camp on your list {campDay(ev.date)}</span>}
                  {dir && <a className="batch-chip" href={dir} target="_blank" rel="noopener noreferrer">Staff directory ↗</a>}
                </div>
                {hasSlot && (
                  <div className="batch-line">
                    <label>{lineLabel}</label>
                    <input
                      autoFocus
                      value={batchLine}
                      onChange={(e) => onBatchLineChange(e.target.value)}
                      placeholder="Type it in your own words"
                    />
                    <div className="batch-line-hint">
                      {lineHint} No real one for this coach? Skip them for now.
                    </div>
                    {!early.coachLine ? null : !lineHelp ? (
                      <button type="button" className="line-help-open" onClick={() => setLineHelp({ words: '', lines: [], ask: '' })}>
                        Help me write it
                      </button>
                    ) : (() => {
                      const key = builtinKeyOf(templateById(batch.templateId));
                      const isWhy = key === 't_intro' || key === 't_intro_long';
                      const chips = isWhy
                        ? ['close to home', 'my major', 'saw them play', ev?.date ? 'their camp' : '', 'level of play'].filter(Boolean)
                        : [];
                      const addChip = (ch) => setLineHelp((h) => {
                        const w = (h.words || '').trim();
                        return w.toLowerCase().includes(ch) ? h : { ...h, words: w ? `${w}, ${ch}` : ch };
                      });
                      return (
                        <div className="line-help">
                          <label htmlFor="line-help-words">
                            {isWhy ? `What do you know about ${c.school}? A few words is enough` : 'Tell it in a few words'}
                          </label>
                          <input
                            id="line-help-words"
                            value={lineHelp.words || ''}
                            maxLength={300}
                            onChange={(e) => setLineHelp((h) => ({ ...h, words: e.target.value }))}
                            onKeyDown={(e) => { if (e.key === 'Enter' && !lineHelp.loading) askLineHelp(c, ev, lineHint); }}
                            placeholder={isWhy ? 'want to study nursing, saw them play Weber State' : key === 't_followup' ? 'scored 21 Friday, new film is up' : 'in your own words'}
                          />
                          {chips.length > 0 && (
                            <div className="line-help-chips">
                              {chips.map((ch) => (
                                <button key={ch} type="button" onClick={() => addChip(ch)}>{ch}</button>
                              ))}
                            </div>
                          )}
                          <button type="button" className="btn ghost line-help-go" disabled={lineHelp.loading} onClick={() => askLineHelp(c, ev, lineHint)}>
                            {lineHelp.loading ? 'Writing...' : lineHelp.lines?.length ? 'Try again' : 'Suggest a line'}
                          </button>
                          {lineHelp.lines?.map((l) => (
                            <div key={l} className={`line-help-pick${batchLine.trim() === l ? ' on' : ''}`}>
                              <span>{l}</span>
                              <button type="button" onClick={() => onBatchLineChange(l)}>{batchLine.trim() === l ? 'Using it' : 'Use this'}</button>
                            </div>
                          ))}
                          {lineHelp.ask && <div className="line-help-ask">{lineHelp.ask} Type it above, then press Suggest a line.</div>}
                          {lineHelp.error && <div className="line-help-err">{lineHelp.error}</div>}
                          {lineHelp.lines?.length > 0 && (
                            <div className="batch-line-hint">Only you know if it’s true. Change anything that isn’t you before you send.</div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}
                <div className="field">
                  <label>To</label>
                  <input value={c.email} readOnly />
                </div>
                <div className="field">
                  <label>Subject</label>
                  <input value={batchSubject} onChange={(e) => setBatchSubject(e.target.value)} />
                </div>
                <div className="field">
                  <label>Email</label>
                  <textarea
                    style={{ minHeight: 170 }}
                    value={batchBodyShown}
                    onChange={(e) => { setBatchBody(e.target.value); setBatchBodyEdited(true); }}
                  />
                </div>
                {parentCopyBox}
                <div className="modal-actions mail-actions">
                  <button type="button" className="btn ghost" onClick={() => advanceBatch('skipped')}>Skip</button>
                  {thisDevice() !== 'android' && (
                    <button type="button" className="btn ghost" onClick={() => sendBatch('mail')}>Mail app</button>
                  )}
                  {early.coachSend && (
                    <button type="button" className="btn ghost" onClick={sendBatchFromSite}>
                      {noLine ? 'Send without a line' : 'Send'}
                    </button>
                  )}
                  <button type="button" className="btn gold" onClick={() => sendBatch('gmail')}>
                    {(() => {
                      const open = thisDevice() === 'android' ? 'Open in my email app' : 'Open in Gmail';
                      return noLine ? `${open} without a personal line →` : `${open} · ${batch.index + 1 < batch.queue.length ? 'next →' : 'finish'}`;
                    })()}
                  </button>
                </div>
                {mailNote()}
              </div>
            </div>
          );
        }

        // done
        const sent = batch.queue.filter((id) => batch.results[id] === 'sent' || batch.results[id] === 'sent-site');
        const fromSite = sent.filter((id) => batch.results[id] === 'sent-site').length;
        const howSent = !fromSite
          ? 'Each one opened in your email for you to send.'
          : fromSite === sent.length
            ? 'They went out from RecruitGrid.'
            : `${fromSite} went out from RecruitGrid. The rest opened in your email for you to send.`;
        const failed = batch.queue.filter((id) => batch.results[id] === 'failed');
        const skipped = batch.queue.filter((id) => batch.results[id] === 'skipped');
        const notReached = batch.queue.filter((id) => !batch.results[id]);
        const nameOf = (id) => coaches.find((x) => x.id === id)?.school || 'Coach';
        const nextLane = BATCH_LANES.slice(BATCH_LANES.indexOf(batch.lane) + 1)
          .concat(BATCH_LANES.slice(0, BATCH_LANES.indexOf(batch.lane)))
          .find((l) => batchPreselect(l).length > 0);
        return (
          <div className="modal-overlay" onClick={close}>
            <div className="modal batch-modal" onClick={(e) => e.stopPropagation()}>
              <button type="button" className="modal-x" aria-label="Close" onClick={close}>×</button>
              {openedMail && <div className="opened-top">{openedMailRow(false)}</div>}
              <h3>{sent.length ? 'Nice work.' : 'No emails this time.'}</h3>
              <div className="batch-done-num">
                {sent.length} <span>email{sent.length === 1 ? '' : 's'} written</span>
              </div>
              <div className="hint">
                {sent.length
                  ? `${howSent} They’re marked on your roster, and you’ll see 👀 when a coach opens your profile.`
                  : 'Skipped coaches stay on your list for next time.'}
              </div>
              <div className="batch-list" style={{ marginTop: 8 }}>
                {sent.map((id) => <div key={id} className="batch-result"><b className="ok">✓</b>{nameOf(id)}</div>)}
                {failed.map((id) => <div key={id} className="batch-result"><b className="sk">!</b>{nameOf(id)} <span className="batch-meta" style={{ display: 'inline' }}>· didn’t send, see the note at the bottom</span></div>)}
                {skipped.map((id) => <div key={id} className="batch-result"><b className="sk">–</b>{nameOf(id)} <span className="batch-meta" style={{ display: 'inline' }}>· skipped</span></div>)}
                {notReached.map((id) => <div key={id} className="batch-result"><b className="sk">–</b>{nameOf(id)} <span className="batch-meta" style={{ display: 'inline' }}>· not reached</span></div>)}
              </div>
              <div className="modal-actions">
                <button type="button" className="btn ghost" onClick={close}>Back to roster</button>
                {nextLane && (
                  <button type="button" className="btn gold" onClick={() => setBatch({ ...batch, step: 'pick', lane: nextLane, selected: batchPreselect(nextLane), queue: [], index: 0, results: {} })}>
                    Write to {TIER_LABELS[nextLane]} schools →
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ---------- SET A NEXT STEP (after a reply) ---------- */}
      {nextStepPrompt && (() => {
        const c = coaches.find((x) => x.id === nextStepPrompt.coachId);
        if (!c) return null;
        const close = () => setNextStepPrompt(null);
        const set = (patch) => setNextStepPrompt({ ...nextStepPrompt, ...patch });
        return (
          <div className="modal-overlay" onClick={close}>
            <div className="modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
              <h3>{c.name && c.name !== 'Coaching Staff' ? `${c.name} replied` : `${c.school} replied`}. Set a next step?</h3>
              <div className="hint" style={{ marginBottom: 12 }}>
                What did they ask for, and when? You&apos;ll get an email that day, and it stays on your roster until
                it&apos;s done.
              </div>
              <div className="field">
                <label>Next step</label>
                <input
                  autoFocus
                  placeholder="e.g. Register for their camp and email Coach first"
                  value={nextStepPrompt.note}
                  onChange={(e) => set({ note: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                <button type="button" className={nextStepPrompt.date === nextStepShortcut('two-weeks') ? 'btn small' : 'btn ghost small'} onClick={() => set({ date: nextStepShortcut('two-weeks') })}>
                  In 2 weeks
                </button>
                <button type="button" className={nextStepPrompt.date === nextStepShortcut('camp-season') ? 'btn small' : 'btn ghost small'} onClick={() => set({ date: nextStepShortcut('camp-season') })}>
                  Jan 15 · camp season
                </button>
              </div>
              <div className="field">
                <label>Or pick a date</label>
                <input type="date" value={nextStepPrompt.date} onChange={(e) => set({ date: e.target.value })} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn ghost" onClick={close}>Not now</button>
                <button
                  type="button"
                  className="btn gold"
                  disabled={!nextStepPrompt.date}
                  onClick={async () => { if (await saveNextStep(c.id, nextStepPrompt.date, nextStepPrompt.note)) close(); }}
                >
                  Save next step
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ---------- SCHEDULE MODAL ---------- */}
      {eventModalOpen && (
        <div className="modal-overlay" onClick={() => setEventModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editingEventId ? 'Edit date' : 'Add a date'}</h3>
            <form onSubmit={saveEvent}>
              <div className="field-row">
                <div className="field">
                  <label>Date</label>
                  <input type="date" value={eventForm.date} onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })} />
                </div>
                <div className="field">
                  <label>Last day <span className="hint">(tournaments only)</span></label>
                  <input type="date" value={eventForm.end_date} onChange={(e) => setEventForm({ ...eventForm, end_date: e.target.value })} />
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label>What is it?</label>
                  <select value={eventForm.kind} onChange={(e) => setEventForm({ ...eventForm, kind: e.target.value })}>
                    {EVENT_KINDS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Time <span className="hint">(optional, shown with Full details)</span></label>
                  <input value={eventForm.time_note} onChange={(e) => setEventForm({ ...eventForm, time_note: e.target.value })} placeholder="6pm, or Court 3 at 9am" />
                </div>
              </div>
              <div className="field">
                <label>Title</label>
                <input value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} placeholder="vs Durango, or USA Preps Showcase" />
              </div>
              <div className="field">
                <label>Where <span className="hint">(optional, the city is enough)</span></label>
                <input value={eventForm.location} onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })} placeholder="Henderson, NV" />
              </div>
              <div className="field">
                <label>Anything else a coach should know <span className="hint">(optional, shown with Full details)</span></label>
                <input value={eventForm.note} onChange={(e) => setEventForm({ ...eventForm, note: e.target.value })} placeholder="Jersey #4, playing up on the 17U team" />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn ghost" onClick={() => setEventModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn gold">{editingEventId ? 'Save' : 'Add to my profile'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------- FILM MODAL ---------- */}
      {filmModalOpen && (
        <div className="modal-overlay" onClick={() => setFilmModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editingFilmId ? 'Edit Film' : 'Add Film'}</h3>
            <form onSubmit={saveFilm}>
              <div className="field">
                <label>Title</label>
                <input value={filmForm.title} onChange={(e) => setFilmForm({ ...filmForm, title: e.target.value })} />
              </div>
              <div className="field">
                <label>Link (Hudl, YouTube, Google Drive) · optional</label>
                <input value={filmForm.url} onChange={(e) => setFilmForm({ ...filmForm, url: e.target.value })} placeholder="https://" />
                <FilmLinkNote url={filmForm.url} onAnswer={(now) => setFilmAnswers((old) => mergeAnswers(old, now))} />
              </div>
              <div className="field">
                <label>Or upload a video file</label>
                <input type="file" accept="video/*" onChange={uploadFilmFile} />
                <div className="hint hint-sm" style={{ marginTop: 6 }}>{filmUploadStatus || 'Up to 5GB (full games welcome). Creates a unique link you can send to coaches.'}</div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label>Sport / event</label>
                  <input value={filmForm.sport} onChange={(e) => setFilmForm({ ...filmForm, sport: e.target.value })} />
                </div>
                <div className="field">
                  <label>Type</label>
                  <select value={filmForm.category || ''} onChange={(e) => setFilmForm({ ...filmForm, category: e.target.value })}>
                    <option value="">Not sure</option>
                    <option value="highlight">Highlight reel or clips</option>
                    <option value="full_game">Full game, unedited</option>
                  </select>
                </div>
              </div>
              <div className="field-row" style={{ gridTemplateColumns: '1.4fr 1fr' }}>
                <div className="field">
                  <label>Season or date</label>
                  <input value={filmForm.season || ''} onChange={(e) => setFilmForm({ ...filmForm, season: e.target.value })} placeholder="2025-26 Varsity" />
                </div>
                <div className="field">
                  <label>Jersey #</label>
                  <input value={filmForm.jersey_number || ''} onChange={(e) => setFilmForm({ ...filmForm, jersey_number: e.target.value })} placeholder="12" />
                </div>
              </div>
              <div className="field">
                <label>Notes</label>
                <textarea value={filmForm.description} onChange={(e) => setFilmForm({ ...filmForm, description: e.target.value })} />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer', marginBottom: 4 }}>
                <input type="checkbox" style={{ width: 'auto' }} checked={!!filmForm.is_pinned} onChange={(e) => setFilmForm({ ...filmForm, is_pinned: e.target.checked })} />
                <span>Pin this to the top of my profile (your main reel)</span>
              </label>
              <div className="modal-actions">
                <button type="button" className="btn ghost" onClick={() => setFilmModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn gold">
                  Save Film
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------- TEMPLATE MODAL ---------- */}
      {templateModalOpen && (
        <div className="modal-overlay" onClick={() => setTemplateModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editingTemplateId ? 'Edit Template' : 'New Template'}</h3>
            <form onSubmit={saveTemplate}>
              <div className="field">
                <label>Template name</label>
                <input value={templateForm.name} onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })} />
              </div>
              <div className="field">
                <label>Subject line</label>
                <input value={templateForm.subject} onChange={(e) => setTemplateForm({ ...templateForm, subject: e.target.value })} />
              </div>
              <div className="field">
                <label>Body</label>
                <textarea style={{ minHeight: 160 }} value={templateForm.body} onChange={(e) => setTemplateForm({ ...templateForm, body: e.target.value })} />
              </div>
              <div className="hint" style={{ marginBottom: 6 }}>
                Click a tag to drop it in. <b>{'{{profile_link}}'}</b> becomes your public
                profile: film, stats and contact on one page. It fills in as blank until you
                publish that page in My Info, so a coach never gets a dead link.
              </div>
              <div className="merge-tags">
                {/* profile_link has worked in fillMergeTags since the tag was added
                    but was never listed here, so the one tag that puts an
                    athlete's film in front of a coach was invisible unless you
                    happened to type it. It leads the list because it is the
                    thing worth putting in the first two lines. */}
                {['profile_link', 'schedule', 'coach_last', 'vitals', 'stat_line', 'academics', 'tagline', 'location', 'school', 'your_name', 'grad_year', 'sport', 'position', 'height', 'gpa', 'key_stats', 'club_team', 'ncaa_id', 'my_school', 'coach_name'].map((tag) => (
                  <span className="merge-tag" key={tag} style={{ cursor: 'pointer' }} onClick={() => insertTag(tag)}>
                    {`{{${tag}}}`}
                  </span>
                ))}
              </div>
              <div className="modal-actions">
                <button type="button" className="btn ghost" onClick={() => setTemplateModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn gold">
                  Save Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------- CAMP MODAL ---------- */}
      {campModalOpen && (
        <div className="modal-overlay" onClick={() => setCampModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editingCampId ? 'Edit Camp' : 'Add Camp'}</h3>
            <form onSubmit={saveCamp}>
              <div className="field">
                <label>Camp / showcase name</label>
                <input value={campForm.name} onChange={(e) => setCampForm({ ...campForm, name: e.target.value })} />
              </div>
              <div className="field-row">
                <div className="field">
                  <label>Type</label>
                  <select value={campForm.type} onChange={(e) => setCampForm({ ...campForm, type: e.target.value })}>
                    {CAMP_TYPE_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Status</label>
                  <select value={campForm.status} onChange={(e) => setCampForm({ ...campForm, status: e.target.value })}>
                    {CAMP_STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s[0].toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label>Location</label>
                  <input value={campForm.location} onChange={(e) => setCampForm({ ...campForm, location: e.target.value })} placeholder="City, State" />
                </div>
                <div className="field">
                  <label>Dates</label>
                  <input value={campForm.dates} onChange={(e) => setCampForm({ ...campForm, dates: e.target.value })} />
                </div>
              </div>
              <div className="field">
                <label>Website / registration link</label>
                <input value={campForm.url} onChange={(e) => setCampForm({ ...campForm, url: e.target.value })} placeholder="https://" />
              </div>
              <div className="field">
                <label>Notes</label>
                <textarea value={campForm.notes} onChange={(e) => setCampForm({ ...campForm, notes: e.target.value })} />
              </div>
              {/* Only offered once someone has been. Asking how a camp went
                  before it happens is noise, the same reason the prompt that
                  normally collects this only fires on 'attended'. */}
              <div className="field" style={{ display: campForm.status === 'attended' ? 'block' : 'none' }}>
                <label>How it went</label>
                <textarea
                  rows={4}
                  value={campForm.recap}
                  onChange={(e) => setCampForm({ ...campForm, recap: e.target.value })}
                  placeholder="Who you talked to, how you played, anything to remember."
                />
              </div>
              <div className="field">
                <label>Coaches you connected with here</label>
                <select
                  multiple
                  value={campForm.coachIds}
                  onChange={(e) =>
                    setCampForm({ ...campForm, coachIds: Array.from(e.target.selectedOptions).map((o) => o.value) })
                  }
                  style={{ minHeight: 90 }}
                >
                  {coaches.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} · {c.school || 'no school set'}
                    </option>
                  ))}
                </select>
                <div className="hint" style={{ marginTop: 4 }}>
                  Cmd/Ctrl-click to select more than one. Ties this camp to coaches already on your roster.
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn ghost" onClick={() => setCampModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn gold">
                  Save Camp
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
    </>
  );
}
