import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { COURSES, SCHOOLS } from '../data/mockData';
import { PageHero } from '../components/PageHero';
import { CourseIntroductionCard } from '../components/CourseIntroductionCard';
import { ProfessionalCoursesSection } from '../components/ProfessionalCoursesSection';
import { getCourseCover, INTENSIVE_COURSES } from '../data/courseIntroductions';
import { FACULTIES, getCourseSchool, searchFacultyCatalogue, SPECIALISED_COURSE_COUNT } from '../lib/facultyCatalogue';
import { SchoolsFacultiesView } from './SchoolsFacultiesView';
import { intensivePurchaseFor, useEnrollment } from '../lib/useEnrollment';
import { useContentCollection } from '../lib/useContent';
import { cheapestPackageFor, formatNaira, type CourseLevel } from '../lib/pricing';
import {
  COURSE_LADDER_STEPS,
  COURSE_LADDER_SUMMARY,
  fastTrackPlanFor,
} from '../lib/courseLadder';
import {
  BookOpen,
  ChevronRight,
  Star,
  Clock,
  Lock,
  LockOpen,
  ArrowRight,
  CircleCheck,
} from 'lucide-react';

const LEVELS = ['All', 'Emerging Leaders', 'Executive', 'Frontier', 'Senior Directorate', 'Elite'] as const;

const COHORT_COURSE_IDS = [
  'growth-foundation-cohort',
  'growth-accelerator',
  'executive-circle',
  'elite-council',
] as const;

const isCohortCourse = (course: { id: string }) =>
  COHORT_COURSE_IDS.includes(course.id as (typeof COHORT_COURSE_IDS)[number]);

const COHORT_CARD_STYLES: Record<
  (typeof COHORT_COURSE_IDS)[number],
  {
    card: string;
    label: string;
    labelClass: string;
    levelClass: string;
    lockClass: string;
  }
> = {
  'growth-foundation-cohort': {
    card: 'border-amber-300 bg-amber-50/70 hover:border-amber-400 shadow-amber-100/70',
    label: 'Foundation pathway',
    labelClass: 'bg-amber-500 text-slate-950',
    levelClass: 'bg-white text-amber-800 border-amber-200',
    lockClass: 'bg-amber-500 text-slate-950 border-amber-300',
  },
  'growth-accelerator': {
    card: 'border-emerald-300 bg-emerald-50/70 hover:border-emerald-400 shadow-emerald-100/70',
    label: 'Implementation pathway',
    labelClass: 'bg-emerald-600 text-white',
    levelClass: 'bg-white text-emerald-800 border-emerald-200',
    lockClass: 'bg-emerald-600 text-white border-emerald-300',
  },
  'executive-circle': {
    card: 'border-slate-400 bg-slate-100 hover:border-slate-500 shadow-slate-200/80',
    label: 'Executive pathway',
    labelClass: 'bg-slate-950 text-amber-300',
    levelClass: 'bg-white text-slate-800 border-slate-300',
    lockClass: 'bg-slate-950 text-amber-300 border-slate-700',
  },
  'elite-council': {
    card: 'border-amber-400 bg-gradient-to-br from-white via-amber-50/80 to-slate-100 hover:border-amber-500 shadow-amber-100/80',
    label: 'Elite pathway',
    labelClass: 'bg-amber-400 text-slate-950',
    levelClass: 'bg-white text-slate-800 border-amber-300',
    lockClass: 'bg-white text-amber-700 border-amber-300',
  },
};

export const CoursesView: React.FC = () => {
  const [level, setLevel] = useState<(typeof LEVELS)[number]>('All');
  const [school, setSchool] = useState('All');
  const [query, setQuery] = useState('');
  const { canAccessLevel, currentPackageName, coursesExpireAt, entitlements } = useEnrollment();
  const managedCourses = useContentCollection('course', COURSES);

  const courses = managedCourses.items.filter((c) => {
    const matchLevel = level === 'All' || c.level === level;
    const matchSchool = school === 'All' || getCourseSchool(c)?.id === school;
    const matchQuery =
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.description.toLowerCase().includes(query.toLowerCase());
    return matchLevel && matchSchool && matchQuery;
  });

  const cohortCourses = courses
    .filter(isCohortCourse)
    .sort((a, b) =>
      COHORT_COURSE_IDS.indexOf(a.id as (typeof COHORT_COURSE_IDS)[number]) -
      COHORT_COURSE_IDS.indexOf(b.id as (typeof COHORT_COURSE_IDS)[number])
    );
  const specializedCourses = courses.filter((course) => !isCohortCourse(course));
  const foundationCourse = managedCourses.items.find((course) => course.id === 'growth-foundation-cohort');
  const foundationIntensivePlan = fastTrackPlanFor('mini');
  const intensiveCourses = INTENSIVE_COURSES.filter((course) =>
    (level === 'All' || level === foundationCourse?.level) &&
    (school === 'All' || (foundationCourse && school === getCourseSchool(foundationCourse)?.id)) &&
    `${course.title} ${course.description}`.toLowerCase().includes(query.trim().toLowerCase())
  );
  const hasDirectoryMatches = (Boolean(query.trim()) || school !== 'All') && searchFacultyCatalogue(query)
    .some(faculty => faculty.schools.some(entry => (school === 'All' || entry.id === school) && entry.courses.length > 0));

  const renderCourseCard = (course: (typeof courses)[number]) => {
    const unlocked = canAccessLevel(course.level as CourseLevel);
    // Names the specific package that opens this course, so a locked
    // card is an answer ("Growth Accelerator unlocks this") rather than a wall.
    const unlockedBy = cheapestPackageFor(course.level as CourseLevel);
    const cohortStyle = isCohortCourse(course)
      ? COHORT_CARD_STYLES[course.id as (typeof COHORT_COURSE_IDS)[number]]
      : null;
    const isEliteCohort = course.id === 'elite-council';
    const eliteSurfaceClass = isEliteCohort ? 'bg-white/90 border-amber-200' : 'bg-white/80 border-slate-200';
    const eliteChipClass = isEliteCohort
      ? 'bg-white border-amber-200 text-slate-700'
      : 'bg-white border-slate-200 text-slate-600';

    return (
      <Link
        key={course.id}
        to={`/courses/${course.id}`}
        className={`scroll-card reference-card motion-pressable group border shadow-sm overflow-hidden flex flex-col transition-all ${
          cohortStyle
            ? cohortStyle.card
            : unlocked
              ? 'bg-white border-emerald-200 hover:border-emerald-300'
              : 'bg-white border-slate-200 hover:border-amber-300'
        }`}
      >
        <div className="reference-card-media relative overflow-hidden">
          <img
            src={course.heroImage}
            alt={course.title}
            className={`scroll-card-image w-full h-full object-cover transition-all duration-500 ${
              unlocked ? 'opacity-95' : 'opacity-75'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent" />
          <span className="reference-card-pill absolute left-4 top-4 max-w-[55%] whitespace-normal leading-snug">
            {getCourseSchool(course)?.title ?? course.schoolName}
          </span>

          {unlocked ? (
            <span className="absolute top-3 right-3 flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-bold">
              <LockOpen className="w-3 h-3" /> UNLOCKED
            </span>
          ) : (
            <span
              className={`absolute top-3 right-3 flex items-center justify-center w-7 h-7 rounded-full ${
                cohortStyle?.lockClass ?? 'bg-slate-950/80 border border-amber-500/40'
              }`}
            >
              <Lock className={`w-3.5 h-3.5 ${cohortStyle ? '' : 'text-amber-400'}`} />
            </span>
          )}

          {course.featured && (
            <span className="absolute bottom-3 left-3 text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-bold">
              FLAGSHIP
            </span>
          )}
        </div>

        <div className="reference-card-body flex flex-col flex-1">
          {cohortStyle && (
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className={`rounded-full px-3 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider ${cohortStyle.labelClass}`}>
                {cohortStyle.label}
              </span>
              <span className={`text-[11px] font-mono px-2.5 py-1 rounded border ${cohortStyle.levelClass}`}>
                Cohort
              </span>
            </div>
          )}
          <div className={`flex items-center justify-between mb-2 ${cohortStyle ? 'text-xs' : 'text-[11px]'}`}>
            <span
              className={`font-mono rounded border ${
                cohortStyle ? 'px-2.5 py-1' : 'px-2 py-0.5'
              } ${
                cohortStyle?.levelClass ?? 'bg-slate-100 text-slate-600 border-slate-300'
              }`}
            >
              {course.level}
            </span>
            <span className={`flex items-center gap-1 font-mono ${isEliteCohort ? 'text-amber-700' : 'text-amber-600'}`}>
              <Star className="w-3.5 h-3.5 fill-amber-400" /> {course.rating}
            </span>
          </div>
          <h4 className={`reference-card-title ${cohortStyle ? 'sm:text-2xl' : ''} transition-colors mb-2 ${
            isEliteCohort ? 'text-slate-950 group-hover:text-amber-700' : 'text-slate-900 group-hover:text-amber-700'
          }`}>
            {course.title}
          </h4>
          <p className={`reference-card-copy ${cohortStyle ? 'line-clamp-3' : 'line-clamp-3'} mb-4 flex-1 ${isEliteCohort ? 'text-slate-600' : ''}`}>
            {course.description}
          </p>
          {course.modules.length > 0 && (
            <div className={`mb-4 rounded-xl border ${cohortStyle ? 'p-4 space-y-3' : 'p-3 space-y-2'} ${
              eliteSurfaceClass
            }`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`${cohortStyle ? 'text-xs' : 'text-[10px]'} font-mono uppercase tracking-wider ${isEliteCohort ? 'text-slate-600' : 'text-slate-500'}`}>
                  Course preview
                </span>
                <span className={`${cohortStyle ? 'text-xs' : 'text-[10px]'} font-mono text-amber-700`}>
                  {course.modules.length} modules
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {course.modules.slice(0, 4).map((module) => (
                  <span
                    key={module.title}
                    className={`rounded-full border ${cohortStyle ? 'px-2.5 py-1.5 text-[11px]' : 'px-2 py-1 text-[10px]'} ${
                      eliteChipClass
                    }`}
                  >
                    {module.title}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className={`pt-4 border-t flex items-center justify-between ${cohortStyle ? 'text-sm' : 'text-xs'} ${
            isEliteCohort ? 'border-amber-200' : 'border-slate-200'
          }`}>
            <span className={`flex items-center gap-1.5 font-mono ${isEliteCohort ? 'text-slate-600' : 'text-slate-500'}`}>
              <Clock className="w-3.5 h-3.5" /> {course.duration}
            </span>
            {unlocked ? (
              <span className="text-emerald-600 font-bold flex items-center gap-1">
                Start <ChevronRight className="w-3.5 h-3.5" />
              </span>
            ) : (
              <span className={`font-mono flex items-center gap-1 ${isEliteCohort ? 'text-amber-700' : 'text-slate-500'}`}>
                <Lock className="w-3 h-3" />
                {unlockedBy.name} unlocks this
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <PageHero
        eyebrow="Curriculum Catalog"
        icon={<BookOpen className="w-4 h-4" />}
        title={<>Executive Programs & Courses</>}
        subtitle={`Explore learning pathways across ${FACULTIES.length} faculties and ${SCHOOLS.length} specialized schools - from live cohorts to self-paced courses.`}
        imageSrc="/scenes/bootcamp-team.jpg"
      />

      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
        <a
          href="#cohort-programs"
          className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-950 shadow-sm transition-colors hover:bg-amber-100 sm:px-5"
        >
          <span>Looking for a cohort? Explore our cohort programmes first.</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </a>
      </div>

      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/courses/leadership" className="mb-6 flex min-h-11 flex-wrap items-center justify-between gap-3 border-y border-slate-200 py-3 text-sm font-bold text-amber-800 hover:text-slate-950">
          <span>School of Leadership: individual course prices</span><ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
        <a href="#complete-course-directory" className="mb-6 flex min-h-11 items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900 hover:bg-amber-100">
          <span>Browse all {SPECIALISED_COURSE_COUNT} courses and subject areas</span><ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </a>
        {/*
          Enrolment banner. Stated up front rather than discovered one locked
          card at a time, so nobody browses the catalogue believing it is open.
        */}
        {currentPackageName ? (
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
            <p className="flex items-center gap-2 text-xs text-emerald-800">
              <CircleCheck className="w-4 h-4 shrink-0" />
              <span>
                <strong className="font-bold">{currentPackageName}</strong> package
                active
                {coursesExpireAt &&
                  ` - access until ${coursesExpireAt.toLocaleDateString('en-NG', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}`}
                .
              </span>
            </p>
            <Link
              to="/pricing"
              className="motion-pressable text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1 whitespace-nowrap"
            >
              Upgrade for more <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 text-white shadow-lg">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="text-sm font-serif font-bold">
                  Growth Ladder courses unlock with a package
                </p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  The individual courses above have their own enrolment fees. Choose a Growth Ladder package from{' '}
                  {formatNaira(cheapestPackageFor('Emerging Leaders').amountKobo)} to
                  start learning.
                </p>
              </div>
            </div>
            <Link
              to="/pricing"
              className="motion-pressable px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
            >
              See packages <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10">
          <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-xl border border-slate-200 text-xs font-medium">
              {LEVELS.map((l) => (
                <button
                  key={l}
                  onClick={() => setLevel(l)}
                  className={`motion-pressable px-3.5 py-2 rounded-lg transition-all ${
                    level === l ? 'bg-amber-500 text-slate-950 font-bold shadow' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                {l}
              </button>
            ))}
          </div>

          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
            <select
              aria-label="Filter by school"
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              className="min-w-0 w-full sm:max-w-56 bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500"
            >
              <option value="All">All Schools</option>
              {FACULTIES.map((faculty) => (
                <optgroup key={faculty.number} label={faculty.title}>
                  {faculty.schools.map(school => <option key={school.id} value={school.id}>{school.title}</option>)}
                </optgroup>
              ))}
            </select>
            <input
              aria-label="Search courses"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search programs..."
              className="motion-search min-w-0 w-full sm:w-44 bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {cohortCourses.length > 0 && (
          <section id="cohort-programs" className="mb-12 scroll-mt-24">
            <div className="mb-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
              <div>
                <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-amber-700">
                  Main packages
                </p>
                <h2 className="mt-1 text-2xl sm:text-3xl font-serif font-bold text-slate-950">
                  Cohort Programs
                </h2>
              </div>
              <p className="max-w-xl text-sm leading-relaxed text-slate-500">
                {COURSE_LADDER_SUMMARY}
              </p>
            </div>
            <div className="mb-5 grid grid-cols-1 md:grid-cols-4 gap-3">
              {COURSE_LADDER_STEPS.map((step) => (
                <div
                  key={step.packageCode}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-700">
                    Level {step.level}
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {cheapestPackageFor(
                      step.packageCode === 'mini'
                        ? 'Emerging Leaders'
                        : step.packageCode === 'medium'
                          ? 'Executive'
                          : step.packageCode === 'maxi'
                            ? 'Senior Directorate'
                            : 'Elite'
                    ).name}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                    {step.prerequisiteCertificateNames.length
                      ? `Requires verification of ${step.prerequisiteCertificateNames.join(', ')}.`
                      : 'No previous certificate required.'}
                  </p>
                </div>
              ))}
            </div>
            <div className="scroll-card-grid grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              {cohortCourses.map(renderCourseCard)}
            </div>
          </section>
        )}

        <ProfessionalCoursesSection />

        {(specializedCourses.length > 0 || intensiveCourses.length > 0) && (
          <section>
            <div className="mb-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
              <div>
                <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-500">
                  Additional learning tracks
                </p>
                <h2 className="mt-1 text-2xl sm:text-3xl font-serif font-bold text-slate-950">
                  Specialized Growth Courses
                </h2>
              </div>
              <p className="max-w-xl text-sm leading-relaxed text-slate-500">
                Focused courses that deepen skills across leadership, finance, AI, career growth and business execution. The two-week pathways below are selected-module extracts from Growth Foundation.
              </p>
            </div>
            {intensiveCourses.length > 0 && <div className="mb-10 border-y border-emerald-200 bg-emerald-50/60 px-4 py-6 sm:px-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-amber-800">
                    Two-week fast-track intensives
                  </p>
                  <h3 className="mt-1 text-xl sm:text-2xl font-serif font-bold text-slate-950">Two weeks. A focused next step.</h3>
                </div>
                <p className="max-w-xl text-sm leading-relaxed text-slate-600">
                  Choose a specific pathway when you need a concentrated outcome. Each intensive covers selected modules from its source cohort and awards an Intensive Completion Certificate.
                </p>
              </div>
              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {intensiveCourses.map((specializedCourse) => {
                  const purchase = intensivePurchaseFor(entitlements, specializedCourse.id);
                  const active = Boolean(purchase?.intensiveAccess && Date.parse(purchase.intensiveAccess.expiresAt) > Date.now());
                  const modules = specializedCourse.moduleTitles
                    .map((title) => foundationCourse?.modules.find((module) => module.title === title))
                    .filter((module): module is NonNullable<typeof module> => Boolean(module));

                  return (
                    <CourseIntroductionCard
                      key={specializedCourse.id}
                      id={specializedCourse.id}
                      title={specializedCourse.title}
                      description={specializedCourse.description}
                      cover={specializedCourse.cover}
                      eyebrow="Two-week intensive"
                      duration="2 weeks"
                      detail={formatNaira(foundationIntensivePlan.amountKobo)}
                      accessNote={active ? 'Your paid intensive is ready to open.' : 'From Growth Foundation. Intensive Completion Certificate.'}
                      secondaryAction={{ label: active ? 'My intensives' : 'Self-paced', to: active ? '/intensives' : `/checkout/${foundationIntensivePlan.code}?intensive=${specializedCourse.id}&delivery=self-paced` }}
                      primaryAction={{ label: active ? 'Open classroom' : 'Live class', to: active ? `/lms/${specializedCourse.id}` : `/checkout/${foundationIntensivePlan.code}?intensive=${specializedCourse.id}&delivery=live-class` }}
                    >
                      <ul className="mt-4 space-y-2 text-xs text-slate-600">
                        {modules.map((module) => (
                          <li key={module.title} className="flex items-start gap-2"><CircleCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />{module.title}</li>
                        ))}
                      </ul>
                    </CourseIntroductionCard>
                  );
                })}
              </div>
            </div>}
            {specializedCourses.length > 0 && <h3 className="mb-5 text-xl font-serif font-bold text-slate-950">Single courses & specialized tracks</h3>}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {specializedCourses.map((course) => {
                const unlocked = canAccessLevel(course.level as CourseLevel);
                const unlockedBy = cheapestPackageFor(course.level as CourseLevel);
                return <CourseIntroductionCard key={course.id}
                  id={course.id} title={course.title} description={course.description}
                  cover={getCourseCover(course)} eyebrow={getCourseSchool(course)?.title ?? course.schoolName}
                  duration={course.duration} detail={course.format}
                  accessNote={unlocked ? `Included in your ${currentPackageName} package.` : `${unlockedBy.name} package required.`}
                  secondaryAction={{ label: 'More info', to: `/courses/${course.id}` }}
                  primaryAction={{ label: unlocked ? 'Open course' : 'Enrol now', to: unlocked ? `/courses/${course.id}` : `/checkout/${unlockedBy.code}` }}
                />;
              })}
            </div>
          </section>
        )}

        {courses.length === 0 && intensiveCourses.length === 0 && !hasDirectoryMatches && (
          <div className="text-center py-16 text-slate-500 text-sm">
            {managedCourses.error ?? 'No programs match your filters.'}
          </div>
        )}

        <div id="complete-course-directory" className="mt-12 scroll-mt-24">
          <SchoolsFacultiesView embedded searchQuery={query} schoolId={school === 'All' ? undefined : school} onSearchQueryChange={setQuery} />
        </div>

        {/* Tuition is published, not gated behind a sales call. */}
        {!currentPackageName && (
          <div className="mt-12 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-white to-slate-50 border border-amber-300 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1">
              <h3 className="text-xl font-serif font-bold text-slate-900">
                Ready to start?
              </h3>
              <p className="text-sm text-slate-500">
                Four packages, published prices, and a clear certificate ladder. Start
                from Growth Foundation or choose a two-week intensive for selected modules.
              </p>
            </div>
            <Link
              to="/pricing"
              className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm whitespace-nowrap flex items-center gap-2 transition-colors"
            >
              View packages <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </section>
    </div>
  );
};
