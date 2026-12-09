'use client';

import { useState } from 'react';
import {
  Edit2,
  LayoutGrid,
  Mail,
  MessageSquare,
  Plus,
  Search,
  Table as TableIcon,
  Trash2,
} from 'lucide-react';
import type { JobApplication, PipelineStage } from '@/lib/types';
import { PIPELINE_STAGES, calculatePipelineMetrics } from '@/lib/job-logic';

interface PipelineSectionProps {
  applications: JobApplication[];
  onAddRole: () => void;
  onEditRole: (app: JobApplication) => void;
  onDeleteRole: (id: string) => void;
  onChangeStage: (id: string, stage: PipelineStage) => void;
  onJumpToResearch: (company: string, role?: string) => void;
  onJumpToEmailFinder: (company: string, domain?: string) => void;
  onJumpToInterview: (company: string) => void;
}

const STAGE_TINTS: Record<PipelineStage, string> = {
  Saved: 'bg-[#F6F3EF]',
  Applied: 'bg-[#E0F5FF]',
  Interviewing: 'bg-[#FFF8D9]',
  Offer: 'bg-[#E7FBD3]',
  Archived: 'bg-[#F3F3F3]',
};

export default function PipelineSection({
  applications,
  onAddRole,
  onEditRole,
  onDeleteRole,
  onChangeStage,
  onJumpToResearch,
  onJumpToEmailFinder,
  onJumpToInterview,
}: PipelineSectionProps) {
  const [viewMode, setViewMode] = useState<'board' | 'table'>('board');
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<'All' | PipelineStage>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const metrics = calculatePipelineMetrics(applications);

  const filtered = applications.filter((app) => {
    const matchesStage = stageFilter === 'All' || app.stage === stageFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      app.company.toLowerCase().includes(q) ||
      app.role.toLowerCase().includes(q) ||
      app.location.toLowerCase().includes(q);
    return matchesStage && matchesQuery;
  });

  const activeBoardStages: PipelineStage[] = [
    'Saved',
    'Applied',
    'Interviewing',
    'Offer',
  ];
  const visibleStages =
    stageFilter === 'All' ? activeBoardStages : [stageFilter];

  return (
    <div className="space-y-8">
      {/* Section Heading & Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-black">
            Application{' '}
            <span className="inline-block bg-[#FFE166] px-2 rounded-sm">
              Pipeline
            </span>
          </h1>
          <p className="text-sm font-medium text-[#212121] mt-2">
            {metrics.activeCount} active roles · {metrics.counts.Interviewing}{' '}
            interviewing · {metrics.counts.Offer} offers ·{' '}
            <span className="font-mono tabular-nums">
              {metrics.interviewRate}%
            </span>{' '}
            interview conversion
          </p>
        </div>

        <button
          type="button"
          onClick={onAddRole}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-black bg-[#FFCD00] hover:bg-[#E5B800] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Add Application
        </button>
      </div>

      {/* Controls Bar: Search, Stage Filters, View Toggle */}
      <div className="bg-white border border-[#DEDEDE] rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-[#525252] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <label htmlFor="pipeline-search" className="sr-only">
            Search applications by company or role
          </label>
          <input
            id="pipeline-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by company, role, or city..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#FBF9F7] border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['All', ...PIPELINE_STAGES] as const).map((stage) => {
            const active = stageFilter === stage;
            const count =
              stage === 'All' ? applications.length : metrics.counts[stage];
            return (
              <button
                key={stage}
                type="button"
                onClick={() => setStageFilter(stage)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#FFE166] border-2 border-black text-black'
                    : 'bg-white border border-[#DEDEDE] text-[#212121] hover:bg-[#FFF1B2]'
                }`}
              >
                {stage}{' '}
                <span className="font-mono tabular-nums ml-1">{count}</span>
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Pipeline display mode"
          className="flex items-center gap-1 p-1 bg-[#F6F3EF] rounded-lg shrink-0 self-start lg:self-auto"
        >
          <button
            type="button"
            onClick={() => setViewMode('board')}
            aria-pressed={viewMode === 'board'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              viewMode === 'board'
                ? 'bg-white text-black shadow-xs'
                : 'text-[#525252] hover:text-black'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
            Board
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            aria-pressed={viewMode === 'table'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              viewMode === 'table'
                ? 'bg-white text-black shadow-xs'
                : 'text-[#525252] hover:text-black'
            }`}
          >
            <TableIcon className="w-3.5 h-3.5" aria-hidden="true" />
            Table
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#DEDEDE] rounded-lg p-12 text-center space-y-4">
          <h2 className="font-display font-bold text-xl text-black">
            No matching applications
          </h2>
          <p className="text-sm text-[#525252] max-w-md mx-auto">
            {applications.length === 0
              ? 'Add your first target role to start tracking follow-ups, hiring-manager outreach, and interviews.'
              : 'Try clearing your search query or switching back to All stages.'}
          </p>
          <div className="flex items-center justify-center gap-3">
            {searchQuery || stageFilter !== 'All' ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStageFilter('All');
                }}
                className="px-4 py-2 text-sm font-semibold text-black bg-white border border-[#DEDEDE] rounded-lg cursor-pointer"
              >
                Reset Filters
              </button>
            ) : null}
            <button
              type="button"
              onClick={onAddRole}
              className="px-4 py-2 text-sm font-bold text-black bg-[#FFCD00] hover:bg-[#E5B800] rounded-lg cursor-pointer"
            >
              Add Application
            </button>
          </div>
        </div>
      ) : viewMode === 'board' ? (
        /* Kanban Board View */
        <div
          className={`grid grid-cols-1 gap-4 items-start ${
            visibleStages.length === 1
              ? 'md:grid-cols-1 max-w-2xl'
              : 'md:grid-cols-2 xl:grid-cols-4'
          }`}
        >
          {visibleStages.map((stage) => {
            const stageApps = filtered.filter((a) => a.stage === stage);
            return (
              <div
                key={stage}
                data-testid={`stage-column-${stage.toLowerCase()}`}
                className="bg-[#F6F3EF] rounded-lg p-3.5 space-y-3"
              >
                <div
                  className={`flex items-center justify-between px-3 py-2 rounded-lg ${STAGE_TINTS[stage]}`}
                >
                  <h2 className="font-display font-bold text-sm text-black">
                    {stage}
                  </h2>
                  <span className="font-mono tabular-nums text-xs font-semibold text-black">
                    {stageApps.length}
                  </span>
                </div>

                {stageApps.length === 0 ? (
                  <p className="text-xs text-[#525252] px-2 py-4 text-center">
                    No roles in {stage}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {stageApps.map((app) => (
                      <article
                        key={app.id}
                        className="bg-white border border-[#DEDEDE] rounded-lg p-4 space-y-3 shadow-[0_1px_2px_0_rgba(0,0,0,0.04)]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#525252] truncate">
                              {app.company} · {app.priority} priority
                            </p>
                            <h3 className="font-bold text-sm text-black mt-0.5 leading-snug">
                              {app.role}
                            </h3>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onEditRole(app)}
                              aria-label={`Edit ${app.company} ${app.role}`}
                              className="p-1.5 text-[#525252] hover:text-black hover:bg-[#F6F3EF] rounded-md cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            {confirmDeleteId === app.id ? (
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteRole(app.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2 py-1 text-xs font-semibold text-white bg-[#DC2626] rounded-md cursor-pointer"
                              >
                                Delete
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(app.id)}
                                aria-label={`Delete ${app.company} ${app.role}`}
                                className="p-1.5 text-[#525252] hover:text-[#DC2626] hover:bg-[#FEF2F2] rounded-md cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <p className="text-xs text-[#212121] font-mono tabular-nums">
                          {app.salaryRange} · {app.workMode}
                        </p>

                        <div className="text-xs text-[#212121] pt-2 border-t border-[#F6F3EF] space-y-1">
                          <p className="font-semibold text-black">Next step</p>
                          <p className="leading-snug">{app.nextAction}</p>
                          <p className="text-[#525252] font-mono tabular-nums">
                            Due {app.nextActionDate}
                          </p>
                        </div>

                        {/* Stage Move Selector */}
                        <div className="pt-1">
                          <label
                            htmlFor={`stage-select-${app.id}`}
                            className="sr-only"
                          >
                            Change stage for {app.company}
                          </label>
                          <select
                            id={`stage-select-${app.id}`}
                            value={app.stage}
                            onChange={(e) =>
                              onChangeStage(
                                app.id,
                                e.target.value as PipelineStage
                              )
                            }
                            className="w-full px-2.5 py-1.5 text-xs font-semibold bg-[#FBF9F7] border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00] cursor-pointer"
                          >
                            {PIPELINE_STAGES.map((s) => (
                              <option key={s} value={s}>
                                Stage: {s}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Cross-workspace quick links */}
                        <div className="flex items-center justify-between pt-2 border-t border-[#F6F3EF] text-xs font-semibold">
                          <button
                            type="button"
                            onClick={() =>
                              onJumpToResearch(app.company, app.role)
                            }
                            className="inline-flex items-center gap-1 text-[#212121] hover:text-black hover:underline cursor-pointer"
                          >
                            <Search className="w-3 h-3" aria-hidden="true" />
                            Brief
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onJumpToEmailFinder(app.company, app.domain)
                            }
                            className="inline-flex items-center gap-1 text-[#212121] hover:text-black hover:underline cursor-pointer"
                          >
                            <Mail className="w-3 h-3" aria-hidden="true" />
                            Email
                          </button>
                          <button
                            type="button"
                            onClick={() => onJumpToInterview(app.company)}
                            className="inline-flex items-center gap-1 text-[#212121] hover:text-black hover:underline cursor-pointer"
                          >
                            <MessageSquare
                              className="w-3 h-3"
                              aria-hidden="true"
                            />
                            Prep
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* High-Density Table View */
        <div className="bg-white border border-[#DEDEDE] rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DEDEDE] bg-[#F6F3EF] text-xs font-bold text-black">
                <th className="py-3 px-4">Company & Role</th>
                <th className="py-3 px-4">Stage</th>
                <th className="py-3 px-4">Compensation</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Next Action</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F6F3EF] text-sm">
              {filtered.map((app) => (
                <tr
                  key={app.id}
                  className="hover:bg-[#FBF9F7] transition-colors"
                >
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-black">{app.company}</p>
                    <p className="text-xs text-[#525252]">{app.role}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      aria-label={`Stage for ${app.company}`}
                      value={app.stage}
                      onChange={(e) =>
                        onChangeStage(app.id, e.target.value as PipelineStage)
                      }
                      className="px-2.5 py-1 text-xs font-semibold bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                    >
                      {PIPELINE_STAGES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-xs font-medium text-black whitespace-nowrap">
                    {app.salaryRange}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#212121]">
                    {app.location} · {app.workMode}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#212121]">
                    <p className="font-medium text-black">{app.nextAction}</p>
                    <p className="font-mono tabular-nums text-[#525252]">
                      {app.nextActionDate}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => onJumpToEmailFinder(app.company, app.domain)}
                      className="text-xs font-semibold text-black hover:underline cursor-pointer"
                    >
                      Find Email
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditRole(app)}
                      className="text-xs font-semibold text-[#525252] hover:text-black cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRole(app.id)}
                      className="text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
