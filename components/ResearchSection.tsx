'use client';

import { useState } from 'react';
import {
  Building2,
  Check,
  Copy,
  ExternalLink,
  Linkedin,
  Loader2,
  Mail,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import type {
  CompanyDossier,
  EmailCandidate,
  LinkedInContact,
  OutreachStatus,
  ResearchSubTab,
} from '@/lib/types';
import {
  generateEmailCandidates,
  normalizeDomain,
  parseLinkedInUrl,
} from '@/lib/job-logic';

interface ResearchSectionProps {
  subTab: ResearchSubTab;
  onSelectSubTab: (tab: ResearchSubTab) => void;
  dossiers: CompanyDossier[];
  contacts: LinkedInContact[];
  prefillCompany?: string;
  prefillRole?: string;
  prefillDomain?: string;
  onAddDossier: (dossier: CompanyDossier) => void;
  onUpdateDossierNotes: (id: string, notes: string) => void;
  onDeleteDossier: (id: string) => void;
  onAddContact: (contact: LinkedInContact) => void;
  onUpdateContactStatus: (id: string, status: OutreachStatus) => void;
  onDeleteContact: (id: string) => void;
}

const OUTREACH_STATUSES: OutreachStatus[] = [
  'To Reach Out',
  'Emailed',
  'Replied',
  'Referral Secured',
];

interface LookupResult {
  fullName: string;
  company: string;
  domain: string;
  mxVerified: boolean;
  mxProvider: string;
  candidates: EmailCandidate[];
  aiPatternHint: string | null;
  outreachDraft: string;
  aiSources: Array<{ title: string; uri: string }>;
  aiWarning: string | null;
}

export default function ResearchSection({
  subTab,
  onSelectSubTab,
  dossiers,
  contacts,
  prefillCompany,
  prefillRole,
  prefillDomain,
  onAddDossier,
  onUpdateDossierNotes,
  onDeleteDossier,
  onAddContact,
  onUpdateContactStatus,
  onDeleteContact,
}: ResearchSectionProps) {
  const initialDomain =
    prefillDomain || (prefillCompany ? normalizeDomain(prefillCompany) : '');

  // Company research state
  const [companyQuery, setCompanyQuery] = useState(prefillCompany || '');
  const [roleQuery, setRoleQuery] = useState(prefillRole || '');
  const [domainQuery, setDomainQuery] = useState(initialDomain);
  const [selectedDossierId, setSelectedDossierId] = useState<string>(
    dossiers[0]?.id || ''
  );
  const [researchLoading, setResearchLoading] = useState(false);
  const [researchError, setResearchError] = useState('');

  // LinkedIn Email Finder state
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactRole, setContactRole] = useState('');
  const [finderCompany, setFinderCompany] = useState(prefillCompany || '');
  const [finderDomain, setFinderDomain] = useState(initialDomain);
  const [targetJob, setTargetJob] = useState(prefillRole || '');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState<LookupResult | null>(null);
  const [selectedEmail, setSelectedEmail] = useState('');
  const [editableDraft, setEditableDraft] = useState('');
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState('');

  const activeDossier =
    dossiers.find((d) => d.id === selectedDossierId) || dossiers[0] || null;

  const parsedPreview = linkedinUrl ? parseLinkedInUrl(linkedinUrl) : null;

  const handleLinkedInChange = (val: string) => {
    setLinkedinUrl(val);
    const parsed = parseLinkedInUrl(val);
    if (parsed.isValidUrl && parsed.fullName) {
      setContactName(parsed.fullName);
    }
  };

  const handleRunCompanyResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const company = companyQuery.trim();
    if (!company) {
      setResearchError('Enter a company name to research.');
      return;
    }
    setResearchError('');
    setResearchLoading(true);
    try {
      const res = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company,
          targetRole: roleQuery.trim(),
          domain: domainQuery.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to generate company dossier.');
      }

      const newDossier: CompanyDossier = {
        id: `dos-${Date.now()}`,
        company: data.company,
        domain: data.domain,
        targetRole: data.targetRole,
        updatedAt: data.updatedAt,
        overview: data.overview,
        recentNews: data.recentNews || [],
        cultureSignals: data.cultureSignals || [],
        interviewProcess: data.interviewProcess || '',
        smartQuestions: data.smartQuestions || [],
        personalNotes: '',
        sources: data.sources || [],
      };

      onAddDossier(newDossier);
      setSelectedDossierId(newDossier.id);
    } catch (err) {
      setResearchError(
        err instanceof Error ? err.message : 'Research request failed.'
      );
    } finally {
      setResearchLoading(false);
    }
  };

  const runEmailLookup = async (includeAi: boolean) => {
    const effectiveName =
      contactName.trim() || parsedPreview?.fullName || '';
    const effectiveDomain = normalizeDomain(
      finderDomain.trim() || finderCompany.trim()
    );

    if (!effectiveName) {
      setLookupError(
        'Paste a valid LinkedIn profile URL (linkedin.com/in/...) or enter the person’s full name.'
      );
      return;
    }
    if (!effectiveDomain) {
      setLookupError('Enter a company name or website domain.');
      return;
    }

    setLookupError('');
    setSavedToast('');
    setLookupLoading(true);

    try {
      const res = await fetch('/api/find-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          linkedinUrl: linkedinUrl.trim(),
          fullName: effectiveName,
          company: finderCompany.trim() || effectiveDomain,
          domain: effectiveDomain,
          roleTitle: contactRole.trim(),
          targetJob: targetJob.trim(),
          includeAi,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not resolve email patterns.');
      }

      setLookupResult(data);
      setSelectedEmail(data.candidates?.[0]?.email || '');
      setEditableDraft(data.outreachDraft || '');
    } catch (err) {
      // Fall back to local deterministic candidates if server request unexpectedly errors
      const localCandidates = generateEmailCandidates(
        effectiveName,
        effectiveDomain
      );
      setLookupError(
        err instanceof Error ? err.message : 'Lookup failed.'
      );
      if (localCandidates.length > 0 && !lookupResult) {
        setLookupResult({
          fullName: effectiveName,
          company: finderCompany.trim() || effectiveDomain,
          domain: effectiveDomain,
          mxVerified: false,
          mxProvider: 'DNS check unavailable',
          candidates: localCandidates,
          aiPatternHint: null,
          outreachDraft: `Hi ${effectiveName.split(' ')[0]},\n\nI came across your profile while researching ${
            finderCompany.trim() || effectiveDomain
          }. I would love to connect briefly about open roles on your team.`,
          aiSources: [],
          aiWarning: null,
        });
        setSelectedEmail(localCandidates[0].email);
      }
    } finally {
      setLookupLoading(false);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard may be restricted in headless mode
    }
    setCopiedValue(text);
    setTimeout(() => setCopiedValue(null), 1800);
  };

  const handleSaveContact = () => {
    if (!lookupResult || !selectedEmail) return;
    const newContact: LinkedInContact = {
      id: `cnt-${Date.now()}`,
      fullName: lookupResult.fullName,
      roleTitle: contactRole.trim() || 'Hiring Contact',
      company: lookupResult.company,
      domain: lookupResult.domain,
      linkedinUrl: linkedinUrl.trim(),
      primaryEmail: selectedEmail,
      mxProvider: lookupResult.mxProvider,
      mxVerified: lookupResult.mxVerified,
      status: 'To Reach Out',
      outreachDraft: editableDraft,
      savedAt: new Date().toISOString().slice(0, 10),
    };
    onAddContact(newContact);
    setSavedToast(`Saved ${newContact.fullName} (${newContact.primaryEmail}) to Outreach Tracker.`);
  };

  return (
    <div className="space-y-8">
      {/* Header + Sub-Tab Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-black">
            Research &{' '}
            <span className="inline-block bg-[#CFEBB0] px-2 rounded-sm">
              Outreach
            </span>
          </h1>
          <p className="text-sm font-medium text-[#212121] mt-2">
            Build grounded company briefs with live web sources or turn a
            LinkedIn profile into verified-pattern corporate emails.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Research tools"
          className="flex items-center gap-2 shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'dossiers'}
            onClick={() => onSelectSubTab('dossiers')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'dossiers'
                ? 'bg-[#FFE166] border-2 border-black text-black font-bold'
                : 'bg-white border border-[#DEDEDE] text-[#212121] font-medium hover:bg-[#FFF1B2]'
            }`}
          >
            <Building2 className="w-4 h-4" aria-hidden="true" />
            Company Research
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'email-finder'}
            onClick={() => onSelectSubTab('email-finder')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'email-finder'
                ? 'bg-[#FFE166] border-2 border-black text-black font-bold'
                : 'bg-white border border-[#DEDEDE] text-[#212121] font-medium hover:bg-[#FFF1B2]'
            }`}
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            LinkedIn Email Finder
          </button>
        </div>
      </div>

      {subTab === 'dossiers' ? (
        /* TAB 1: COMPANY RESEARCH DOSSIERS */
        <div className="space-y-8">
          <form
            onSubmit={handleRunCompanyResearch}
            className="bg-white border border-[#DEDEDE] rounded-lg p-6 space-y-4"
          >
            <h2 className="font-display font-bold text-lg text-black">
              Generate Live Company Dossier
            </h2>
            {researchError && (
              <div
                role="alert"
                className="px-4 py-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm font-medium text-[#DC2626]"
              >
                {researchError}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="res-company"
                  className="block text-sm font-semibold text-black mb-1"
                >
                  Company Name *
                </label>
                <input
                  id="res-company"
                  type="text"
                  value={companyQuery}
                  onChange={(e) => {
                    setCompanyQuery(e.target.value);
                    setDomainQuery(normalizeDomain(e.target.value));
                  }}
                  placeholder="e.g. Figma, Vercel, Mistral AI"
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                />
              </div>
              <div>
                <label
                  htmlFor="res-role"
                  className="block text-sm font-semibold text-black mb-1"
                >
                  Target Role (optional)
                </label>
                <input
                  id="res-role"
                  type="text"
                  value={roleQuery}
                  onChange={(e) => setRoleQuery(e.target.value)}
                  placeholder="e.g. Senior Product Manager"
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                />
              </div>
              <div>
                <label
                  htmlFor="res-domain"
                  className="block text-sm font-semibold text-black mb-1"
                >
                  Company Domain (optional)
                </label>
                <input
                  id="res-domain"
                  type="text"
                  value={domainQuery}
                  onChange={(e) => setDomainQuery(e.target.value)}
                  placeholder="e.g. figma.com"
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-1">
              <p className="text-xs font-medium text-[#525252]">
                Powered by live Google Search grounding — returns recent product
                news, interview signals, and clickable source URLs.
              </p>
              <button
                type="submit"
                disabled={researchLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-black bg-[#FFCD00] hover:bg-[#E5B800] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {researchLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Search className="w-4 h-4" aria-hidden="true" />
                )}
                {researchLoading ? 'Researching...' : 'Research Company'}
              </button>
            </div>
          </form>

          {/* Saved Dossiers Split View */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <aside className="lg:col-span-4 bg-[#F6F3EF] rounded-lg p-4 space-y-3">
              <h3 className="font-display font-bold text-sm text-black px-1">
                Saved Dossiers ({dossiers.length})
              </h3>
              {dossiers.length === 0 ? (
                <p className="text-xs text-[#525252] px-1 py-4">
                  No dossiers saved yet. Run your first company research above.
                </p>
              ) : (
                <ul className="space-y-2">
                  {dossiers.map((dos) => {
                    const isSelected = activeDossier?.id === dos.id;
                    return (
                      <li key={dos.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedDossierId(dos.id)}
                          className={`w-full text-left p-3.5 rounded-lg transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#FFE166] border-2 border-black'
                              : 'bg-white border border-[#DEDEDE] hover:bg-[#FFF8D9]'
                          }`}
                        >
                          <p className="font-bold text-sm text-black">
                            {dos.company}
                          </p>
                          <p className="text-xs text-[#212121] mt-0.5 truncate">
                            {dos.targetRole} · {dos.updatedAt}
                          </p>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </aside>

            <div className="lg:col-span-8">
              {activeDossier ? (
                <article className="bg-white border border-[#DEDEDE] rounded-lg p-6 sm:p-8 space-y-6">
                  <div className="flex items-start justify-between gap-4 border-b border-[#F6F3EF] pb-4">
                    <div>
                      <p className="text-xs font-semibold text-[#525252]">
                        {activeDossier.domain} · {activeDossier.targetRole} ·
                        Updated {activeDossier.updatedAt}
                      </p>
                      <h3 className="font-display font-extrabold text-2xl text-black mt-1">
                        {activeDossier.company}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setFinderCompany(activeDossier.company);
                          setFinderDomain(activeDossier.domain);
                          setTargetJob(activeDossier.targetRole);
                          onSelectSubTab('email-finder');
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-black hover:bg-[#212121] rounded-lg cursor-pointer"
                      >
                        Find Hiring Email
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteDossier(activeDossier.id)}
                        aria-label={`Delete ${activeDossier.company} dossier`}
                        className="p-2 text-[#525252] hover:text-[#DC2626] rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-display font-bold text-base text-black">
                      Business Overview
                    </h4>
                    <p className="text-sm font-medium text-[#212121] leading-relaxed">
                      {activeDossier.overview}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <h4 className="font-display font-bold text-base text-black">
                        Recent News & Momentum
                      </h4>
                      <ul className="space-y-2 text-sm text-[#212121] list-disc pl-5">
                        {activeDossier.recentNews.map((item, i) => (
                          <li key={i} className="leading-relaxed">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-display font-bold text-base text-black">
                        Culture & Craft Signals
                      </h4>
                      <ul className="space-y-2 text-sm text-[#212121] list-disc pl-5">
                        {activeDossier.cultureSignals.map((item, i) => (
                          <li key={i} className="leading-relaxed">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="bg-[#FBF9F7] rounded-lg p-4 space-y-1.5">
                    <h4 className="font-display font-bold text-sm text-black">
                      Typical Interview Loop
                    </h4>
                    <p className="text-sm text-[#212121] leading-relaxed">
                      {activeDossier.interviewProcess}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-display font-bold text-base text-black">
                      Smart Questions to Ask
                    </h4>
                    <ul className="space-y-2 text-sm text-[#212121] list-disc pl-5">
                      {activeDossier.smartQuestions.map((q, i) => (
                        <li key={i} className="leading-relaxed">
                          {q}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Personal notes */}
                  <div className="space-y-2 pt-4 border-t border-[#F6F3EF]">
                    <label
                      htmlFor="dossier-personal-notes"
                      className="block font-display font-bold text-sm text-black"
                    >
                      Your Personal Notes & Angles
                    </label>
                    <textarea
                      id="dossier-personal-notes"
                      rows={3}
                      value={activeDossier.personalNotes}
                      onChange={(e) =>
                        onUpdateDossierNotes(activeDossier.id, e.target.value)
                      }
                      placeholder="Jot down product critiques, referrals, or points to bring up in the call..."
                      className="w-full px-3 py-2.5 text-sm bg-[#FBF9F7] border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00] focus:bg-white"
                    />
                  </div>

                  {/* Grounded sources */}
                  {activeDossier.sources.length > 0 && (
                    <div className="pt-4 border-t border-[#F6F3EF] space-y-2">
                      <h4 className="text-xs font-bold text-[#525252]">
                        Grounded Sources
                      </h4>
                      <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
                        {activeDossier.sources.map((src) => (
                          <li key={src.uri}>
                            <a
                              href={src.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-black underline underline-offset-4 hover:text-[#423500]"
                            >
                              {src.title}
                              <ExternalLink
                                className="w-3 h-3"
                                aria-hidden="true"
                              />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              ) : (
                <div className="bg-white border border-[#DEDEDE] rounded-lg p-12 text-center">
                  <p className="text-sm font-medium text-[#525252]">
                    Select a saved company dossier or research a new company
                    above.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: FIND EMAIL FROM LINKEDIN */
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Input Form */}
            <div className="lg:col-span-5 bg-white border border-[#DEDEDE] rounded-lg p-6 space-y-4">
              <div className="space-y-1">
                <h2 className="font-display font-bold text-xl text-black">
                  Find Work Email from LinkedIn
                </h2>
                <p className="text-xs font-medium text-[#525252]">
                  Paste a LinkedIn profile URL to parse the name automatically,
                  verify live domain MX records, and rank corporate email
                  formats.
                </p>
              </div>

              {lookupError && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]"
                >
                  {lookupError}
                </div>
              )}

              <div>
                <label
                  htmlFor="li-url"
                  className="block text-sm font-semibold text-black mb-1"
                >
                  LinkedIn Profile URL
                </label>
                <div className="relative">
                  <Linkedin
                    className="w-4 h-4 text-[#525252] absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="li-url"
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => handleLinkedInChange(e.target.value)}
                    placeholder="https://www.linkedin.com/in/marcus-chen-9a23b1/"
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                  />
                </div>
                {parsedPreview?.isValidUrl && parsedPreview.fullName && (
                  <p className="text-xs font-semibold text-[#1B3A1B] bg-[#E7FBD3] px-2.5 py-1 rounded-md mt-1.5 inline-block">
                    Parsed from profile: {parsedPreview.fullName}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="li-name"
                    className="block text-sm font-semibold text-black mb-1"
                  >
                    Full Name *
                  </label>
                  <input
                    id="li-name"
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="e.g. Marcus Chen"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="li-role"
                    className="block text-sm font-semibold text-black mb-1"
                  >
                    Their Title
                  </label>
                  <input
                    id="li-role"
                    type="text"
                    value={contactRole}
                    onChange={(e) => setContactRole(e.target.value)}
                    placeholder="e.g. Hiring Manager, Product"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="li-company"
                    className="block text-sm font-semibold text-black mb-1"
                  >
                    Company *
                  </label>
                  <input
                    id="li-company"
                    type="text"
                    value={finderCompany}
                    onChange={(e) => {
                      setFinderCompany(e.target.value);
                      setFinderDomain(normalizeDomain(e.target.value));
                    }}
                    placeholder="e.g. Stripe"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="li-domain"
                    className="block text-sm font-semibold text-black mb-1"
                  >
                    Company Domain *
                  </label>
                  <input
                    id="li-domain"
                    type="text"
                    value={finderDomain}
                    onChange={(e) => setFinderDomain(e.target.value)}
                    placeholder="e.g. stripe.com"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="li-target-job"
                  className="block text-sm font-semibold text-black mb-1"
                >
                  Role You Are Targeting (for outreach draft)
                </label>
                <input
                  id="li-target-job"
                  type="text"
                  value={targetJob}
                  onChange={(e) => setTargetJob(e.target.value)}
                  placeholder="e.g. Senior Product Manager, Billing"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={lookupLoading}
                  onClick={() => runEmailLookup(false)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-black bg-[#FFCD00] hover:bg-[#E5B800] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {lookupLoading ? (
                    <Loader2
                      className="w-4 h-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Mail className="w-4 h-4" aria-hidden="true" />
                  )}
                  Generate Patterns & Check MX
                </button>
                <button
                  type="button"
                  disabled={lookupLoading}
                  onClick={() => runEmailLookup(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-black hover:bg-[#212121] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Verify & Draft with AI
                </button>
              </div>
            </div>

            {/* Right Results & Outreach Draft */}
            <div className="lg:col-span-7 space-y-4">
              {lookupResult ? (
                <div className="bg-white border border-[#DEDEDE] rounded-lg p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F6F3EF]">
                    <div>
                      <h3 className="font-display font-bold text-xl text-black">
                        {lookupResult.fullName}
                      </h3>
                      <p className="text-xs font-medium text-[#525252] mt-0.5">
                        {lookupResult.company} · {lookupResult.domain}
                      </p>
                    </div>

                    <div
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        lookupResult.mxVerified
                          ? 'bg-[#E7FBD3] text-[#1B3A1B]'
                          : 'bg-[#FFF8D9] text-[#423500]'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      {lookupResult.mxVerified
                        ? `MX Verified · ${lookupResult.mxProvider}`
                        : lookupResult.mxProvider}
                    </div>
                  </div>

                  {lookupResult.aiWarning && (
                    <p className="text-xs font-medium text-[#423500] bg-[#FFF8D9] px-3 py-2 rounded-lg">
                      {lookupResult.aiWarning}
                    </p>
                  )}

                  {lookupResult.aiPatternHint && (
                    <div className="bg-[#E0F5FF] rounded-lg px-4 py-3 text-xs font-medium text-[#0F354C]">
                      <strong>Public format signal:</strong>{' '}
                      {lookupResult.aiPatternHint}
                    </div>
                  )}

                  {/* Ranked Candidates List */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-black">
                      Ranked Email Candidates
                    </h4>
                    <ul className="divide-y divide-[#F6F3EF] border border-[#DEDEDE] rounded-lg overflow-hidden">
                      {lookupResult.candidates.map((cand) => {
                        const isPicked = selectedEmail === cand.email;
                        return (
                          <li
                            key={cand.email}
                            className={`px-4 py-3 flex items-center justify-between gap-3 ${
                              isPicked ? 'bg-[#FFF8D9]' : 'bg-white'
                            }`}
                          >
                            <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                              <input
                                type="radio"
                                name="selected-email"
                                checked={isPicked}
                                onChange={() => setSelectedEmail(cand.email)}
                                className="accent-black"
                              />
                              <span className="min-w-0">
                                <span className="block font-mono text-sm font-semibold text-black truncate">
                                  {cand.email}
                                </span>
                                <span className="block text-xs text-[#525252]">
                                  {cand.patternName} · {cand.confidence}
                                </span>
                              </span>
                            </label>
                            <button
                              type="button"
                              onClick={() => handleCopy(cand.email)}
                              aria-label={`Copy ${cand.email}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-black bg-white border border-[#DEDEDE] hover:border-[#BDBDBD] rounded-lg shrink-0 cursor-pointer"
                            >
                              {copiedValue === cand.email ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  Copy
                                </>
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Outreach Draft */}
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="outreach-draft-box"
                        className="text-sm font-bold text-black"
                      >
                        Warm Outreach Message
                      </label>
                      <button
                        type="button"
                        onClick={() => handleCopy(editableDraft)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-black hover:underline cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        {copiedValue === editableDraft
                          ? 'Copied note'
                          : 'Copy note'}
                      </button>
                    </div>
                    <textarea
                      id="outreach-draft-box"
                      rows={5}
                      value={editableDraft}
                      onChange={(e) => setEditableDraft(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-[#FBF9F7] border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00] focus:bg-white"
                    />
                  </div>

                  {savedToast && (
                    <p
                      role="status"
                      className="text-xs font-semibold text-[#1B3A1B] bg-[#E7FBD3] px-3 py-2 rounded-lg"
                    >
                      {savedToast}
                    </p>
                  )}

                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={handleSaveContact}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-black hover:bg-[#212121] rounded-lg cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" aria-hidden="true" />
                      Save to Outreach Tracker
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-[#F6F3EF] rounded-lg p-10 text-center space-y-3">
                  <Mail
                    className="w-8 h-8 text-black mx-auto"
                    aria-hidden="true"
                  />
                  <h3 className="font-display font-bold text-lg text-black">
                    Ready to uncover a hiring contact
                  </h3>
                  <p className="text-sm text-[#212121] max-w-md mx-auto">
                    Paste any LinkedIn profile URL like{' '}
                    <span className="font-mono text-xs">
                      linkedin.com/in/marcus-chen-9a23b1/
                    </span>{' '}
                    and a company domain to test live MX records and rank
                    corporate email formats.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Saved Outreach Tracker Table */}
          <section className="bg-white border border-[#DEDEDE] rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-[#F6F3EF] flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-black">
                Saved Outreach Contacts ({contacts.length})
              </h3>
            </div>
            {contacts.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#525252]">
                No outreach contacts saved yet. Generate a pattern above and
                click Save to Outreach Tracker.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F6F3EF] border-b border-[#DEDEDE] text-xs font-bold text-black">
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">Company</th>
                      <th className="py-3 px-4">Work Email</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F6F3EF] text-sm">
                    {contacts.map((c) => (
                      <tr key={c.id} className="hover:bg-[#FBF9F7]">
                        <td className="py-3 px-4">
                          <p className="font-bold text-black">{c.fullName}</p>
                          <p className="text-xs text-[#525252]">
                            {c.roleTitle}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-xs font-medium text-[#212121]">
                          {c.company}
                          {c.mxProvider ? ` · ${c.mxProvider}` : ''}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs font-semibold text-black">
                          {c.primaryEmail}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            aria-label={`Outreach status for ${c.fullName}`}
                            value={c.status}
                            onChange={(e) =>
                              onUpdateContactStatus(
                                c.id,
                                e.target.value as OutreachStatus
                              )
                            }
                            className="px-2.5 py-1 text-xs font-semibold bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                          >
                            {OUTREACH_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => handleCopy(c.primaryEmail)}
                            className="text-xs font-semibold text-black hover:underline cursor-pointer"
                          >
                            {copiedValue === c.primaryEmail ? 'Copied' : 'Copy'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteContact(c.id)}
                            aria-label={`Delete contact ${c.fullName}`}
                            className="text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
