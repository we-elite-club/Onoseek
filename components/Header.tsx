'use client';

import type { WorkspaceTab } from '@/lib/types';
import { Plus } from 'lucide-react';

interface HeaderProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onOpenAddModal: () => void;
}

const NAV_ITEMS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'paths', label: 'Paths' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'research', label: 'Research' },
  { id: 'interview', label: 'Interview Prep' },
  { id: 'offers', label: 'Offers' },
];

export default function Header({
  activeTab,
  onSelectTab,
  onOpenAddModal,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#F6F3EF] shadow-[0_1px_2px_0_rgba(0,0,0,0.04)]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('paths')}
          className="font-display font-extrabold text-xl tracking-tight text-black whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCD00] rounded-lg px-1 -ml-1 cursor-pointer"
        >
          Pathfinder
        </button>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Primary workspace navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCD00] rounded-sm ${
                  isActive
                    ? 'text-black'
                    : 'text-[#525252] hover:text-black'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[13px] h-[3px] bg-[#FFCD00]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary neutral action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-black hover:bg-[#212121] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCD00] focus-visible:ring-offset-1"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add Role
          </button>
        </div>
      </div>

      {/* Compact single-row mobile tab strip */}
      <nav
        aria-label="Mobile workspace navigation"
        className="md:hidden border-t border-[#F6F3EF] bg-white"
      >
        <div className="flex items-center justify-between gap-1 px-3 py-1.5">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const mobileLabel =
              item.id === 'interview' ? 'Interview' : item.label;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#FFE166] text-black border border-black'
                    : 'text-[#212121] hover:bg-[#FFF1B2]'
                }`}
              >
                {mobileLabel}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
