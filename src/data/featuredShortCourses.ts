import { LEADERSHIP_COURSES, type LeadershipCourseId } from './leadershipPricing';
import { leadershipCoursePreviews } from './leadershipCoursePreviews';
import { PROFESSIONAL_COURSES } from './professionalCourses';
import { AI_GENERATIVE_COURSE } from './aiGenerativeCourse';

function leadershipCard(id: LeadershipCourseId) {
  const course = LEADERSHIP_COURSES.find(course => course.id === id)!;
  const preview = leadershipCoursePreviews[id]!;
  return { ...course, ...preview, kind: 'leadership' as const, detailsUrl: `/courses/leadership?course=${id}`, moduleCount: undefined, hours: undefined };
}

const originalProfessionalIds = new Set<string>([
  'customer-relationship-service-excellence',
  'professional-ethics-workplace-integrity',
]);
const hiddenFromHomeProfessionalIds = new Set<string>([
  'governance-005', // Public Accountability
  'governance-014', // Policy Implementation
]);
// The combined AI course has its own homepage feature immediately below this
// collection; keep it in the main catalogue without repeating its homepage card.
const professionalCards = PROFESSIONAL_COURSES.filter(course =>
  course.id !== AI_GENERATIVE_COURSE.id && !hiddenFromHomeProfessionalIds.has(course.id)
).map(course => ({
  ...course, kind: 'professional' as const, detailsUrl: `/courses/${course.id}`,
}));

export const FEATURED_SHORT_COURSES = [
  ...professionalCards.filter(course => course.id === 'ai-002'),
  leadershipCard('leadership-001'),
  ...professionalCards.filter(course => course.id === 'ai-001'),
  leadershipCard('leadership-006'),
  ...professionalCards.filter(course => originalProfessionalIds.has(course.id)),
  ...professionalCards.filter(course => !['ai-001', 'ai-002'].includes(course.id) && !originalProfessionalIds.has(course.id)),
];

export const HOMEPAGE_PROMO_REGULAR_FEES: Readonly<Record<string, number>> = {
  'ai-002': 15_000,
  'leadership-001': 15_000,
  'ai-001': 15_000,
  'leadership-006': 15_000,
};
