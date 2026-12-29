import { Link, Navigate, useParams } from 'react-router-dom';
import { PROFESSIONAL_COURSES } from '../data/professionalCourses';
import { formatNaira, PLANS } from '../lib/pricing';
import { leadershipPurchaseFor, useEnrollment } from '../lib/useEnrollment';
import { useLeadershipAvailability } from '../lib/useLeadershipAvailability';

export function ProfessionalCourseView() {
  const { courseId } = useParams();
  const course = PROFESSIONAL_COURSES.find(course => course.id === courseId);
  const { entitlements } = useEnrollment();
  const { available, outlines, loading, error } = useLeadershipAvailability(true, 'professional');
  if (!course) return <Navigate to="/courses" replace />;
  const purchase = leadershipPurchaseFor(entitlements, course.id);
  const active = purchase && Date.parse(purchase.leadershipAccess!.expiresAt) > Date.now();
  const priceConfirmed = course.feeNaira > 0;
  const target = purchase ? active ? available[course.id] : `/payment/callback?reference=${encodeURIComponent(purchase.reference)}` : priceConfirmed && available[course.id] ? `/checkout/${course.id}` : undefined;
  return <main className="bg-white text-slate-900">
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
      <Link to="/courses#professional-courses" className="inline-flex min-h-11 items-center text-sm font-semibold text-slate-600 hover:text-amber-800">← All courses</Link>
      <figure className="mt-4 overflow-hidden rounded-2xl bg-slate-100"><img src={course.image} alt={course.alt} width={1200} height={800} fetchPriority="high" className="aspect-[3/2] w-full object-cover object-[center_30%] sm:aspect-[21/9]" /></figure>
    </div>
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14 lg:px-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-amber-800">{course.category} <span aria-hidden="true">·</span> {course.code}</p>
        <h1 className="mt-3 max-w-3xl font-serif text-3xl font-bold leading-tight sm:text-4xl">{course.title}</h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">{course.summary}</p>
        <p className="mt-4 text-sm text-slate-500">{course.faculty}</p>
        {course.academicLevel && <section className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-5" aria-label="Course information">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-800">Course information</h2>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div><dt className="text-slate-500">Academic level</dt><dd className="mt-1 font-semibold">{course.academicLevel}</dd></div>
            <div><dt className="text-slate-500">Course type</dt><dd className="mt-1 font-semibold">{course.courseType}</dd></div>
            <div><dt className="text-slate-500">Recommended duration</dt><dd className="mt-1 font-semibold">{course.recommendedDuration}</dd></div>
            <div><dt className="text-slate-500">Delivery</dt><dd className="mt-1 font-semibold">Online self-paced learning</dd></div>
          </dl>
          {course.entryRequirements?.length && <div className="mt-5 border-t border-slate-200 pt-4">
            <h3 className="text-sm font-semibold">Entry requirements</h3>
            <ul className="mt-2 grid gap-2 text-sm leading-6 text-slate-600 sm:grid-cols-2">{course.entryRequirements.map(item => <li key={item} className="flex gap-2"><span className="text-amber-700" aria-hidden="true">•</span>{item}</li>)}</ul>
          </div>}
          {course.award && <p className="mt-5 border-t border-slate-200 pt-4 text-sm leading-6"><span className="font-semibold">Award:</span> {course.award}</p>}
        </section>}
        <section className="mt-10 border-t border-slate-200 pt-7">
          <h2 className="text-xl font-bold">What you will learn</h2>
          <ul className="mt-4 space-y-3">{course.outcomes.map(outcome => <li key={outcome} className="flex gap-3 text-sm leading-7 text-slate-700"><span aria-hidden="true" className="text-amber-700">✓</span>{outcome}</li>)}</ul>
        </section>
        <section className="mt-9 border-t border-slate-200 pt-7">
          <h2 className="text-xl font-bold">Who this course is for</h2><p className="mt-3 text-sm leading-7 text-slate-600">{course.audience}</p>
        </section>
        <section className="mt-9 border-t border-slate-200 pt-7" aria-labelledby="professional-outline-title">
          <h2 id="professional-outline-title" className="text-xl font-bold">Your course curriculum</h2>
          {loading ? <div className="mt-4 space-y-3" role="status" aria-label="Loading course outline">{[1,2,3].map(i => <div key={i} className="h-12 rounded-lg bg-slate-100 motion-safe:animate-pulse" />)}</div>
            : error ? <p role="status" className="mt-4 text-sm text-slate-600">The course outline is temporarily unavailable. Please reload this page.</p>
            : <ol className="mt-4 divide-y divide-slate-200 border-y border-slate-200">{(outlines[course.id] ?? []).map((title,i) => <li key={title} className="flex gap-4 py-4 text-sm leading-6"><span className="font-mono font-bold text-amber-800">{String(i+1).padStart(2,'0')}</span><span>{title}</span></li>)}</ol>}
        </section>
      </div>
      <aside className="h-fit rounded-2xl border border-amber-200 bg-[#fff8eb] p-6 lg:sticky lg:top-28">
        <p className="text-xs font-bold uppercase tracking-widest text-amber-800">{priceConfirmed ? 'One-time course fee' : 'Course fee'}</p>
        <p className="mt-2 text-4xl font-bold tracking-tight">{priceConfirmed ? formatNaira(PLANS[course.id].amountKobo) : 'Fee to be confirmed'}</p>
        <dl className="my-6 space-y-3 border-y border-amber-200 py-5 text-sm">
          {[['Course materials',course.hours],['Teaching modules',String(course.moduleCount)],['Delivery','Self-paced study'],['Knowledge check',course.assessmentDescription],['Practical application',course.applicationDescription]].map(([term,value]) => <div key={term} className="flex justify-between gap-4"><dt className="text-slate-600">{term}</dt><dd className="max-w-[11rem] text-right font-semibold">{value}</dd></div>)}
        </dl>
        {target ? <Link to={target} className="flex min-h-12 items-center justify-center rounded-lg bg-amber-500 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 active:scale-[0.98]">{purchase ? active ? 'Open my course' : 'Restore paid access' : `Enrol for ${formatNaira(PLANS[course.id].amountKobo)}`}</Link>
          : <p role="status" className="rounded-lg bg-white p-4 text-sm leading-6 text-slate-600">{!priceConfirmed ? 'Enrolment will open after the course fee is confirmed.' : loading ? 'Checking enrolment availability…' : error ? 'We could not check enrolment. Please reload before paying.' : 'Enrolment is temporarily unavailable.'}</p>}
        <p className="mt-4 text-xs leading-6 text-slate-600">Course materials open after verified payment. Practical competency review and certification follow the requirements in the original course. Live facilitation is arranged separately.</p>
        <Link to="/portal" className="mt-5 inline-block text-sm font-semibold text-amber-900 underline underline-offset-4">Already paid? Restore your access</Link>
      </aside>
    </div>
  </main>;
}
