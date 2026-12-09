'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Download, RotateCcw } from 'lucide-react';
import type {
  CareerPath,
  CompanyDossier,
  InterviewQuestion,
  JobApplication,
  JobOffer,
  LinkedInContact,
  OutreachStatus,
  PathMilestone,
  PipelineStage,
  ResearchSubTab,
  StarStory,
  WorkspaceState,
  WorkspaceTab,
} from '@/lib/types';
import { SEED_WORKSPACE } from '@/lib/seed-data';
import Header from './Header';
import PathsSection from './PathsSection';
import PipelineSection from './PipelineSection';
import ResearchSection from './ResearchSection';
import InterviewSection from './InterviewSection';
import OffersSection from './OffersSection';
import ApplicationModal from './ApplicationModal';

const STORAGE_KEY = 'pathfinder_workspace_v1';

export default function JobSearchApp() {
  const [state, setState] = useState<WorkspaceState>(SEED_WORKSPACE);
  const [hydrated, setHydrated] = useState(false);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('paths');
  const [researchSubTab, setResearchSubTab] =
    useState<ResearchSubTab>('dossiers');
  const [prefillCompany, setPrefillCompany] = useState<string | undefined>(
    undefined
  );
  const [prefillRole, setPrefillRole] = useState<string | undefined>(undefined);
  const [prefillDomain, setPrefillDomain] = useState<string | undefined>(
    undefined
  );
  const [interviewFilterCompany, setInterviewFilterCompany] = useState<
    string | undefined
  >(undefined);

  // Add / Edit Role Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<JobApplication | null>(null);
  const [modalPrefillCompany, setModalPrefillCompany] = useState<
    string | undefined
  >(undefined);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<WorkspaceState>;
          if (parsed && Array.isArray(parsed.applications)) {
            setState({
              ...SEED_WORKSPACE,
              ...parsed,
            });
          }
        }
      } catch {
        // Ignore malformed storage and keep seed workspace
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  // Cross-module navigation helpers
  const switchTab = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const openAddRoleModal = (company?: string) => {
    setEditingApp(null);
    setModalPrefillCompany(company);
    setModalOpen(true);
  };

  const openEditRoleModal = (app: JobApplication) => {
    setEditingApp(app);
    setModalPrefillCompany(undefined);
    setModalOpen(true);
  };

  const jumpToResearch = (company: string, role?: string) => {
    setPrefillCompany(company);
    setPrefillRole(role);
    setPrefillDomain(undefined);
    setResearchSubTab('dossiers');
    switchTab('research');
  };

  const jumpToEmailFinder = (company?: string, domain?: string) => {
    setPrefillCompany(company);
    setPrefillDomain(domain);
    setResearchSubTab('email-finder');
    switchTab('research');
  };

  const jumpToInterview = (company: string) => {
    setInterviewFilterCompany(company);
    switchTab('interview');
  };

  // State mutations
  const handleToggleMilestone = (pathId: string, milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      paths: prev.paths.map((path) =>
        path.id !== pathId
          ? path
          : {
              ...path,
              milestones: path.milestones.map((m) =>
                m.id === milestoneId ? { ...m, completed: !m.completed } : m
              ),
            }
      ),
    }));
  };

  const handleAddMilestone = (
    pathId: string,
    title: string,
    category: PathMilestone['category']
  ) => {
    setState((prev) => ({
      ...prev,
      paths: prev.paths.map((path) =>
        path.id !== pathId
          ? path
          : {
              ...path,
              milestones: [
                ...path.milestones,
                {
                  id: `ms-${Date.now()}`,
                  title,
                  category,
                  completed: false,
                },
              ],
            }
      ),
    }));
  };

  const handleDeleteMilestone = (pathId: string, milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      paths: prev.paths.map((path) =>
        path.id !== pathId
          ? path
          : {
              ...path,
              milestones: path.milestones.filter((m) => m.id !== milestoneId),
            }
      ),
    }));
  };

  const handleCreatePath = (newPath: CareerPath) => {
    setState((prev) => ({
      ...prev,
      paths: [newPath, ...prev.paths],
      activePathId: newPath.id,
    }));
  };

  const handleSaveApplication = (app: JobApplication) => {
    setState((prev) => {
      const exists = prev.applications.some((a) => a.id === app.id);
      return {
        ...prev,
        applications: exists
          ? prev.applications.map((a) => (a.id === app.id ? app : a))
          : [app, ...prev.applications],
      };
    });
    if (activeTab === 'paths') {
      switchTab('pipeline');
    }
  };

  const handleDeleteApplication = (id: string) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.filter((a) => a.id !== id),
    }));
  };

  const handleChangeStage = (id: string, stage: PipelineStage) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === id ? { ...a, stage } : a
      ),
    }));
  };

  const handleAddDossier = (dossier: CompanyDossier) => {
    setState((prev) => ({
      ...prev,
      dossiers: [dossier, ...prev.dossiers],
    }));
  };

  const handleUpdateDossierNotes = (id: string, personalNotes: string) => {
    setState((prev) => ({
      ...prev,
      dossiers: prev.dossiers.map((d) =>
        d.id === id ? { ...d, personalNotes } : d
      ),
    }));
  };

  const handleDeleteDossier = (id: string) => {
    setState((prev) => ({
      ...prev,
      dossiers: prev.dossiers.filter((d) => d.id !== id),
    }));
  };

  const handleAddContact = (contact: LinkedInContact) => {
    setState((prev) => ({
      ...prev,
      contacts: [contact, ...prev.contacts],
    }));
  };

  const handleUpdateContactStatus = (id: string, status: OutreachStatus) => {
    setState((prev) => ({
      ...prev,
      contacts: prev.contacts.map((c) =>
        c.id === id ? { ...c, status } : c
      ),
    }));
  };

  const handleDeleteContact = (id: string) => {
    setState((prev) => ({
      ...prev,
      contacts: prev.contacts.filter((c) => c.id !== id),
    }));
  };

  const handleToggleChecklist = (id: string) => {
    setState((prev) => ({
      ...prev,
      prepChecklist: prev.prepChecklist.map((c) =>
        c.id === id ? { ...c, done: !c.done } : c
      ),
    }));
  };

  const handleAddStory = (story: StarStory) => {
    setState((prev) => ({
      ...prev,
      stories: [story, ...prev.stories],
    }));
  };

  const handleDeleteStory = (id: string) => {
    setState((prev) => ({
      ...prev,
      stories: prev.stories.filter((s) => s.id !== id),
    }));
  };

  const handleUpdateQuestion = (
    id: string,
    updates: Partial<InterviewQuestion>
  ) => {
    setState((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === id ? { ...q, ...updates } : q
      ),
    }));
  };

  const handleAddQuestions = (items: InterviewQuestion[]) => {
    setState((prev) => ({
      ...prev,
      questions: [...items, ...prev.questions],
    }));
  };

  const handleDeleteQuestion = (id: string) => {
    setState((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== id),
    }));
  };

  const handleSaveOffer = (offer: JobOffer) => {
    setState((prev) => {
      const exists = prev.offers.some((o) => o.id === offer.id);
      return {
        ...prev,
        offers: exists
          ? prev.offers.map((o) => (o.id === offer.id ? offer : o))
          : [offer, ...prev.offers],
      };
    });
  };

  const handleDeleteOffer = (id: string) => {
    setState((prev) => ({
      ...prev,
      offers: prev.offers.filter((o) => o.id !== id),
    }));
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pathfinder-job-search-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetDemo = () => {
    setState(SEED_WORKSPACE);
    window.localStorage.removeItem(STORAGE_KEY);
    setConfirmReset(false);
  };

  return (
    <div className="min-h-screen flex flex-col wttj-grid-bg">
      <Header
        activeTab={activeTab}
        onSelectTab={switchTab}
        onOpenAddModal={() => openAddRoleModal()}
      />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'paths' && (
              <PathsSection
                paths={state.paths}
                activePathId={state.activePathId}
                applications={state.applications}
                offers={state.offers}
                onSelectPath={(id) =>
                  setState((prev) => ({ ...prev, activePathId: id }))
                }
                onToggleMilestone={handleToggleMilestone}
                onAddMilestone={handleAddMilestone}
                onDeleteMilestone={handleDeleteMilestone}
                onCreatePath={handleCreatePath}
                onOpenAddRole={openAddRoleModal}
                onJumpToResearch={(c) => jumpToResearch(c)}
                onJumpToEmailFinder={(c) => jumpToEmailFinder(c)}
                onJumpToPipeline={() => switchTab('pipeline')}
                onJumpToOffers={() => switchTab('offers')}
              />
            )}

            {activeTab === 'pipeline' && (
              <PipelineSection
                applications={state.applications}
                onAddRole={() => openAddRoleModal()}
                onEditRole={openEditRoleModal}
                onDeleteRole={handleDeleteApplication}
                onChangeStage={handleChangeStage}
                onJumpToResearch={jumpToResearch}
                onJumpToEmailFinder={jumpToEmailFinder}
                onJumpToInterview={jumpToInterview}
              />
            )}

            {activeTab === 'research' && (
              <ResearchSection
                key={`research-${prefillCompany ?? ''}-${prefillRole ?? ''}-${prefillDomain ?? ''}`}
                subTab={researchSubTab}
                onSelectSubTab={setResearchSubTab}
                dossiers={state.dossiers}
                contacts={state.contacts}
                prefillCompany={prefillCompany}
                prefillRole={prefillRole}
                prefillDomain={prefillDomain}
                onAddDossier={handleAddDossier}
                onUpdateDossierNotes={handleUpdateDossierNotes}
                onDeleteDossier={handleDeleteDossier}
                onAddContact={handleAddContact}
                onUpdateContactStatus={handleUpdateContactStatus}
                onDeleteContact={handleDeleteContact}
              />
            )}

            {activeTab === 'interview' && (
              <InterviewSection
                applications={state.applications}
                stories={state.stories}
                questions={state.questions}
                checklist={state.prepChecklist}
                filterCompany={interviewFilterCompany}
                onToggleChecklist={handleToggleChecklist}
                onAddStory={handleAddStory}
                onDeleteStory={handleDeleteStory}
                onUpdateQuestion={handleUpdateQuestion}
                onAddQuestions={handleAddQuestions}
                onDeleteQuestion={handleDeleteQuestion}
              />
            )}

            {activeTab === 'offers' && (
              <OffersSection
                offers={state.offers}
                onSaveOffer={handleSaveOffer}
                onDeleteOffer={handleDeleteOffer}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Clean Black WTTJ Footer */}
      <footer className="bg-black text-white mt-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <p className="font-display font-extrabold text-lg text-white">
              Pathfinder
            </p>
            <p className="text-xs text-[#DEDEDE]">
              Your personal job search workspace — stored locally in your
              browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white border border-white/25 hover:border-white rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export Backup (JSON)
            </button>

            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="px-3 py-2 text-xs font-semibold text-white bg-[#DC2626] rounded-lg cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-2 text-xs font-semibold text-white border border-white/25 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#DEDEDE] hover:text-white border border-white/20 hover:border-white/50 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset Demo Data
              </button>
            )}
          </div>
        </div>
      </footer>

      {modalOpen && (
        <ApplicationModal
          key={editingApp?.id || modalPrefillCompany || 'new-app'}
          open={modalOpen}
          editingApp={editingApp}
          prefillCompany={modalPrefillCompany}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveApplication}
        />
      )}
    </div>
  );
}
