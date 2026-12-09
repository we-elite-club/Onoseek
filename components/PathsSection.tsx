'use client';

import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckSquare,
  Compass,
  Loader2,
  Mail,
  Plus,
  Search,
  Square,
  Trash2,
} from 'lucide-react';
import type {
  CareerPath,
  JobApplication,
  JobOffer,
  PathMilestone,
} from '@/lib/types';
import {
  calculateOfferCompensation,
  calculatePathProgress,
  calculatePipelineMetrics,
  formatCurrency,
} from '@/lib/job-logic';

interface PathsSectionProps {
  paths: CareerPath[];
  activePathId: string;
  applications: JobApplication[];
  offers: JobOffer[];
  onSelectPath: (id: string) => void;
  onToggleMilestone: (pathId: string, milestoneId: string) => void;
  onAddMilestone: (
    pathId: string,
    title: string,
    category: PathMilestone['category']
  ) => void;
  onDeleteMilestone: (pathId: string, milestoneId: string) => void;
  onCreatePath: (path: CareerPath) => void;
  onOpenAddRole: (company?: string) => void;
  onJumpToResearch: (company: string) => void;
  onJumpToEmailFinder: (company?: string) => void;
  onJumpToPipeline: () => void;
  onJumpToOffers: () => void;
}

const HERO_WORDS = ['product.', 'growth.', 'engineering.', 'design.'];

export default function PathsSection({
  paths,
  activePathId,
  applications,
  offers,
  onSelectPath,
  onToggleMilestone,
  onAddMilestone,
  onDeleteMilestone,
  onCreatePath,
  onOpenAddRole,
  onJumpToResearch,
  onJumpToEmailFinder,
  onJumpToPipeline,
  onJumpToOffers,
}: PathsSectionProps) {
  const [wordIndex, setWordIndex] = useState(0);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [newMilestoneCategory, setNewMilestoneCategory] =
    useState<PathMilestone['category']>('Search');
  const [milestoneError, setMilestoneError] = useState('');

  // AI / Custom Career Path Builder
  const [showBuilder, setShowBuilder] = useState(false);
  const [targetRoleInput, setTargetRoleInput] = useState('');
  const [backgroundInput, setBackgroundInput] = useState('');
  const [builderLoading, setBuilderLoading] = useState(false);
  const [builderError, setBuilderError] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % HERO_WORDS.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  const activePath =
    paths.find((p) => p.id === activePathId) || paths[0];
  const progress = activePath
    ? calculatePathProgress(activePath)
    : { completed: 0, total: 0, percent: 0 };
  const pipelineMetrics = calculatePipelineMetrics(applications);

  const bestOfferAnnualized = offers.reduce((best, offer) => {
    const comp = calculateOfferCompensation(offer).annualizedFourYear;
    return comp > best ? comp : best;
  }, 0);

  const handleAddMilestoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newMilestoneTitle.trim();
    if (!trimmed) {
      setMilestoneError('Enter a concrete milestone step before adding.');
      return;
    }
    setMilestoneError('');
    onAddMilestone(activePath.id, trimmed, newMilestoneCategory);
    setNewMilestoneTitle('');
  };

  const handleGeneratePath = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedRole = targetRoleInput.trim();
    if (!trimmedRole) {
      setBuilderError('Enter a target role title first.');
      return;
    }
    setBuilderError('');
    setBuilderLoading(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'career-path',
          targetRole: trimmedRole,
          background: backgroundInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate career path.');
      }

      const newPath: CareerPath = {
        id: `path-${Date.now()}`,
        title: data.title || trimmedRole,
        trackLabel: data.trackLabel || 'next.',
        targetComp: data.targetComp || 'Market competitive',
        timeline: data.timeline || '8–12 weeks',
        summary: data.summary || `Focused job search roadmap for ${trimmedRole}.`,
        targetCompanies: Array.isArray(data.targetCompanies)
          ? data.targetCompanies
          : [],
        accentColor: 'blue',
        milestones: Array.isArray(data.milestones)
          ? data.milestones.map(
              (
                m: { title: string; category: PathMilestone['category'] },
                idx: number
              ) => ({
                id: `ms-${Date.now()}-${idx}`,
                title: m.title,
                category: m.category || 'Search',
                completed: false,
              })
            )
          : [],
      };

      onCreatePath(newPath);
      setTargetRoleInput('');
      setBackgroundInput('');
      setShowBuilder(false);
    } catch (err) {
      setBuilderError(
        err instanceof Error ? err.message : 'Unable to generate career path.'
      );
    } finally {
      setBuilderLoading(false);
    }
  };

  const handleSaveManualPath = () => {
    const trimmedRole = targetRoleInput.trim();
    if (!trimmedRole) {
      setBuilderError('Enter a target role title first.');
      return;
    }
    setBuilderError('');
    const newPath: CareerPath = {
      id: `path-${Date.now()}`,
      title: trimmedRole,
      trackLabel: `${trimmedRole.split(' ')[0].toLowerCase()}.`,
      targetComp: 'Target band TBD',
      timeline: '8–12 weeks',
      summary:
        backgroundInput.trim() ||
        `Custom career track focused on landing ${trimmedRole} interviews and offers.`,
      targetCompanies: ['Stripe', 'Linear', 'Figma'],
      accentColor: 'violet',
      milestones: [
        {
          id: `ms-${Date.now()}-1`,
          title: `Tailor resume and 2 highlight case studies for ${trimmedRole}`,
          category: 'Portfolio',
          completed: false,
        },
        {
          id: `ms-${Date.now()}-2`,
          title: 'Identify 5 hiring managers via LinkedIn Email Finder',
          category: 'Network',
          completed: false,
        },
        {
          id: `ms-${Date.now()}-3`,
          title: 'Complete company research dossiers for top 3 targets',
          category: 'Search',
          completed: false,
        },
      ],
    };
    onCreatePath(newPath);
    setTargetRoleInput('');
    setBackgroundInput('');
    setShowBuilder(false);
  };

  const upcomingHighlights = applications
    .filter((a) => a.stage === 'Interviewing' || a.stage === 'Offer')
    .slice(0, 2);

  return (
    <div className="space-y-12">
      {/* Inline warm WTTJ announcement banner */}
      <div className="bg-[#FFF8D9] border border-[#FFE166] rounded-lg px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm font-medium text-[#423500]">
          {upcomingHighlights.length > 0 ? (
            <>
              Next up in your search:{' '}
              {upcomingHighlights.map((item, idx) => (
                <span key={item.id}>
                  {idx > 0 ? ' and ' : ''}
                  <strong className="font-semibold">
                    {item.company} — {item.nextAction} ({item.nextActionDate})
                  </strong>
                </span>
              ))}
              .
            </>
          ) : (
            'Add your first target role to keep interviews, follow-ups, and offers in one calm workspace.'
          )}
        </p>
        <button
          type="button"
          onClick={onJumpToPipeline}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#423500] underline underline-offset-4 hover:text-black whitespace-nowrap shrink-0 cursor-pointer"
        >
          Open Pipeline
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Hero Split Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl leading-[1.15] tracking-tight text-black text-balance">
            Find your next chapter in{' '}
            <span className="inline-block bg-[#FFE166] px-2.5 py-0.5 rounded-md">
              {HERO_WORDS[wordIndex]}
            </span>
          </h1>
          <p className="text-base sm:text-lg font-medium text-[#212121] leading-relaxed max-w-xl">
            Turn a stressful job search into a calm, repeatable rhythm. Map your
            target career paths, track every conversation, research companies in
            minutes, uncover hiring-manager emails from LinkedIn, and negotiate
            with clarity.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onOpenAddRole()}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-black bg-[#FFCD00] hover:bg-[#E5B800] rounded-lg shadow-[0_1px_2px_0_rgba(0,0,0,0.06)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add Target Role
            </button>
            <button
              type="button"
              onClick={() => onJumpToEmailFinder()}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-black bg-white border border-[#DEDEDE] hover:border-[#BDBDBD] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              Find Email from LinkedIn
            </button>
          </div>
        </div>

        {/* WTTJ Signature Pastel Stat Triptych (subtly tilted sticky notes, straight on hover/mobile) */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            type="button"
            aria-label={`Active Pipeline: ${pipelineMetrics.activeCount} roles`}
            onClick={onJumpToPipeline}
            className="text-left bg-[#FFE166] rounded-lg p-5 shadow-[0_4px_6px_0_rgba(0,0,0,0.08)] lg:-rotate-2 hover:rotate-0 transition-transform duration-200 cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
          >
            <p className="text-xs font-semibold text-[#423500]">
              Active Pipeline
            </p>
            <p className="font-display font-extrabold text-2xl xl:text-[26px] tracking-tight text-black mt-2 font-mono tabular-nums">
              {pipelineMetrics.activeCount}
            </p>
            <p className="text-xs font-medium text-[#212121] mt-2 leading-snug">
              {pipelineMetrics.counts.Interviewing} interviewing ·{' '}
              {pipelineMetrics.counts.Offer} offers
            </p>
          </button>

          <button
            type="button"
            aria-label={`Interview Rate: ${pipelineMetrics.interviewRate}%`}
            onClick={onJumpToPipeline}
            className="text-left bg-[#CFEBB0] rounded-lg p-5 shadow-[0_4px_6px_0_rgba(0,0,0,0.08)] lg:rotate-2 hover:rotate-0 transition-transform duration-200 cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
          >
            <p className="text-xs font-semibold text-[#1B3A1B]">
              Interview Rate
            </p>
            <p className="font-display font-extrabold text-2xl xl:text-[26px] tracking-tight text-black mt-2 font-mono tabular-nums">
              {pipelineMetrics.interviewRate}%
            </p>
            <p className="text-xs font-medium text-[#212121] mt-2 leading-snug">
              Of {pipelineMetrics.submittedCount} submitted roles
            </p>
          </button>

          <button
            type="button"
            aria-label={`Top Offer 4-Year Average: ${
              bestOfferAnnualized > 0
                ? formatCurrency(bestOfferAnnualized)
                : 'None'
            }`}
            onClick={onJumpToOffers}
            className="text-left bg-[#E0F5FF] rounded-lg p-5 shadow-[0_4px_6px_0_rgba(0,0,0,0.08)] lg:-rotate-1 hover:rotate-0 transition-transform duration-200 cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
          >
            <p className="text-xs font-semibold text-[#0F354C]">
              Top Offer (4Y Avg)
            </p>
            <p className="font-display font-extrabold text-2xl xl:text-[26px] tracking-tight text-black mt-2 font-mono tabular-nums">
              {bestOfferAnnualized > 0
                ? formatCurrency(bestOfferAnnualized)
                : '—'}
            </p>
            <p className="text-xs font-medium text-[#212121] mt-2 leading-snug">
              {offers.length} active {offers.length === 1 ? 'offer' : 'offers'}
            </p>
          </button>
        </div>
      </section>

      {/* Career Paths Workspace Band */}
      <section
        aria-labelledby="career-paths-heading"
        className="bg-[#F6F3EF] rounded-lg p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2
              id="career-paths-heading"
              className="font-display font-extrabold text-2xl sm:text-3xl text-black"
            >
              Career Paths & Search Roadmaps
            </h2>
            <p className="text-sm font-medium text-[#212121] mt-1">
              Keep each target track sharp with clear milestones, target
              companies, and compensation benchmarks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowBuilder((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-black hover:bg-[#212121] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            {showBuilder ? 'Close Path Builder' : 'New Career Path'}
          </button>
        </div>

        {/* New Career Path Builder Drawer */}
        {showBuilder && (
          <form
            onSubmit={handleGeneratePath}
            className="bg-white border border-[#DEDEDE] rounded-lg p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-black">
                Create a New Career Path
              </h3>
            </div>
            {builderError && (
              <p
                role="alert"
                className="text-sm font-medium text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-lg"
              >
                {builderError}
              </p>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="new-path-role"
                  className="block text-sm font-semibold text-black mb-1"
                >
                  Target Role *
                </label>
                <input
                  id="new-path-role"
                  type="text"
                  value={targetRoleInput}
                  onChange={(e) => setTargetRoleInput(e.target.value)}
                  placeholder="e.g. Staff Frontend Engineer — Design Tools"
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                />
              </div>
              <div>
                <label
                  htmlFor="new-path-bg"
                  className="block text-sm font-semibold text-black mb-1"
                >
                  Your Current Background (optional)
                </label>
                <input
                  id="new-path-bg"
                  type="text"
                  value={backgroundInput}
                  onChange={(e) => setBackgroundInput(e.target.value)}
                  placeholder="e.g. 6 years React/TypeScript at Series B fintech"
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={builderLoading}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-black bg-[#FFCD00] hover:bg-[#E5B800] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {builderLoading && (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                )}
                {builderLoading ? 'Generating Roadmap...' : 'Generate with AI'}
              </button>
              <button
                type="button"
                onClick={handleSaveManualPath}
                className="px-4 py-2.5 text-sm font-semibold text-black bg-white border border-[#DEDEDE] hover:border-[#BDBDBD] rounded-lg transition-colors cursor-pointer"
              >
                Create Custom Track
              </button>
            </div>
          </form>
        )}

        {/* Career Path Selector Tabs */}
        <div
          role="tablist"
          aria-label="Career paths"
          className="flex flex-wrap items-center gap-2.5"
        >
          {paths.map((path) => {
            const isSelected = path.id === activePath?.id;
            const p = calculatePathProgress(path);
            return (
              <button
                key={path.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => onSelectPath(path.id)}
                className={`px-4 py-2.5 text-sm rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFE166] border-2 border-black text-black font-bold'
                    : 'bg-white border border-[#DEDEDE] text-[#212121] font-medium hover:bg-[#FFF1B2]'
                }`}
              >
                {path.title}{' '}
                <span className="font-mono tabular-nums text-xs ml-1.5">
                  ({p.percent}%)
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Career Path Detail Panel */}
        {activePath && (
          <div className="bg-white border border-[#DEDEDE] rounded-lg p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left summary & target companies */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#525252]">
                  {activePath.targetComp} · Est. {activePath.timeline}
                </p>
                <h3 className="font-display font-extrabold text-2xl text-black mt-1.5">
                  {activePath.title}
                </h3>
                <p className="text-sm font-medium text-[#212121] leading-relaxed mt-3">
                  {activePath.summary}
                </p>
              </div>

              {/* Progress bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-black">
                    Roadmap readiness
                  </span>
                  <span
                    data-testid="path-progress-percent"
                    className="font-mono tabular-nums font-semibold text-black"
                  >
                    {progress.completed}/{progress.total} ({progress.percent}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-[#F6F3EF] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#FFCD00] transition-all duration-300"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
              </div>

              {/* Target companies list */}
              <div className="space-y-3 pt-2 border-t border-[#F6F3EF]">
                <h4 className="text-sm font-bold text-black">
                  Target Companies
                </h4>
                <ul className="divide-y divide-[#F6F3EF]">
                  {activePath.targetCompanies.map((company) => (
                    <li
                      key={company}
                      className="py-2.5 flex items-center justify-between gap-2"
                    >
                      <span className="text-sm font-semibold text-black">
                        {company}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onJumpToResearch(company)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#212121] hover:text-black underline underline-offset-4 cursor-pointer"
                        >
                          <Search className="w-3.5 h-3.5" aria-hidden="true" />
                          Research
                        </button>
                        <span aria-hidden="true" className="text-[#DEDEDE]">
                          /
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenAddRole(company)}
                          className="text-xs font-semibold text-black hover:underline underline-offset-4 cursor-pointer"
                        >
                          + Pipeline
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right milestones checklist */}
            <div className="lg:col-span-7 space-y-5 lg:border-l lg:border-[#F6F3EF] lg:pl-8">
              <div className="flex items-center justify-between">
                <h4 className="font-display font-bold text-lg text-black">
                  Action Milestones
                </h4>
                <span className="text-xs font-semibold text-[#525252]">
                  Check off as you build momentum
                </span>
              </div>

              <ul className="divide-y divide-[#F6F3EF]">
                {activePath.milestones.map((m) => (
                  <li
                    key={m.id}
                    className="py-3 flex items-start justify-between gap-3 group"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleMilestone(activePath.id, m.id)}
                      className="flex items-start gap-3 text-left flex-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCD00] rounded-sm"
                    >
                      {m.completed ? (
                        <CheckSquare
                          className="w-5 h-5 text-black shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      ) : (
                        <Square
                          className="w-5 h-5 text-[#525252] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        <span
                          className={`block text-sm font-medium ${
                            m.completed
                              ? 'line-through text-[#525252]'
                              : 'text-black'
                          }`}
                        >
                          {m.title}
                        </span>
                        <span className="block text-xs font-medium text-[#525252] mt-0.5">
                          {m.category}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMilestone(activePath.id, m.id)}
                      aria-label={`Delete milestone ${m.title}`}
                      className="p-1.5 text-[#525252] hover:text-[#DC2626] rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>

              {/* Add milestone inline form */}
              <form
                onSubmit={handleAddMilestoneSubmit}
                className="pt-3 border-t border-[#F6F3EF] space-y-2"
              >
                <div className="flex flex-col sm:flex-row gap-2">
                  <label htmlFor="new-milestone-input" className="sr-only">
                    Add a milestone
                  </label>
                  <input
                    id="new-milestone-input"
                    type="text"
                    value={newMilestoneTitle}
                    onChange={(e) => setNewMilestoneTitle(e.target.value)}
                    placeholder="Add a next step (e.g. Draft Figma product teardown)..."
                    className="flex-1 px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                  />
                  <label htmlFor="new-milestone-cat" className="sr-only">
                    Milestone category
                  </label>
                  <select
                    id="new-milestone-cat"
                    value={newMilestoneCategory}
                    onChange={(e) =>
                      setNewMilestoneCategory(
                        e.target.value as PathMilestone['category']
                      )
                    }
                    className="px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                  >
                    <option value="Search">Search</option>
                    <option value="Skills">Skills</option>
                    <option value="Portfolio">Portfolio</option>
                    <option value="Network">Network</option>
                  </select>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-semibold text-white bg-black hover:bg-[#212121] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Add Step
                  </button>
                </div>
                {milestoneError && (
                  <p role="alert" className="text-xs font-medium text-[#DC2626]">
                    {milestoneError}
                  </p>
                )}
              </form>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
