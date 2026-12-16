// One school, two catalogue spellings, one page (lib/questionnaire-directory.js, Dec 16 2026).
import { createJiti } from 'jiti';
const jiti = createJiti(import.meta.url);
const { schoolIndex, schoolSlug, canonicalSchoolSlug } = await jiti.import('../lib/questionnaire-directory.js');
let failed = 0;
const ok = (name, cond) => { console.log(`  ${cond ? 'ok  ' : 'FAIL'}   ${name}`); if (!cond) failed++; };

const rows = [
  ['Biola', 'CA', 'D2', 'Women', 'Volleyball', 'https://a'],
  ['Biola University', 'CA', 'D2', 'Men', 'Basketball', 'https://b'],
  ['Biola University', 'CA', 'D2', 'Women', 'Soccer', 'https://c'],
  ['California (Berkeley)', 'CA', 'D1', 'Men', 'Baseball', 'https://d'],
  ['University of California, Berkeley', 'CA', 'D1', 'Women', 'Softball', 'https://e'],
  ['Boston College', 'MA', 'D1', 'Men', 'Football', 'https://f'],
  ['Boston University', 'MA', 'D1', 'Men', 'Basketball', 'https://g'],
];
const idx = schoolIndex(rows);
const keys = Object.keys(idx);
ok('Biola spellings share one page', idx['biola-university']?.rows.length === 3);
ok('short Biola slug is not listed', !keys.includes('biola'));
ok('old Biola slug still finds the school', idx['biola']?.slug === 'biola-university');
ok('Berkeley shows the name matching its address', idx['university-of-california-berkeley']?.name === 'University of California, Berkeley');
ok('Boston College and Boston University stay apart', keys.includes('boston-college') && keys.includes('boston-university'));
ok('four schools listed', keys.length === 4);
ok('schoolSlug maps the short name', schoolSlug('Stanford') === 'stanford-university');
ok('UCLA joins its long name', schoolSlug('UCLA') === 'university-of-california-los-angeles');
ok('Cal State LA joins its long name', schoolSlug('Cal State LA') === 'california-state-university-los-angeles');
ok('every alias points at a slug that is not itself an alias', Object.values((await jiti.import('../lib/questionnaire-directory.js')).SCHOOL_SLUG_ALIASES).every((v) => !canonicalSchoolSlug(v) || canonicalSchoolSlug(v) === v));
ok('canonicalSchoolSlug leaves others alone', canonicalSchoolSlug('auburn-university') === 'auburn-university');
if (failed) { console.log(`${failed} failed`); process.exit(1); }
console.log('school aliases: all passed');
