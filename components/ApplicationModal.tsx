'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import type { JobApplication, PipelineStage, PriorityLevel } from '@/lib/types';
import { PIPELINE_STAGES, normalizeDomain } from '@/lib/job-logic';

interface ApplicationModalProps {
  open: boolean;
  editingApp: JobApplication | null;
  prefillCompany?: string;
  onClose: () => void;
  onSave: (app: JobApplication) => void;
}

export default function ApplicationModal({
  open,
  editingApp,
  prefillCompany,
  onClose,
  onSave,
}: ApplicationModalProps) {
  const initialCompany = editingApp?.company || prefillCompany || '';
  const [company, setCompany] = useState(initialCompany);
  const [domain, setDomain] = useState(
    editingApp?.domain ||
      (initialCompany ? normalizeDomain(initialCompany) : '')
  );
  const [role, setRole] = useState(editingApp?.role || '');
  const [location, setLocation] = useState(editingApp?.location || 'Remote');
  const [workMode, setWorkMode] = useState<'Remote' | 'Hybrid' | 'On-site'>(
    editingApp?.workMode || 'Remote'
  );
  const [stage, setStage] = useState<PipelineStage>(
    editingApp?.stage || 'Saved'
  );
  const [priority, setPriority] = useState<PriorityLevel>(
    editingApp?.priority || 'High'
  );
  const [salaryRange, setSalaryRange] = useState(editingApp?.salaryRange || '');
  const [nextAction, setNextAction] = useState(
    editingApp?.nextAction || 'Research company & identify hiring manager'
  );
  const [nextActionDate, setNextActionDate] = useState(
    editingApp?.nextActionDate || new Date().toISOString().slice(0, 10)
  );
  const [contactName, setContactName] = useState(editingApp?.contactName || '');
  const [contactEmail, setContactEmail] = useState(
    editingApp?.contactEmail || ''
  );
  const [notes, setNotes] = useState(editingApp?.notes || '');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedCompany = company.trim();
    const trimmedRole = role.trim();

    if (!trimmedCompany || !trimmedRole) {
      setError('Company name and role title are both required.');
      return;
    }

    const saved: JobApplication = {
      id: editingApp?.id || `app-${Date.now()}`,
      company: trimmedCompany,
      domain: normalizeDomain(domain || trimmedCompany),
      role: trimmedRole,
      location: location.trim() || 'Remote',
      workMode,
      stage,
      priority,
      salaryRange: salaryRange.trim() || 'TBD',
      appliedDate:
        editingApp?.appliedDate || new Date().toISOString().slice(0, 10),
      nextAction: nextAction.trim() || 'Review role requirements',
      nextActionDate:
        nextActionDate || new Date().toISOString().slice(0, 10),
      contactName: contactName.trim() || undefined,
      contactEmail: contactEmail.trim() || undefined,
      notes: notes.trim(),
    };

    onSave(saved);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
    >
      <div className="bg-white border border-[#DEDEDE] rounded-lg shadow-[0_12px_32px_0_rgba(0,0,0,0.16)] w-full max-w-xl my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#F6F3EF]">
          <h2
            id="app-modal-title"
            className="font-display font-extrabold text-xl text-black"
          >
            {editingApp ? 'Edit Application' : 'Add Role to Pipeline'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close application form"
            className="p-2 rounded-lg text-[#212121] hover:bg-[#F6F3EF] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="px-4 py-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm font-medium text-[#DC2626]"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="app-company"
                className="block text-sm font-semibold text-black mb-1"
              >
                Company *
              </label>
              <input
                id="app-company"
                type="text"
                value={company}
                onChange={(e) => {
                  setCompany(e.target.value);
                  if (!editingApp) {
                    setDomain(normalizeDomain(e.target.value));
                  }
                }}
                placeholder="e.g. Datadog"
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00] focus:border-black"
              />
            </div>

            <div>
              <label
                htmlFor="app-role"
                className="block text-sm font-semibold text-black mb-1"
              >
                Role Title *
              </label>
              <input
                id="app-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Staff Product Manager"
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00] focus:border-black"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="app-stage"
                className="block text-sm font-semibold text-black mb-1"
              >
                Stage
              </label>
              <select
                id="app-stage"
                value={stage}
                onChange={(e) => setStage(e.target.value as PipelineStage)}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              >
                {PIPELINE_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="app-priority"
                className="block text-sm font-semibold text-black mb-1"
              >
                Priority
              </label>
              <select
                id="app-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="app-mode"
                className="block text-sm font-semibold text-black mb-1"
              >
                Work Mode
              </label>
              <select
                id="app-mode"
                value={workMode}
                onChange={(e) =>
                  setWorkMode(
                    e.target.value as 'Remote' | 'Hybrid' | 'On-site'
                  )
                }
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="app-salary"
                className="block text-sm font-semibold text-black mb-1"
              >
                Compensation Range
              </label>
              <input
                id="app-salary"
                type="text"
                value={salaryRange}
                onChange={(e) => setSalaryRange(e.target.value)}
                placeholder="e.g. $200k – $235k"
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              />
            </div>

            <div>
              <label
                htmlFor="app-location"
                className="block text-sm font-semibold text-black mb-1"
              >
                Location
              </label>
              <input
                id="app-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. New York, NY"
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="app-next-action"
                className="block text-sm font-semibold text-black mb-1"
              >
                Next Action
              </label>
              <input
                id="app-next-action"
                type="text"
                value={nextAction}
                onChange={(e) => setNextAction(e.target.value)}
                placeholder="e.g. Follow up with hiring manager"
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              />
            </div>

            <div>
              <label
                htmlFor="app-next-date"
                className="block text-sm font-semibold text-black mb-1"
              >
                Follow-Up Date
              </label>
              <input
                id="app-next-date"
                type="date"
                value={nextActionDate}
                onChange={(e) => setNextActionDate(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="app-notes"
              className="block text-sm font-semibold text-black mb-1"
            >
              Notes
            </label>
            <textarea
              id="app-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Role focus, recruiter insights, referral context..."
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#F6F3EF]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-semibold text-black bg-white border border-[#DEDEDE] hover:border-[#BDBDBD] rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold text-black bg-[#FFCD00] hover:bg-[#E5B800] rounded-lg transition-colors cursor-pointer"
            >
              {editingApp ? 'Save Changes' : 'Save to Pipeline'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
