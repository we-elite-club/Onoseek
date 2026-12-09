'use client';

import { useState } from 'react';
import Markdown from 'react-markdown';
import {
  BookOpen,
  CheckCircle2,
  CheckSquare,
  Loader2,
  MessageSquare,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import type {
  InterviewCategory,
  InterviewQuestion,
  JobApplication,
  PrepChecklistItem,
  StarStory,
} from '@/lib/types';

interface InterviewSectionProps {
  applications: JobApplication[];
  stories: StarStory[];
  questions: InterviewQuestion[];
  checklist: PrepChecklistItem[];
  filterCompany?: string;
  onToggleChecklist: (id: string) => void;
  onAddStory: (story: StarStory) => void;
  onDeleteStory: (id: string) => void;
  onUpdateQuestion: (id: string, updates: Partial<InterviewQuestion>) => void;
  onAddQuestions: (items: InterviewQuestion[]) => void;
  onDeleteQuestion: (id: string) => void;
}

const CATEGORIES: InterviewCategory[] = [
  'Behavioral',
  'Product & Strategy',
  'Technical & Execution',
  'Leadership',
];

export default function InterviewSection({
  applications,
  stories,
  questions,
  checklist,
  filterCompany,
  onToggleChecklist,
  onAddStory,
  onDeleteStory,
  onUpdateQuestion,
  onAddQuestions,
  onDeleteQuestion,
}: InterviewSectionProps) {
  const [activeSubTab, setActiveSubTab] = useState<'practice' | 'stories'>(
    'practice'
  );
  const [selectedCompany, setSelectedCompany] = useState(
    filterCompany || 'All'
  );
  const [selectedQuestionId, setSelectedQuestionId] = useState(
    questions[0]?.id || ''
  );

  // AI coaching & question generation
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState('');
  const [genCompany, setGenCompany] = useState(
    applications.find((a) => a.stage === 'Interviewing')?.company || 'Figma'
  );
  const [genRole, setGenRole] = useState('Senior Product Manager');
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState('');

  // New STAR story form
  const [showStoryForm, setShowStoryForm] = useState(false);
  const [storyTitle, setStoryTitle] = useState('');
  const [storyCategory, setStoryCategory] =
    useState<InterviewCategory>('Behavioral');
  const [storyCompany, setStoryCompany] = useState('');
  const [situation, setSituation] = useState('');
  const [task, setTask] = useState('');
  const [actionText, setActionText] = useState('');
  const [result, setResult] = useState('');
  const [storyError, setStoryError] = useState('');

  const interviewingApps = applications.filter(
    (a) => a.stage === 'Interviewing' || a.stage === 'Offer'
  );

  const companyOptions = Array.from(
    new Set([
      ...applications.map((a) => a.company),
      ...questions.map((q) => q.company),
    ])
  ).filter(Boolean);

  const filteredQuestions =
    selectedCompany === 'All'
      ? questions
      : questions.filter((q) => q.company === selectedCompany);

  const activeQuestion =
    filteredQuestions.find((q) => q.id === selectedQuestionId) ||
    filteredQuestions[0] ||
    null;

  const handleRequestFeedback = async () => {
    if (!activeQuestion) return;
    if (!activeQuestion.draftAnswer.trim()) {
      setCoachError('Write a draft answer first before asking for AI feedback.');
      return;
    }
    setCoachError('');
    setCoachLoading(true);
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'interview-feedback',
          question: activeQuestion.question,
          draftAnswer: activeQuestion.draftAnswer,
          company: activeQuestion.company,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate feedback.');
      }
      onUpdateQuestion(activeQuestion.id, {
        aiFeedback: data.feedback,
        practiced: true,
      });
    } catch (err) {
      setCoachError(
        err instanceof Error ? err.message : 'Feedback request failed.'
      );
    } finally {
      setCoachLoading(false);
    }
  };

  const handleGenerateQuestions = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!genCompany.trim()) {
      setGenError('Enter a company name first.');
      return;
    }
    setGenError('');
    setGenLoading(true);
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate-questions',
          company: genCompany.trim(),
          role: genRole.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to generate interview questions.');
      }
      const created: InterviewQuestion[] = (data.questions || []).map(
        (item: { question: string; category: InterviewCategory }, i: number) => ({
          id: `q-${Date.now()}-${i}`,
          question: item.question,
          category: item.category || 'Behavioral',
          company: genCompany.trim(),
          draftAnswer: '',
          practiced: false,
        })
      );
      if (created.length > 0) {
        onAddQuestions(created);
        setSelectedCompany(genCompany.trim());
        setSelectedQuestionId(created[0].id);
      }
    } catch (err) {
      setGenError(
        err instanceof Error ? err.message : 'Question generation failed.'
      );
    } finally {
      setGenLoading(false);
    }
  };

  const handleCreateStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyTitle.trim() || !situation.trim() || !result.trim()) {
      setStoryError('Title, Situation, and Result are required for a STAR story.');
      return;
    }
    setStoryError('');
    const newStory: StarStory = {
      id: `story-${Date.now()}`,
      title: storyTitle.trim(),
      competency: storyCategory,
      linkedCompany: storyCompany.trim() || 'General',
      situation: situation.trim(),
      task: task.trim() || 'Deliver measurable outcome under tight timeline.',
      action: actionText.trim() || 'Led cross-functional execution end-to-end.',
      result: result.trim(),
    };
    onAddStory(newStory);
    setStoryTitle('');
    setStoryCompany('');
    setSituation('');
    setTask('');
    setActionText('');
    setResult('');
    setShowStoryForm(false);
  };

  const completedChecklist = checklist.filter((c) => c.done).length;

  return (
    <div className="space-y-8">
      {/* Header + Sub-tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-black">
            Interview{' '}
            <span className="inline-block bg-[#C9C9FF] px-2 rounded-sm">
              Prep Studio
            </span>
          </h1>
          <p className="text-sm font-medium text-[#212121] mt-2">
            Rehearse crisp STAR stories, get hiring-manager feedback on your
            draft answers, and walk into every call calm and ready.
          </p>
        </div>

        <div role="tablist" aria-label="Interview tools" className="flex gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={activeSubTab === 'practice'}
            onClick={() => setActiveSubTab('practice')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSubTab === 'practice'
                ? 'bg-[#FFE166] border-2 border-black text-black font-bold'
                : 'bg-white border border-[#DEDEDE] text-[#212121] font-medium hover:bg-[#FFF1B2]'
            }`}
          >
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
            Practice & AI Coach
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSubTab === 'stories'}
            onClick={() => setActiveSubTab('stories')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSubTab === 'stories'
                ? 'bg-[#FFE166] border-2 border-black text-black font-bold'
                : 'bg-white border border-[#DEDEDE] text-[#212121] font-medium hover:bg-[#FFF1B2]'
            }`}
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            STAR Story Bank ({stories.length})
          </button>
        </div>
      </div>

      {/* Upcoming Interviews & Pre-Call Checklist Band */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#F6F3EF] rounded-lg p-5 space-y-3">
          <h2 className="font-display font-bold text-base text-black">
            Active Interview Loops ({interviewingApps.length})
          </h2>
          {interviewingApps.length === 0 ? (
            <p className="text-sm text-[#525252]">
              Move a role to Interviewing in your Pipeline to see it here.
            </p>
          ) : (
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {interviewingApps.map((app) => (
                <li
                  key={app.id}
                  className="bg-white border border-[#DEDEDE] rounded-lg p-3.5"
                >
                  <p className="text-xs font-semibold text-[#525252]">
                    {app.company} · {app.stage}
                  </p>
                  <p className="font-bold text-sm text-black mt-0.5">
                    {app.role}
                  </p>
                  <p className="text-xs text-[#212121] mt-1.5">
                    {app.nextAction}
                  </p>
                  <p className="text-xs font-mono tabular-nums text-[#525252] mt-1">
                    {app.nextActionDate}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-[#DEDEDE] rounded-lg p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-black">
              Pre-Interview Checklist
            </h2>
            <span className="font-mono tabular-nums text-xs font-semibold text-[#525252]">
              {completedChecklist}/{checklist.length} done
            </span>
          </div>
          <ul className="divide-y divide-[#F6F3EF]">
            {checklist.map((item) => (
              <li key={item.id} className="py-2">
                <button
                  type="button"
                  onClick={() => onToggleChecklist(item.id)}
                  className="flex items-start gap-2.5 text-left w-full cursor-pointer"
                >
                  {item.done ? (
                    <CheckSquare
                      className="w-4 h-4 text-black shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <Square
                      className="w-4 h-4 text-[#525252] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`text-sm ${
                      item.done
                        ? 'line-through text-[#525252]'
                        : 'text-black font-medium'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {activeSubTab === 'practice' ? (
        <div className="space-y-6">
          {/* Generate company-specific questions bar */}
          <form
            onSubmit={handleGenerateQuestions}
            className="bg-white border border-[#DEDEDE] rounded-lg p-5 flex flex-col lg:flex-row lg:items-end gap-4"
          >
            <div className="flex-1">
              <label
                htmlFor="gen-q-company"
                className="block text-xs font-bold text-black mb-1"
              >
                Company
              </label>
              <input
                id="gen-q-company"
                type="text"
                value={genCompany}
                onChange={(e) => setGenCompany(e.target.value)}
                placeholder="e.g. Figma"
                className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              />
            </div>
            <div className="flex-1">
              <label
                htmlFor="gen-q-role"
                className="block text-xs font-bold text-black mb-1"
              >
                Role
              </label>
              <input
                id="gen-q-role"
                type="text"
                value={genRole}
                onChange={(e) => setGenRole(e.target.value)}
                placeholder="e.g. Senior PM, Dev Mode"
                className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              />
            </div>
            <button
              type="submit"
              disabled={genLoading}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-black hover:bg-[#212121] disabled:opacity-60 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              {genLoading && (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              )}
              {genLoading ? 'Generating...' : 'Generate 4 Questions'}
            </button>
          </form>
          {genError && (
            <p role="alert" className="text-xs font-medium text-[#DC2626]">
              {genError}
            </p>
          )}

          {/* Company Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {['All', ...companyOptions].map((comp) => {
              const active = selectedCompany === comp;
              return (
                <button
                  key={comp}
                  type="button"
                  onClick={() => setSelectedCompany(comp)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FFE166] border-2 border-black text-black'
                      : 'bg-white border border-[#DEDEDE] text-[#212121] hover:bg-[#FFF1B2]'
                  }`}
                >
                  {comp}
                </button>
              );
            })}
          </div>

          {/* Question List + Answer Coach */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 bg-[#F6F3EF] rounded-lg p-4 space-y-2.5">
              <h3 className="font-display font-bold text-sm text-black px-1">
                Questions ({filteredQuestions.length})
              </h3>
              {filteredQuestions.map((q) => {
                const isSelected = activeQuestion?.id === q.id;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setSelectedQuestionId(q.id);
                      setCoachError('');
                    }}
                    className={`w-full text-left p-3.5 rounded-lg transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#FFE166] border-2 border-black'
                        : 'bg-white border border-[#DEDEDE] hover:bg-[#FFF8D9]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[#525252]">
                      <span>
                        {q.company} · {q.category}
                      </span>
                      {q.practiced && (
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-black shrink-0"
                          aria-label="Practiced"
                        />
                      )}
                    </div>
                    <p className="text-sm font-semibold text-black mt-1 leading-snug">
                      {q.question}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              {activeQuestion ? (
                <div className="bg-white border border-[#DEDEDE] rounded-lg p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#525252]">
                        {activeQuestion.company} · {activeQuestion.category}
                      </p>
                      <h3 className="font-display font-bold text-xl text-black mt-1">
                        {activeQuestion.question}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteQuestion(activeQuestion.id)}
                      aria-label="Delete interview question"
                      className="p-2 text-[#525252] hover:text-[#DC2626] rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="draft-answer-box"
                      className="block text-sm font-semibold text-black mb-1"
                    >
                      Your Draft Answer (STAR format)
                    </label>
                    <textarea
                      id="draft-answer-box"
                      rows={5}
                      value={activeQuestion.draftAnswer}
                      onChange={(e) =>
                        onUpdateQuestion(activeQuestion.id, {
                          draftAnswer: e.target.value,
                        })
                      }
                      placeholder="Outline Situation, Task, Action, and quantified Result..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F7] border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00] focus:bg-white"
                    />
                  </div>

                  {coachError && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-[#DC2626]"
                    >
                      {coachError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateQuestion(activeQuestion.id, {
                          practiced: !activeQuestion.practiced,
                        })
                      }
                      className="px-3.5 py-2 text-xs font-semibold text-black bg-white border border-[#DEDEDE] hover:border-[#BDBDBD] rounded-lg cursor-pointer"
                    >
                      {activeQuestion.practiced
                        ? 'Marked as Practiced'
                        : 'Mark as Practiced'}
                    </button>

                    <button
                      type="button"
                      disabled={coachLoading}
                      onClick={handleRequestFeedback}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-black bg-[#FFCD00] hover:bg-[#E5B800] disabled:opacity-60 rounded-lg cursor-pointer"
                    >
                      {coachLoading && (
                        <Loader2
                          className="w-4 h-4 animate-spin"
                          aria-hidden="true"
                        />
                      )}
                      {coachLoading ? 'Reviewing Answer...' : 'Get AI Coaching'}
                    </button>
                  </div>

                  {activeQuestion.aiFeedback && (
                    <div className="bg-[#FFF8D9] border border-[#FFE166] rounded-lg p-5 space-y-2">
                      <h4 className="font-display font-bold text-sm text-[#423500]">
                        Hiring-Manager Feedback
                      </h4>
                      <div className="prose prose-sm max-w-none text-[#212121]">
                        <Markdown>{activeQuestion.aiFeedback}</Markdown>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white border border-[#DEDEDE] rounded-lg p-10 text-center text-sm text-[#525252]">
                  Select a question on the left to practice your response.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* STAR STORY BANK */
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-2xl text-black">
              Your STAR Story Bank
            </h2>
            <button
              type="button"
              onClick={() => setShowStoryForm((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-black bg-[#FFCD00] hover:bg-[#E5B800] rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {showStoryForm ? 'Close Form' : 'Add STAR Story'}
            </button>
          </div>

          {showStoryForm && (
            <form
              onSubmit={handleCreateStory}
              className="bg-white border border-[#DEDEDE] rounded-lg p-6 space-y-4"
            >
              <h3 className="font-display font-bold text-lg text-black">
                New STAR Story
              </h3>
              {storyError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-lg"
                >
                  {storyError}
                </p>
              )}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label
                    htmlFor="star-title"
                    className="block text-sm font-semibold text-black mb-1"
                  >
                    Story Title *
                  </label>
                  <input
                    id="star-title"
                    type="text"
                    value={storyTitle}
                    onChange={(e) => setStoryTitle(e.target.value)}
                    placeholder="e.g. Cut API p95 latency by 62% ahead of enterprise launch"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="star-cat"
                    className="block text-sm font-semibold text-black mb-1"
                  >
                    Competency
                  </label>
                  <select
                    id="star-cat"
                    value={storyCategory}
                    onChange={(e) =>
                      setStoryCategory(e.target.value as InterviewCategory)
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="star-situation"
                    className="block text-sm font-semibold text-black mb-1"
                  >
                    Situation *
                  </label>
                  <textarea
                    id="star-situation"
                    rows={2}
                    value={situation}
                    onChange={(e) => setSituation(e.target.value)}
                    placeholder="What context or challenge existed?"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="star-task"
                    className="block text-sm font-semibold text-black mb-1"
                  >
                    Task
                  </label>
                  <textarea
                    id="star-task"
                    rows={2}
                    value={task}
                    onChange={(e) => setTask(e.target.value)}
                    placeholder="What were you specifically responsible for?"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="star-action"
                    className="block text-sm font-semibold text-black mb-1"
                  >
                    Action
                  </label>
                  <textarea
                    id="star-action"
                    rows={2}
                    value={actionText}
                    onChange={(e) => setActionText(e.target.value)}
                    placeholder="What concrete decisions and steps did you lead?"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="star-result"
                    className="block text-sm font-semibold text-black mb-1"
                  >
                    Result (quantified) *
                  </label>
                  <textarea
                    id="star-result"
                    rows={2}
                    value={result}
                    onChange={(e) => setResult(e.target.value)}
                    placeholder="Metrics, revenue, speed, or retention impact..."
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowStoryForm(false)}
                  className="px-4 py-2 text-sm font-semibold text-black bg-white border border-[#DEDEDE] rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-black hover:bg-[#212121] rounded-lg cursor-pointer"
                >
                  Save Story
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {stories.map((story) => (
              <article
                key={story.id}
                className="bg-white border border-[#DEDEDE] rounded-lg p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[#525252]">
                        {story.competency} · {story.linkedCompany}
                      </p>
                      <h3 className="font-display font-bold text-base text-black mt-1">
                        {story.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteStory(story.id)}
                      aria-label={`Delete story ${story.title}`}
                      className="p-1.5 text-[#525252] hover:text-[#DC2626] rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <dl className="space-y-2 text-xs text-[#212121]">
                    <div>
                      <dt className="font-bold text-black inline">Situation: </dt>
                      <dd className="inline">{story.situation}</dd>
                    </div>
                    <div>
                      <dt className="font-bold text-black inline">Task: </dt>
                      <dd className="inline">{story.task}</dd>
                    </div>
                    <div>
                      <dt className="font-bold text-black inline">Action: </dt>
                      <dd className="inline">{story.action}</dd>
                    </div>
                    <div className="bg-[#E7FBD3] rounded-md p-2.5">
                      <dt className="font-bold text-[#1B3A1B] inline">Result: </dt>
                      <dd className="inline text-[#1B3A1B] font-medium">
                        {story.result}
                      </dd>
                    </div>
                  </dl>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
