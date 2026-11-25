import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Check } from 'lucide-react';
import { AI_GENERATIVE_COURSE, AI_GENERATIVE_COURSE_URL } from '../data/aiGenerativeCourse';
import { PLANS, formatNaira } from '../lib/pricing';

export function AICourseFeature() {
  return <section id="artificial-intelligence-course" aria-labelledby="ai-feature-heading" className="border-y border-stone-200 bg-[#edeae2] py-14 sm:py-20">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-stone-300 pb-4">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-stone-700">School of Artificial Intelligence</p>
        <p className="flex items-center gap-2 text-xs font-semibold text-stone-700"><BookOpen aria-hidden="true" className="h-4 w-4" /> A complete learning pathway</p>
      </div>
      <div className="grid overflow-hidden rounded-2xl bg-[#171b1a] text-white lg:grid-cols-[1fr_1.05fr]">
        <div className="flex flex-col items-start px-6 py-9 sm:p-10 lg:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-300">Artificial intelligence & generative AI</p>
          <h2 id="ai-feature-heading" className="mt-5 max-w-lg font-serif text-4xl font-semibold leading-[1.08] sm:text-5xl">Understand the technology.<br /><span className="text-amber-200">See the possibilities.</span></h2>
          <p className="mt-5 max-w-lg text-sm leading-7 text-stone-300">Build your knowledge of AI, the people it works with and the industries it is changing. Follow all six connected modules in one self-paced course.</p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-stone-200">
            {['All 6 modules included', 'Learn at your own pace', 'One-time payment'].map(item => <li key={item} className="flex items-center gap-2"><Check aria-hidden="true" className="h-4 w-4 text-amber-300" />{item}</li>)}
          </ul>
          <div className="mt-8 flex w-full flex-wrap items-end justify-between gap-5 border-t border-white/15 pt-6">
            <div><p className="text-xs text-stone-400">Complete course fee</p><p className="mt-1 text-3xl font-bold tracking-tight">{formatNaira(PLANS[AI_GENERATIVE_COURSE.id].amountKobo)}</p><p className="mt-1 text-xs text-stone-300">One payment. All six modules.</p></div>
            <Link to={AI_GENERATIVE_COURSE_URL} className="inline-flex min-h-12 items-center gap-3 rounded-lg bg-amber-400 px-5 py-3 text-sm font-bold text-stone-950 hover:bg-amber-300 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300">Explore the AI course <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
          </div>
        </div>
        <div className="flex min-w-0 flex-col">
          <img src={AI_GENERATIVE_COURSE.image} alt={AI_GENERATIVE_COURSE.alt} width={1536} height={1024} loading="lazy" className="aspect-[3/2] w-full object-cover lg:h-full lg:min-h-[27rem] lg:aspect-auto" />
          <div className="border-t border-white/15 px-6 py-4 text-xs leading-5 text-stone-300 sm:px-8"><strong className="font-semibold text-white">Artificial Intelligence and Generative AI</strong><span className="mx-2 text-amber-300" aria-hidden="true">/</span>From core concepts to real-world applications.</div>
        </div>
      </div>
    </div>
  </section>;
}
