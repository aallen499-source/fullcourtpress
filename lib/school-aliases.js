// Schools whose questionnaire page and coach page use different names.
//
// The questionnaire catalogue (lib/questionnaires.js) and the staff directory
// (lib/staff-directory.js) come from different sources and name some schools
// differently, so the two pages for one school can have different addresses.
// For most schools that only costs a cross-link. For Virginia Tech it mattered:
// Google ranks /questionnaires/school/virginia-tech, while the coach page is
// /coaches/virginia-polytechnic-institute-and-state-university. Both pages keep
// their address; this map lets each find the other.
//
// Key: the coach page's slug. Value: the questionnaire page's slug.
// Added 2026-12-04 when the Virginia Tech football form was moved onto the
// Virginia Tech page.
const COACH_TO_QUESTIONNAIRE = {
  'virginia-polytechnic-institute-and-state-university': 'virginia-tech',
};

/** The questionnaire page slug for a coach page slug. */
export function questionnaireSlugForCoachPage(coachSlug) {
  return COACH_TO_QUESTIONNAIRE[coachSlug] || coachSlug;
}

/** The coach page slug for a questionnaire page slug. */
export function coachSlugForQuestionnairePage(questionnaireSlug) {
  for (const [coach, q] of Object.entries(COACH_TO_QUESTIONNAIRE)) {
    if (q === questionnaireSlug) return coach;
  }
  return questionnaireSlug;
}
