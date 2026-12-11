// School email addresses (shared by the sign-in page and My Info).
//
// School district accounts often refuse mail from outside the district. Dec 11
// 2026: a student on a district address (cusd200.org) asked for three codes;
// the first bounced and Resend suppressed the other two, so nothing arrived and
// nothing on screen said why. A guess from the address, so it only advises:
// district-style domains (k12, isd, usd, ccsd, sd + number, student, schools) or a
// student-number address (s80931@) on anything but the big personal providers.
const PERSONAL_MAIL = /@(gmail|googlemail|yahoo|icloud|me|mac|outlook|hotmail|live|msn|aol|proton|protonmail)\./i;
export const looksLikeSchoolEmail = (email) => {
  const e = String(email || '').trim();
  // .edu is a college address, which takes outside mail.
  if (!e.includes('@') || PERSONAL_MAIL.test(e) || /\.edu\s*$/i.test(e)) return false;
  return /@([a-z0-9-]+\.)*([a-z]*k12|[a-z]*sd\d*|students?|schools?)[.-]/i.test(e) || /^s?\d{4,}@/i.test(e);
};
