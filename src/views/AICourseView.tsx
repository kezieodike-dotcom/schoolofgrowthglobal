import { Link } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, ShieldCheck } from 'lucide-react';
import { AI_GENERATIVE_COURSE as course, AI_GENERATIVE_MODULES } from '../data/aiGenerativeCourse';
import { PLANS, formatNaira } from '../lib/pricing';
import { leadershipPurchaseFor, useEnrollment } from '../lib/useEnrollment';
import { useLeadershipAvailability } from '../lib/useLeadershipAvailability';

export function AICourseView() {
  const { entitlements } = useEnrollment();
  const { available, loading, error } = useLeadershipAvailability(true, 'professional');
  const purchase = leadershipPurchaseFor(entitlements, course.id);
  const active = purchase && Date.parse(purchase.leadershipAccess!.expiresAt) > Date.now();
  const target = purchase ? active ? available[course.id] : `/payment/callback?reference=${encodeURIComponent(purchase.reference)}` : available[course.id] ? `/checkout/${course.id}` : undefined;
  const fee = formatNaira(PLANS[course.id].amountKobo);
  const action = purchase ? active ? 'Open my course' : 'Restore my access' : `Enrol for ${fee}`;
  return <main className="bg-[#faf8f2] text-stone-900">
    <section className="border-b border-stone-200">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-5 sm:px-6 sm:pb-16 lg:px-8">
        <Link to="/courses#professional-courses" className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-stone-600 hover:text-amber-800"><ArrowLeft aria-hidden="true" className="h-4 w-4" /> All courses</Link>
        <div className="mt-5 grid items-center gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-amber-800">School of Artificial Intelligence</p>
            <h1 className="mt-5 max-w-2xl font-serif text-[2.5rem] font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.6rem]">Artificial Intelligence <span className="text-amber-800">and Generative AI</span></h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-stone-600">Understand the ideas behind AI, explore how it works alongside people and discover its uses across industries. Six connected modules. One complete course.</p>
            <div className="mt-7 flex flex-wrap gap-3 text-xs font-semibold">
              {['6 teaching modules', 'Self-paced learning', 'All materials included'].map(item => <span key={item} className="border-l-2 border-amber-500 pl-3 pr-2 py-1">{item}</span>)}
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
              {target ? <Link to={target} className="inline-flex min-h-12 items-center gap-3 rounded-lg bg-amber-400 px-5 py-3 text-sm font-bold text-stone-950 hover:bg-amber-300 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700">{purchase ? active ? 'Start learning' : 'Restore access' : `Enrol now · ${fee}`}<ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
                : <a href="#ai-enrolment" className="inline-flex min-h-12 items-center gap-3 rounded-lg bg-amber-400 px-5 py-3 text-sm font-bold text-stone-950 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700">See enrolment details<ArrowDown aria-hidden="true" className="h-4 w-4" /></a>}
              <a href="#ai-curriculum" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-stone-800 underline decoration-stone-300 underline-offset-4 hover:decoration-amber-600">View curriculum <ArrowDown aria-hidden="true" className="h-4 w-4" /></a>
            </div>
            <p className="mt-3 text-xs text-stone-500">One payment includes all six modules.</p>
          </div>
          <figure className="overflow-hidden rounded-2xl bg-stone-200">
            <img src={course.image} alt={course.alt} width={1536} height={1024} fetchPriority="high" className="aspect-[3/2] w-full object-cover" />
            <figcaption className="flex items-start gap-3 bg-[#171b1a] px-5 py-4 text-xs leading-6 text-stone-200"><BookOpen aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-amber-300" /><span>A practical introduction to the technology shaping work, learning and everyday life.</span></figcaption>
          </figure>
        </div>
      </div>
    </section>
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-16 lg:px-8">
      <div className="min-w-0">
        <section aria-labelledby="ai-outcomes">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-800">Your learning outcomes</p>
          <h2 id="ai-outcomes" className="mt-3 font-serif text-3xl font-semibold">Build a clear understanding of AI.</h2>
          <ul className="mt-6 space-y-4">{course.outcomes.map(outcome => <li key={outcome} className="flex gap-3 text-sm leading-7 text-stone-700"><Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-amber-800" /><span>{outcome}</span></li>)}</ul>
        </section>
        <section id="ai-curriculum" aria-labelledby="ai-curriculum-heading" className="scroll-mt-28 mt-12 border-t border-stone-200 pt-9">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-800">Your complete curriculum</p><h2 id="ai-curriculum-heading" className="mt-3 font-serif text-3xl font-semibold">Six modules. One learning journey.</h2></div><span className="text-xs font-semibold text-stone-500">All included in {fee}</span></div>
          <p className="mt-4 text-sm leading-7 text-stone-600">Work through the original course materials in order, and return to the lessons whenever you need to review a topic.</p>
          <ol className="mt-6 divide-y divide-stone-200 border-y border-stone-200">{AI_GENERATIVE_MODULES.map((module, index) => <li key={module.title}>
            <details className="group py-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-start gap-4 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700 [&::-webkit-details-marker]:hidden"><span className="mt-0.5 font-mono text-sm font-bold text-amber-800">{String(index + 1).padStart(2, '0')}</span><h3 className="flex-1 text-base font-semibold leading-7">{module.title}</h3><ChevronDown aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-stone-500 group-open:rotate-180" /></summary>
              <p className="mt-2 pl-8 text-sm leading-7 text-stone-600">{module.description}</p>
            </details>
          </li>)}</ol>
        </section>
        <section aria-labelledby="ai-audience" className="mt-10 border-t border-stone-200 pt-8"><h2 id="ai-audience" className="font-serif text-2xl font-semibold">Made for curious minds and practical thinkers.</h2><p className="mt-4 text-sm leading-7 text-stone-600">{course.audience}</p></section>
        <section aria-labelledby="ai-how-it-works" className="mt-10 border-t border-stone-200 pt-8"><h2 id="ai-how-it-works" className="font-serif text-2xl font-semibold">From enrolment to your first lesson.</h2><ol className="mt-5 space-y-4 text-sm leading-7 text-stone-700"><li><strong>1. Enrol once.</strong> Enter your details and pay the complete {fee} course fee through secure checkout.</li><li><strong>2. Open your classroom.</strong> Verified payment unlocks all six modules under the same course.</li><li><strong>3. Keep learning.</strong> Open your course from the student dashboard. Save your payment reference so you can restore access on another device.</li></ol></section>
      </div>
      <aside id="ai-enrolment" aria-labelledby="ai-enrolment-heading" className="h-fit rounded-2xl border border-stone-300 bg-white p-6 lg:sticky lg:top-28">
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-amber-800">One-time course fee</p>
        <h2 id="ai-enrolment-heading" className="mt-3 text-4xl font-bold tracking-tight">{fee}</h2>
        <p className="mt-2 text-sm font-semibold text-stone-700">One payment. All six modules.</p>
        <ul className="my-6 space-y-3 border-y border-stone-200 py-5 text-sm leading-6">{['Complete six-module curriculum', 'All original lesson materials', course.assessmentDescription, course.applicationDescription, 'Saved lesson progress', 'Access from your student dashboard'].map(item => <li key={item} className="flex items-start gap-2"><Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-amber-800" /><span>{item}</span></li>)}</ul>
        {target ? <Link to={target} className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-3 text-sm font-bold text-stone-950 hover:bg-amber-300 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700">{action}<ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
          : loading ? <div role="status" className="rounded-lg bg-stone-100 p-4 text-sm text-stone-600">Checking enrolment availability…</div>
          : <div role="status" className="rounded-lg bg-amber-50 p-4 text-sm leading-6 text-stone-700">{error ? 'Enrolment availability could not be checked. Please reload this page before paying.' : 'Enrolment is temporarily unavailable. Please check again shortly.'}<button onClick={() => window.location.reload()} className="mt-2 block min-h-11 font-bold text-amber-900 underline underline-offset-4">Check again</button></div>}
        <p className="mt-4 flex items-start gap-2 text-xs leading-6 text-stone-500"><ShieldCheck aria-hidden="true" className="mt-1 h-4 w-4 shrink-0" />Secure payment through Paystack. Course access opens after payment is verified.</p>
        <Link to="/portal" className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-amber-900 underline underline-offset-4">Already paid? Open your dashboard</Link>
        <p className="mt-4 border-t border-stone-200 pt-4 text-xs leading-6 text-stone-500">Written review questions and assignments require instructor review. This fee covers all six modules; live facilitation and mentoring are arranged separately.</p>
      </aside>
    </div>
  </main>;
}
