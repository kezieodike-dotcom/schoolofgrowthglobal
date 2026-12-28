import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ViewType } from '../types';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { GlobalFlagMarquee } from '../components/GlobalFlagMarquee';
import { ProfessionalCoursesSection } from '../components/ProfessionalCoursesSection';
import { AICourseFeature } from '../components/AICourseFeature';
import { AI_GENERATIVE_COURSE_URL } from '../data/aiGenerativeCourse';
import { FACULTY_MEMBERS, FOUNDATION_COURSE } from '../data/mockData';
import { formatNaira, PLANS } from '../lib/pricing';
import { useContentCollection } from '../lib/useContent';
import { useApprovedExperts } from '../lib/useApprovedExperts';
import { buildLeadershipBoard } from '../lib/leadershipBoard';
import { ProfilePortrait } from '../components/ProfilePortrait';
import { askGrowthAI, describeError } from '../lib/growthAI';
import { FaqSection } from '../components/FaqSection';
import {
  Crown,
  ArrowRight,
  Sparkles,
  Terminal,
  Send,
  Award,
  UsersRound,
  BookOpen,
  Compass,
  BriefcaseBusiness,
  CalendarDays,
  Lightbulb,
  HeartHandshake,
  Handshake,
  Building2,
  ExternalLink
} from 'lucide-react';

interface HomeViewProps {
  onNavigate: (view: ViewType) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const managedTeam = useContentCollection('team', FACULTY_MEMBERS);
  const approvedExperts = useApprovedExperts();
  const featuredTeam = useMemo(() => buildLeadershipBoard(managedTeam.items, approvedExperts.experts), [managedTeam.items, approvedExperts.experts]);

  const handleAiQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuestion.trim() || aiLoading) return;

    setAiLoading(true);
    setAiAnswer(null);

    try {
      const { reply } = await askGrowthAI({
        message: aiQuestion,
        context: 'Home Page Intelligence Teaser'
      });
      setAiAnswer(reply);
    } catch (err) {
      setAiAnswer(describeError(err));
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <GlobalFlagMarquee />

      {/* Hero Section */}
      <section className="hero-grid-lines relative overflow-hidden min-h-[calc(100dvh-5rem)] lg:min-h-0 pt-16 pb-10 sm:pt-20 sm:pb-14 lg:pt-20 lg:pb-32 border-b border-slate-200 bg-slate-950 lg:bg-white">

        <img
          src="/scenes/hero-team.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center lg:hidden"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/76 via-slate-950/46 to-slate-950/90 lg:hidden"></div>
        <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(15,23,42,0.82)_0%,rgba(15,23,42,0.55)_48%,rgba(15,23,42,0.18)_100%)] lg:hidden"></div>

        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 hidden h-[400px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-50 blur-[120px] pointer-events-none lg:block"></div>

        <div className="relative z-10 mx-auto flex min-h-[calc(100dvh-11rem)] max-w-7xl items-end px-4 sm:min-h-[calc(100dvh-12rem)] sm:px-6 lg:block lg:min-h-0 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">

            {/* Left Copy */}
            <div className="mx-auto w-full max-w-[52rem] space-y-5 pb-5 text-center sm:space-y-6 lg:col-span-9 lg:col-start-2 lg:max-w-none lg:pb-0">

              <div className="inline-flex -translate-y-1 items-center gap-2 rounded-full border border-white/25 bg-white/12 px-3 py-1.5 text-[11px] font-medium text-amber-100 backdrop-blur-md transition-transform sm:-translate-y-1.5 sm:px-3.5 lg:-translate-y-2 lg:border-amber-300 lg:bg-white lg:text-xs lg:text-amber-700 lg:font-mono lg:backdrop-blur-none">
                <Crown className="w-3.5 h-3.5 text-amber-200 lg:text-amber-600" />
                <span>Leadership • Strategy • Transformation</span>
              </div>

              <h1 className="text-[2.55rem] sm:text-5xl lg:text-6xl font-serif font-semibold lg:font-bold text-white lg:text-slate-900 tracking-tight leading-[1.05] lg:leading-[1.1]">
                Build Your Capacity. <br />
                <span className="text-amber-200 lg:bg-gradient-to-r lg:from-amber-500 lg:via-amber-600 lg:to-amber-700 lg:bg-clip-text lg:text-transparent">
                  Transform Your Impact.
                </span>
              </h1>

              <p className="mx-auto max-w-[38rem] text-[15px] leading-7 text-slate-100/88 sm:text-lg lg:max-w-3xl lg:text-slate-600 lg:leading-relaxed">
                A global growth ecosystem that equips individuals, professionals, organizations and institutions with the knowledge, skills, strategies and systems required to grow, lead, create value and produce measurable impact.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col items-center justify-center gap-3 pt-1 sm:flex-row sm:flex-wrap lg:gap-4 lg:pt-2">
                <Link
                  to="/pricing"
                  className="motion-pressable flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-xl shadow-slate-950/25 transition-all hover:bg-amber-300 sm:w-auto lg:bg-gradient-to-r lg:from-amber-400 lg:via-amber-500 lg:to-amber-600 lg:shadow-amber-500/20 lg:hover:brightness-110"
                >
                  <span>Start Your Growth Journey</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/courses"
                  className="motion-pressable flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/12 px-5 py-3 text-sm font-medium text-white backdrop-blur-md transition-all hover:bg-white/18 sm:w-auto lg:border-slate-300 lg:bg-white lg:text-slate-700 lg:backdrop-blur-none lg:hover:bg-slate-100"
                >
                  <span>Explore Programs</span>
                  <ArrowRight className="w-4 h-4 text-amber-200 lg:text-amber-600" />
                </Link>
              </div>

              <Link to={AI_GENERATIVE_COURSE_URL} className="inline-flex min-h-11 max-w-full items-center justify-center gap-2 text-sm font-semibold text-amber-100 underline decoration-white/30 underline-offset-4 hover:decoration-current lg:text-amber-800 lg:decoration-amber-300">
                <span>Explore our Artificial Intelligence and Generative AI course</span><ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>

              {/* Quick stats trust indicators */}
              <div className="mx-auto grid w-full max-w-[38rem] grid-cols-2 gap-4 border-t border-white/20 pt-6 text-center text-slate-200/78 sm:grid-cols-3 sm:gap-6 lg:border-slate-200 lg:pt-8 lg:text-slate-500">
                <div>
                  <div className="text-xl font-semibold font-serif text-white lg:font-bold lg:text-slate-900">10,000+</div>
                  <div className="text-xs">Global Alumni</div>
                </div>
                <div>
                  <div className="text-xl font-semibold font-serif text-white lg:font-bold lg:text-slate-900">50+</div>
                  <div className="text-xs">Nations Represented</div>
                </div>
                <div>
                  <div className="text-xl font-semibold font-serif text-white lg:font-bold lg:text-slate-900">94%</div>
                  <div className="text-xs">Career Acceleration</div>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* Who We Serve */}
      <section className="border-b border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3" data-scroll-reveal>
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-amber-700">
              Who We Serve
            </p>
            <h2 className="text-3xl font-serif font-semibold leading-tight text-slate-900 sm:text-4xl">
              One Institution. Three Growth Pathways.
            </h2>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            <article className="reference-card border-t-2 border-amber-400 p-6 sm:p-8">
              <UsersRound className="h-6 w-6 text-amber-600" />
              <h3 className="mt-12 text-xl font-serif font-semibold text-slate-900">Individuals</h3>
              <p className="mt-3 text-[15px] leading-7 text-slate-600">
                Build skills. Discover opportunities. Create your future.
              </p>
            </article>
            <article className="reference-card border-t-2 border-emerald-500 p-6 sm:p-8">
              <BriefcaseBusiness className="h-6 w-6 text-emerald-600" />
              <h3 className="mt-12 text-xl font-serif font-semibold text-slate-900">Professionals &amp; Leaders</h3>
              <p className="mt-3 text-[15px] leading-7 text-slate-600">
                Advance your career. Strengthen leadership. Increase your impact.
              </p>
            </article>
            <article className="reference-card border-t-2 border-slate-900 p-6 sm:p-8">
              <Building2 className="h-6 w-6 text-slate-700" />
              <h3 className="mt-12 text-xl font-serif font-semibold text-slate-900">Organizations &amp; Institutions</h3>
              <p className="mt-3 text-[15px] leading-7 text-slate-600">
                Build capable teams. Strengthen systems. Accelerate organizational growth.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section aria-labelledby="home-growth-foundation-heading" className="relative isolate overflow-hidden border-y border-amber-400/20 bg-slate-950 py-16 sm:py-20 lg:py-24">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.13),transparent_52%)]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-200">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-300" /> Main package <span className="text-amber-500/70">/</span> Level 1
              </p>
              <h2 id="home-growth-foundation-heading" className="mt-4 font-serif text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                Start with <span className="text-amber-300">Growth Foundation</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                Build practical skills for your personal growth, career and next opportunity.
              </p>
            </div>
            <Link to="/courses" className="inline-flex min-h-11 w-fit items-center gap-2 text-sm font-bold text-amber-200 transition-colors hover:text-white">
              Explore cohort programmes <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <article className="grid overflow-hidden rounded-2xl border border-amber-300/25 bg-slate-900 shadow-[0_24px_64px_-30px_rgba(245,158,11,0.24)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
            <Link to={`/courses/${FOUNDATION_COURSE.id}`} aria-label={`Explore ${FOUNDATION_COURSE.title}`} className="group relative min-h-64 overflow-hidden bg-slate-800 sm:min-h-80 lg:min-h-[30rem]">
              <img src={FOUNDATION_COURSE.heroImage} alt="Learners working together in a practical growth programme" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]" />
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/5 to-slate-950/10" />
              <span className="absolute left-5 top-5 rounded-full border border-white/70 bg-white/95 px-3.5 py-2 text-xs font-bold text-slate-900 shadow-sm">Cohort programme</span>
              <span className="absolute bottom-5 left-5 right-5 text-sm font-semibold tracking-wide text-white sm:text-base">Personal growth · Career readiness · Digital capability</span>
            </Link>
            <div className="flex min-w-0 flex-col p-5 sm:p-8 lg:p-10">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-300">{FOUNDATION_COURSE.schoolName}</p>
              <h3 className="mt-3 font-serif text-2xl font-bold leading-tight text-white sm:text-3xl">{FOUNDATION_COURSE.title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">{FOUNDATION_COURSE.description}</p>
              <div className="mt-5 flex flex-wrap gap-2" aria-label="Course module previews">
                {FOUNDATION_COURSE.modules.slice(0, 4).map(module => <span key={module.title} className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200">{module.title}</span>)}
                <span className="rounded-full border border-amber-300/35 bg-amber-300/10 px-3 py-1.5 text-xs font-bold text-amber-200">+{FOUNDATION_COURSE.modules.length - 4} more modules</span>
              </div>
              <div className="mt-7 flex flex-col gap-5 border-t border-white/10 pt-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">One-time course fee</p>
                  <p className="mt-1 text-3xl font-bold tracking-tight text-white">{formatNaira(PLANS.mini.amountKobo)}</p>
                  <p className="mt-1 text-xs text-slate-400">Self-paced learning <span className="mx-1 text-amber-400">·</span> Certificate included</p>
                </div>
                <div className="flex flex-col gap-2 sm:min-w-48">
                  <Link to="/checkout/mini" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-300 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">
                    Enrol in Growth Foundation <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link to={`/courses/${FOUNDATION_COURSE.id}`} className="inline-flex min-h-10 items-center justify-center text-sm font-semibold text-slate-300 transition-colors hover:text-white">View course details</Link>
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>

      <ProfessionalCoursesSection includeLeadership />
      <AICourseFeature />

      {/* Interactive Growth AI Teaser Section */}
      <section className="border-y border-slate-200 bg-slate-100 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">

            <div className="lg:col-span-5 space-y-4" data-scroll-reveal>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-[11px] sm:text-xs font-medium lg:font-mono border border-amber-200">
                <Terminal className="w-3.5 h-3.5" />
                <span>Growth AI Institutional Core</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-serif font-semibold lg:font-bold text-slate-900 leading-tight">
                Meet Your Institutional Intelligence Coach
              </h2>

              <p className="text-[15px] sm:text-sm text-slate-600 leading-7 sm:leading-relaxed">
                Powered by Gemini models, Growth AI synthesizes real-time C-suite governance, geopolitical expansion frameworks, and scenario analysis for your executive growth.
              </p>

              <button
                onClick={() => onNavigate('command-center')}
                className="motion-pressable px-4 py-2.5 sm:px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-2 transition-colors"
              >
                <Terminal className="w-4 h-4" />
                <span>Launch Full Command Center</span>
              </button>
            </div>

            {/* Quick Teaser Console */}
            <div className="scroll-card lg:col-span-7 bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-2xl">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
                <div className="flex items-center gap-2 text-[11px] sm:text-xs font-mono text-slate-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  <span>Growth AI Console • Live Prompt Simulator</span>
                </div>
                <span className="text-[10px] text-amber-400 font-mono">gemini-3.6-flash</span>
              </div>

              <form onSubmit={handleAiQuestion} className="space-y-3">
                <div className="relative">
                  <input
                    type="text"
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    placeholder="e.g. How should a board handle sudden geopolitical disruption in Europe?"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 pr-16 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="submit"
                    disabled={aiLoading || !aiQuestion.trim()}
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1 disabled:opacity-60"
                  >
                    {aiLoading ? (
                      <Sparkles className="w-3.5 h-3.5" />
                    ) : (
                      <>
                        <span>Ask</span>
                        <Send className="w-3 h-3" />
                      </>
                    )}
                  </button>
                </div>
              </form>

              {aiAnswer && (
                <div className="mt-4 p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-200 leading-relaxed space-y-2">
                  <div className="font-mono text-amber-400 font-bold flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Growth AI Strategic Brief:</span>
                  </div>
                  <p className="whitespace-pre-line">{aiAnswer}</p>
                </div>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* Homepage pathways: separate editorial sections that lead into the site */}
      <section className="border-b border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div className="max-w-xl space-y-4" data-scroll-reveal>
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-mono uppercase tracking-widest text-amber-700">
                <BookOpen className="h-3.5 w-3.5" />
                <span>Learn with structure</span>
              </div>
              <h2 className="text-3xl font-serif font-semibold leading-tight text-slate-900 sm:text-4xl">
                Build the capability your next chapter requires.
              </h2>
              <p className="text-[15px] leading-7 text-slate-600">
                Move from foundation to advanced growth through cohort programmes, focused courses,
                live classes and ideas you can apply immediately.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Link to="/courses" className="scroll-card reference-card motion-pressable group p-5 transition-all">
                <BookOpen className="mb-10 h-5 w-5 text-blue-600" />
                <h3 className="reference-card-title">Courses &amp; cohorts</h3>
                <p className="reference-card-copy mt-2">Structured ladders and specialised growth programmes.</p>
                <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-blue-700">Explore courses <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></span>
              </Link>
              <Link to="/events" className="scroll-card reference-card motion-pressable group p-5 transition-all">
                <CalendarDays className="mb-10 h-5 w-5 text-blue-600" />
                <h3 className="reference-card-title">Events &amp; live classes</h3>
                <p className="reference-card-copy mt-2">Join timely sessions and practical conversations.</p>
                <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-blue-700">See what is next <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></span>
              </Link>
              <Link to="/blog" className="scroll-card reference-card motion-pressable group p-5 transition-all">
                <Lightbulb className="mb-10 h-5 w-5 text-blue-600" />
                <h3 className="reference-card-title">Insights</h3>
                <p className="reference-card-copy mt-2">Perspectives for better leadership and decisions.</p>
                <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-blue-700">Read insights <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* High-visibility partnership pathway */}
      <section className="border-b border-slate-200 bg-slate-950 py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:px-8">
          <div data-scroll-reveal>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[11px] font-mono uppercase tracking-widest text-amber-300">
              <Handshake className="h-3.5 w-3.5" />
              Global Growth Conference
            </div>
            <h2 className="mt-4 max-w-xl text-3xl font-serif font-semibold leading-tight text-white sm:text-4xl lg:text-5xl">Partner with the Global Growth Movement.</h2>
            <p className="mt-4 max-w-xl text-[15px] leading-7 text-slate-300">Join School of Growth Global in developing people, strengthening leadership capacity and creating measurable social and economic impact.</p>
            <Link to="/partnerships" className="motion-pressable mt-7 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-300">Explore partnership opportunities <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2" data-scroll-reveal>
            {['Conference Sponsorship', 'Corporate Partnership', 'Scholarship Sponsorship', 'Community & Social Impact Partnership'].map((item) => <Link key={item} to="/partnerships#partnership-application" className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 px-5 py-4 text-sm font-semibold text-white transition-colors hover:border-amber-400/60 hover:bg-slate-800"><span>{item}</span><ArrowRight className="h-4 w-4 shrink-0 text-amber-300 transition-transform group-hover:translate-x-1" /></Link>)}
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50" data-scroll-reveal>
            <img
              src="/research/sgg-research-and-insights.png"
              alt="SGG Research and Inside: Real Stories, Deep Research, Practical Lessons"
              className="h-auto max-h-[34rem] w-full object-contain"
            />
          </div>
          <div className="max-w-2xl space-y-5" data-scroll-reveal>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-mono uppercase tracking-widest text-amber-700">
              <Lightbulb className="h-3.5 w-3.5" />
              <span>SGG RESEARCH AND INSIGHTS</span>
            </div>
            <h2 className="text-3xl font-serif font-semibold leading-tight text-slate-900 sm:text-4xl">
              Real stories. Deep research. Practical lessons.
            </h2>
            <p className="text-[15px] leading-7 text-slate-600">
              Follow the School of Growth Global channel for thoughtful research, real stories and practical lessons
              that support better leadership, strategy and transformation.
            </p>
            <a
              href="https://whatsapp.com/channel/0029Vb8KcvyCsU9J6o0Bei2f"
              target="_blank"
              rel="noreferrer"
              className="motion-pressable inline-flex items-center gap-2 rounded-lg bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Follow us on WhatsApp <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-slate-950 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div className="max-w-2xl space-y-4" data-scroll-reveal>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[11px] font-mono uppercase tracking-widest text-emerald-300">
                <Compass className="h-3.5 w-3.5" />
                <span>Move with guidance</span>
              </div>
              <h2 className="text-3xl font-serif font-semibold leading-tight sm:text-4xl">
                You do not have to figure out your next move alone.
              </h2>
              <p className="max-w-xl text-[15px] leading-7 text-slate-300">
                Get matched with experienced people who can help you make better decisions, or find
                the opportunity where your capability can create value.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/mentorship" className="motion-pressable inline-flex items-center gap-2 rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-300">
                  Find a mentor or consultant <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/jobs" className="motion-pressable inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:border-emerald-400 hover:text-emerald-300">
                  Explore Career Jobs <BriefcaseBusiness className="h-4 w-4" />
                </Link>
              </div>
            </div>
            <div className="border-l border-slate-800 pl-6 lg:pl-10">
              <p className="text-sm font-mono uppercase tracking-widest text-slate-500">Your next step can be</p>
              <div className="mt-5 space-y-4 text-lg font-serif text-slate-200">
                <p>More clarity.</p>
                <p>Better strategy.</p>
                <p>A stronger opportunity.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-amber-50 py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_auto] lg:items-center lg:px-8">
          <div className="max-w-2xl space-y-4" data-scroll-reveal>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white px-3 py-1 text-[11px] font-mono uppercase tracking-widest text-amber-700">
              <HeartHandshake className="h-3.5 w-3.5" />
              <span>Grow beyond yourself</span>
            </div>
            <h2 className="text-3xl font-serif font-semibold leading-tight text-slate-900 sm:text-4xl">
              Be part of a global growth community.
            </h2>
            <p className="text-[15px] leading-7 text-slate-700">
              Learn more about the institution, discover the people behind the work, read our books,
              or support initiatives that make transformation more accessible.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:max-w-sm lg:justify-end">
            <Link to="/about" className="motion-pressable inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-amber-400 hover:text-amber-700">
              About us <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/books" className="motion-pressable inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-amber-400 hover:text-amber-700">
              Browse books <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/donate" className="motion-pressable inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800">
              Donate to impact <HeartHandshake className="h-4 w-4 text-amber-400" />
            </Link>
          </div>
        </div>
      </section>

      {/* Former student story */}
      <section className="border-b border-slate-200 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-8">
          <div className="order-2 max-w-xl space-y-4 lg:order-1" data-scroll-reveal>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white px-3 py-1 text-[11px] font-mono uppercase tracking-widest text-amber-700">
              <UsersRound className="h-3.5 w-3.5" />
              <span>Student story</span>
            </div>
            <h2 className="text-3xl font-serif font-semibold leading-tight text-slate-900 sm:text-4xl">
              Hear from the School of Growth Global community.
            </h2>
            <p className="max-w-lg text-[15px] leading-7 text-slate-600">
              A former student shares their experience of learning, growth and transformation at SGG.
            </p>
          </div>

          <div className="order-1 lg:order-2" data-scroll-reveal>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-xl shadow-slate-900/10">
              <video
                className="mx-auto aspect-[9/16] max-h-[38rem] w-full object-contain sm:aspect-video lg:aspect-[4/5]"
                controls
                playsInline
                preload="metadata"
                aria-label="A former student speaking about School of Growth Global"
              >
                <source src="/videos/former-student-story.mp4" type="video/mp4" />
                Your browser does not support embedded video.
              </video>
            </div>
          </div>
        </div>
      </section>

      {/* What Our Leaders Say - Animated Testimonials Columns */}
      <TestimonialsSection />

      <FaqSection />

      {/* Donation hero bridge */}
      <section className="relative overflow-hidden bg-slate-950 py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[1.75rem] border border-slate-800 bg-slate-900 shadow-2xl shadow-slate-950/20 lg:min-h-[30rem]">
            <img
              src="/scenes/coaching-collab.jpg"
              alt="A group learning together in a collaborative session"
              className="absolute inset-0 h-full w-full object-cover opacity-45"
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(2,6,23,0.98)_0%,rgba(2,6,23,0.86)_42%,rgba(2,6,23,0.42)_100%)]" />

            <div className="relative grid gap-10 px-6 py-10 sm:px-10 sm:py-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-14 lg:py-14">
              <div className="max-w-2xl space-y-5" data-scroll-reveal>
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[11px] font-mono uppercase tracking-widest text-amber-300">
                  <HeartHandshake className="h-3.5 w-3.5" />
                  <span>Choose your impact</span>
                </div>
                <h2 className="text-3xl font-serif font-semibold leading-tight text-white sm:text-4xl lg:text-5xl">
                  Your generosity can open a door someone else has been waiting for.
                </h2>
                <p className="max-w-xl text-[15px] leading-7 text-slate-300 sm:text-base">
                  Help make practical growth, mentorship, education and leadership development
                  accessible to people with potential but limited opportunity.
                </p>
                <Link
                  to="/donate"
                  className="motion-pressable inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-950/20 transition-colors hover:bg-amber-300"
                >
                  <span>Visit the donation page</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="max-w-md space-y-3 lg:justify-self-end" data-scroll-reveal>
                <p className="mb-4 text-[11px] font-mono uppercase tracking-widest text-amber-300">
                  Give toward a defined mission
                </p>
                {[
                  ['Community Growth Fund', 'Make transformation accessible to everyone.'],
                  ['Impact Support Fund', 'Sustain the work and transform more lives.'],
                  ['Future Leaders Fund', 'Invest in a child. Shape a leader.']
                ].map(([title, copy]) => (
                  <Link
                    key={title}
                    to="/donate"
                    className="motion-pressable group flex items-center justify-between gap-4 rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm transition-colors hover:border-amber-300/60 hover:bg-white/15"
                  >
                    <span>
                      <span className="block text-sm font-semibold text-white">{title}</span>
                      <span className="mt-1 block text-xs leading-5 text-slate-300">{copy}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-amber-300 transition-transform group-hover:translate-x-1" />
                  </Link>
                ))}
                <p className="pt-2 text-xs leading-5 text-slate-400">
                  You can also let School of Growth Global allocate your donation where it is most needed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Meet Our Team */}
      <section className="py-14 sm:py-18 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between mb-8 sm:mb-10">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white px-3 py-1 text-[11px] font-mono uppercase tracking-widest text-amber-700">
                <UsersRound className="h-3.5 w-3.5" />
                <span>Meet Our Team</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-semibold text-slate-900 leading-tight">
                Guided by people who have led, built and advised at serious levels.
              </h2>
              <p className="text-[15px] leading-7 text-slate-600">
                Our faculty and advisory team bring executive leadership, business strategy,
                venture growth and technology experience into every School of Growth programme.
              </p>
            </div>
            <Link
              to="/about"
              className="motion-pressable inline-flex w-fit items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-amber-300 hover:text-amber-700"
            >
              <span>View Full Leadership &amp; Advisory Board</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="scroll-card-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredTeam.map((member) => (
              <article
                key={member.id}
                data-team-preview-id={member.id}
                className="scroll-card reference-card group overflow-hidden transition-all"
              >
                <ProfilePortrait name={member.name} src={member.avatar} />
                <div className="reference-card-body space-y-3">
                  <div className="space-y-1">
                    <h3 className="text-base font-serif font-semibold text-slate-900 leading-snug">
                      {member.name}
                    </h3>
                    {member.expertTypes.length > 0 && <p className="text-xs font-semibold text-emerald-700">{member.expertTypes.map(type => type === 'consultant' ? 'Approved Consultant' : 'Approved Mentor').join(' / ')}</p>}
                    <p className="text-xs font-semibold text-blue-700">{member.role}</p>
                    <p className="reference-card-meta leading-relaxed">{member.institution}</p>
                  </div>
                  <p className="reference-card-copy text-sm">{member.bio}</p>
                  {member.credentials.length > 0 && <div className="flex items-center gap-2 border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-500">
                    <Award className="h-3.5 w-3.5 text-amber-600" />
                    <span>{member.credentials[0]}</span>
                  </div>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};
