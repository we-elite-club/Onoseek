'use client';

import { useState } from 'react';
import Markdown from 'react-markdown';
import {
  Check,
  Copy,
  Edit2,
  Loader2,
  Plus,
  Scale,
  Trash2,
} from 'lucide-react';
import type { JobOffer } from '@/lib/types';
import { calculateOfferCompensation, formatCurrency } from '@/lib/job-logic';

interface OffersSectionProps {
  offers: JobOffer[];
  onSaveOffer: (offer: JobOffer) => void;
  onDeleteOffer: (id: string) => void;
}

const COL_PRESETS = [
  { label: 'Remote / US Baseline (100)', value: 100 },
  { label: 'San Francisco / NYC (135)', value: 135 },
  { label: 'Seattle / Boston (118)', value: 118 },
  { label: 'London / Paris (110)', value: 110 },
  { label: 'Austin / Denver (95)', value: 95 },
];

export default function OffersSection({
  offers,
  onSaveOffer,
  onDeleteOffer,
}: OffersSectionProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [location, setLocation] = useState('Remote');
  const [baseSalary, setBaseSalary] = useState('200000');
  const [annualBonusPct, setAnnualBonusPct] = useState('10');
  const [totalEquityGrant, setTotalEquityGrant] = useState('200000');
  const [vestingYears, setVestingYears] = useState('4');
  const [signingBonus, setSigningBonus] = useState('15000');
  const [annualBenefitsValue, setAnnualBenefitsValue] = useState('10000');
  const [colIndex, setColIndex] = useState('100');
  const [deadline, setDeadline] = useState('2026-12-20');
  const [prosText, setProsText] = useState('');
  const [consText, setConsText] = useState('');
  const [negotiationNotes, setNegotiationNotes] = useState('');
  const [formError, setFormError] = useState('');

  // Negotiation AI playbook state
  const [selectedOfferId, setSelectedOfferId] = useState(offers[0]?.id || '');
  const [playbookScript, setPlaybookScript] = useState('');
  const [playbookLoading, setPlaybookLoading] = useState(false);
  const [playbookError, setPlaybookError] = useState('');
  const [copiedScript, setCopiedScript] = useState(false);

  const openNewForm = () => {
    setEditingId(null);
    setCompany('');
    setRole('');
    setLocation('Remote');
    setBaseSalary('200000');
    setAnnualBonusPct('10');
    setTotalEquityGrant('200000');
    setVestingYears('4');
    setSigningBonus('15000');
    setAnnualBenefitsValue('10000');
    setColIndex('100');
    setDeadline('2026-12-20');
    setProsText('');
    setConsText('');
    setNegotiationNotes('');
    setFormError('');
    setShowForm(true);
  };

  const openEditForm = (offer: JobOffer) => {
    setEditingId(offer.id);
    setCompany(offer.company);
    setRole(offer.role);
    setLocation(offer.location);
    setBaseSalary(String(offer.baseSalary));
    setAnnualBonusPct(String(offer.annualBonusPct));
    setTotalEquityGrant(String(offer.totalEquityGrant));
    setVestingYears(String(offer.vestingYears));
    setSigningBonus(String(offer.signingBonus));
    setAnnualBenefitsValue(String(offer.annualBenefitsValue));
    setColIndex(String(offer.colIndex));
    setDeadline(offer.deadline);
    setProsText(offer.pros.join('\n'));
    setConsText(offer.cons.join('\n'));
    setNegotiationNotes(offer.negotiationNotes);
    setFormError('');
    setShowForm(true);
  };

  const livePreview = calculateOfferCompensation({
    baseSalary: Number(baseSalary) || 0,
    annualBonusPct: Number(annualBonusPct) || 0,
    totalEquityGrant: Number(totalEquityGrant) || 0,
    vestingYears: Number(vestingYears) || 4,
    signingBonus: Number(signingBonus) || 0,
    annualBenefitsValue: Number(annualBenefitsValue) || 0,
    colIndex: Number(colIndex) || 100,
  });

  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) {
      setFormError('Company name and role title are required.');
      return;
    }
    const baseNum = Number(baseSalary);
    if (!Number.isFinite(baseNum) || baseNum <= 0) {
      setFormError('Enter a valid annual base salary greater than 0.');
      return;
    }

    setFormError('');
    const offer: JobOffer = {
      id: editingId || `offer-${Date.now()}`,
      company: company.trim(),
      role: role.trim(),
      location: location.trim() || 'Remote',
      baseSalary: baseNum,
      annualBonusPct: Math.max(0, Number(annualBonusPct) || 0),
      totalEquityGrant: Math.max(0, Number(totalEquityGrant) || 0),
      vestingYears: Math.max(1, Number(vestingYears) || 4),
      signingBonus: Math.max(0, Number(signingBonus) || 0),
      annualBenefitsValue: Math.max(0, Number(annualBenefitsValue) || 0),
      colIndex: Math.max(40, Number(colIndex) || 100),
      deadline: deadline || 'TBD',
      pros: prosText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      cons: consText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      negotiationNotes: negotiationNotes.trim(),
    };

    onSaveOffer(offer);
    setSelectedOfferId(offer.id);
    setShowForm(false);
  };

  const enriched = offers.map((offer) => ({
    offer,
    comp: calculateOfferCompensation(offer),
  }));

  const maxYearOne = Math.max(
    1,
    ...enriched.map((item) => item.comp.yearOneTotal)
  );

  const selectedOffer =
    offers.find((o) => o.id === selectedOfferId) || offers[0] || null;

  const handleDraftNegotiation = async () => {
    if (!selectedOffer) return;
    setPlaybookError('');
    setPlaybookLoading(true);
    try {
      const others = offers
        .filter((o) => o.id !== selectedOffer.id)
        .map(
          (o) =>
            `${o.company} (${formatCurrency(
              calculateOfferCompensation(o).annualizedFourYear
            )} 4Y annualized)`
        )
        .join(', ');

      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'negotiation-script',
          offer: selectedOffer,
          competingSummary: others
            ? `Competing offer(s): ${others}`
            : 'Strong late-stage interviews in progress',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not draft negotiation playbook.');
      }
      setPlaybookScript(data.script || '');
    } catch (err) {
      setPlaybookError(
        err instanceof Error ? err.message : 'Negotiation request failed.'
      );
    } finally {
      setPlaybookLoading(false);
    }
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(playbookScript);
    } catch {
      // ignore
    }
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 1800);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-black">
            Offers &{' '}
            <span className="inline-block bg-[#E0F5FF] px-2 rounded-sm">
              Negotiation
            </span>
          </h1>
          <p className="text-sm font-medium text-[#212121] mt-2">
            Compare true 4-year total compensation, normalize for cost of
            living, and craft confident counter-offer scripts.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewForm}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-black bg-[#FFCD00] hover:bg-[#E5B800] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Add Offer
        </button>
      </div>

      {/* Add / Edit Offer Form */}
      {showForm && (
        <form
          onSubmit={handleSubmitOffer}
          className="bg-white border border-[#DEDEDE] rounded-lg p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F6F3EF] pb-4">
            <h2 className="font-display font-bold text-xl text-black">
              {editingId ? 'Edit Offer Details' : 'Add Job Offer'}
            </h2>
            <div className="bg-[#FFF8D9] px-4 py-2 rounded-lg text-xs font-semibold text-[#423500] font-mono tabular-nums">
              Year 1: {formatCurrency(livePreview.yearOneTotal)} · 4Y Avg:{' '}
              {formatCurrency(livePreview.annualizedFourYear)} · COL-Adj:{' '}
              {formatCurrency(livePreview.colAdjustedAnnualized)}
            </div>
          </div>

          {formError && (
            <p
              role="alert"
              className="text-xs font-medium text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-lg"
            >
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="offer-company"
                className="block text-sm font-semibold text-black mb-1"
              >
                Company *
              </label>
              <input
                id="offer-company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Figma"
                className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              />
            </div>
            <div>
              <label
                htmlFor="offer-role"
                className="block text-sm font-semibold text-black mb-1"
              >
                Role *
              </label>
              <input
                id="offer-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Senior PM, Dev Mode"
                className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              />
            </div>
            <div>
              <label
                htmlFor="offer-location"
                className="block text-sm font-semibold text-black mb-1"
              >
                Location
              </label>
              <input
                id="offer-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. New York, NY (Hybrid)"
                className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label
                htmlFor="offer-base"
                className="block text-xs font-bold text-black mb-1"
              >
                Base Salary ($)
              </label>
              <input
                id="offer-base"
                type="number"
                value={baseSalary}
                onChange={(e) => setBaseSalary(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              />
            </div>
            <div>
              <label
                htmlFor="offer-bonus"
                className="block text-xs font-bold text-black mb-1"
              >
                Annual Bonus (%)
              </label>
              <input
                id="offer-bonus"
                type="number"
                value={annualBonusPct}
                onChange={(e) => setAnnualBonusPct(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              />
            </div>
            <div>
              <label
                htmlFor="offer-equity"
                className="block text-xs font-bold text-black mb-1"
              >
                Total Equity Grant ($)
              </label>
              <input
                id="offer-equity"
                type="number"
                value={totalEquityGrant}
                onChange={(e) => setTotalEquityGrant(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              />
            </div>
            <div>
              <label
                htmlFor="offer-vesting"
                className="block text-xs font-bold text-black mb-1"
              >
                Vesting Years
              </label>
              <input
                id="offer-vesting"
                type="number"
                min={1}
                max={10}
                value={vestingYears}
                onChange={(e) => setVestingYears(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label
                htmlFor="offer-signing"
                className="block text-xs font-bold text-black mb-1"
              >
                Signing Bonus ($)
              </label>
              <input
                id="offer-signing"
                type="number"
                value={signingBonus}
                onChange={(e) => setSigningBonus(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              />
            </div>
            <div>
              <label
                htmlFor="offer-benefits"
                className="block text-xs font-bold text-black mb-1"
              >
                Annual Benefits / 401k ($)
              </label>
              <input
                id="offer-benefits"
                type="number"
                value={annualBenefitsValue}
                onChange={(e) => setAnnualBenefitsValue(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              />
            </div>
            <div>
              <label
                htmlFor="offer-col"
                className="block text-xs font-bold text-black mb-1"
              >
                Cost-of-Living Index
              </label>
              <select
                id="offer-col"
                value={colIndex}
                onChange={(e) => setColIndex(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              >
                {COL_PRESETS.map((p) => (
                  <option key={p.value} value={String(p.value)}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="offer-deadline"
                className="block text-xs font-bold text-black mb-1"
              >
                Decision Deadline
              </label>
              <input
                id="offer-deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="offer-pros"
                className="block text-xs font-bold text-black mb-1"
              >
                Pros (one per line)
              </label>
              <textarea
                id="offer-pros"
                rows={2}
                value={prosText}
                onChange={(e) => setProsText(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              />
            </div>
            <div>
              <label
                htmlFor="offer-cons"
                className="block text-xs font-bold text-black mb-1"
              >
                Trade-offs (one per line)
              </label>
              <textarea
                id="offer-cons"
                rows={2}
                value={consText}
                onChange={(e) => setConsText(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 text-sm font-semibold text-black bg-white border border-[#DEDEDE] rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-black hover:bg-[#212121] rounded-lg cursor-pointer"
            >
              {editingId ? 'Save Offer Changes' : 'Save Offer'}
            </button>
          </div>
        </form>
      )}

      {offers.length === 0 ? (
        <div className="bg-white border border-[#DEDEDE] rounded-lg p-12 text-center space-y-3">
          <Scale className="w-8 h-8 text-black mx-auto" aria-hidden="true" />
          <h2 className="font-display font-bold text-xl text-black">
            No offers logged yet
          </h2>
          <p className="text-sm text-[#525252] max-w-md mx-auto">
            Add an offer or expected compensation package to model Year 1 cash,
            4-year equity value, and cost-of-living purchasing power.
          </p>
          <button
            type="button"
            onClick={openNewForm}
            className="px-4 py-2 text-sm font-bold text-black bg-[#FFCD00] hover:bg-[#E5B800] rounded-lg cursor-pointer"
          >
            Add First Offer
          </button>
        </div>
      ) : (
        <>
          {/* Visual Bar Comparison */}
          <section className="bg-[#F6F3EF] rounded-lg p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-black">
              Total Compensation Snapshot
            </h2>
            <div className="space-y-4">
              {enriched.map(({ offer, comp }) => {
                const yearOnePct = Math.round(
                  (comp.yearOneTotal / maxYearOne) * 100
                );
                const colPct = Math.round(
                  (comp.colAdjustedAnnualized / maxYearOne) * 100
                );
                return (
                  <div
                    key={offer.id}
                    className="bg-white border border-[#DEDEDE] rounded-lg p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="font-display font-bold text-base text-black">
                          {offer.company}
                        </span>
                        <span className="text-xs font-medium text-[#525252] ml-2">
                          {offer.role} · COL {offer.colIndex}
                        </span>
                      </div>
                      <div className="font-mono tabular-nums text-xs font-semibold text-black">
                        Year 1: {formatCurrency(comp.yearOneTotal)} · 4Y Avg:{' '}
                        {formatCurrency(comp.annualizedFourYear)} · COL-Adjusted:{' '}
                        <span className="bg-[#CFEBB0] px-1.5 py-0.5 rounded-xs">
                          {formatCurrency(comp.colAdjustedAnnualized)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center gap-3">
                        <span className="w-24 text-xs font-medium text-[#525252] shrink-0">
                          Year 1 Total
                        </span>
                        <div className="flex-1 h-3 bg-[#F6F3EF] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#FFCD00]"
                            style={{ width: `${yearOnePct}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="w-24 text-xs font-medium text-[#525252] shrink-0">
                          COL-Adjusted
                        </span>
                        <div className="flex-1 h-3 bg-[#F6F3EF] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-black"
                            style={{ width: `${Math.min(100, colPct)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Side-by-Side Offer Cards */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {enriched.map(({ offer, comp }) => (
              <article
                key={offer.id}
                className="bg-white border border-[#DEDEDE] rounded-lg p-6 space-y-5"
              >
                <div className="flex items-start justify-between gap-3 border-b border-[#F6F3EF] pb-4">
                  <div>
                    <p className="text-xs font-semibold text-[#525252]">
                      {offer.location} · Deadline {offer.deadline}
                    </p>
                    <h3 className="font-display font-extrabold text-2xl text-black mt-1">
                      {offer.company}
                    </h3>
                    <p className="text-sm font-medium text-[#212121]">
                      {offer.role}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditForm(offer)}
                      aria-label={`Edit ${offer.company} offer`}
                      className="p-2 text-[#525252] hover:text-black hover:bg-[#F6F3EF] rounded-lg cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteOffer(offer.id)}
                      aria-label={`Delete ${offer.company} offer`}
                      className="p-2 text-[#525252] hover:text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Tabular Comp Breakdown */}
                <dl className="divide-y divide-[#F6F3EF] text-sm">
                  <div className="py-2 flex justify-between">
                    <dt className="text-[#525252]">Base Salary</dt>
                    <dd className="font-mono tabular-nums font-semibold text-black">
                      {formatCurrency(comp.baseSalary)}
                    </dd>
                  </div>
                  <div className="py-2 flex justify-between">
                    <dt className="text-[#525252]">
                      Target Bonus ({offer.annualBonusPct}%)
                    </dt>
                    <dd className="font-mono tabular-nums font-semibold text-black">
                      {formatCurrency(comp.annualBonus)}
                    </dd>
                  </div>
                  <div className="py-2 flex justify-between">
                    <dt className="text-[#525252]">
                      Annual Equity ({formatCurrency(offer.totalEquityGrant)} /{' '}
                      {offer.vestingYears}y)
                    </dt>
                    <dd className="font-mono tabular-nums font-semibold text-black">
                      {formatCurrency(comp.annualEquity)}
                    </dd>
                  </div>
                  <div className="py-2 flex justify-between">
                    <dt className="text-[#525252]">Signing Bonus (Yr 1)</dt>
                    <dd className="font-mono tabular-nums font-semibold text-black">
                      {formatCurrency(offer.signingBonus)}
                    </dd>
                  </div>
                  <div className="py-2 flex justify-between">
                    <dt className="text-[#525252]">Annual Benefits Value</dt>
                    <dd className="font-mono tabular-nums font-semibold text-black">
                      {formatCurrency(comp.annualBenefitsValue)}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between bg-[#FFF8D9] px-3 rounded-md mt-2">
                    <dt className="font-bold text-[#423500]">
                      4-Year Annualized Total Comp
                    </dt>
                    <dd className="font-mono tabular-nums font-extrabold text-black">
                      {formatCurrency(comp.annualizedFourYear)}
                    </dd>
                  </div>
                  <div className="py-2 flex justify-between px-3">
                    <dt className="font-semibold text-[#212121]">
                      COL-Adjusted Purchasing Power (Index {offer.colIndex})
                    </dt>
                    <dd className="font-mono tabular-nums font-bold text-black">
                      {formatCurrency(comp.colAdjustedAnnualized)}
                    </dd>
                  </div>
                </dl>

                {/* Pros & Tradeoffs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#F6F3EF]">
                  <div>
                    <h4 className="text-xs font-bold text-black mb-1.5">
                      Highlights
                    </h4>
                    <ul className="space-y-1 text-xs text-[#212121] list-disc pl-4">
                      {offer.pros.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-black mb-1.5">
                      Trade-offs
                    </h4>
                    <ul className="space-y-1 text-xs text-[#212121] list-disc pl-4">
                      {offer.cons.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </section>

          {/* AI Negotiation Playbook */}
          <section className="bg-white border border-[#DEDEDE] rounded-lg p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-bold text-xl text-black">
                  Negotiation Playbook & Counter-Offer Script
                </h2>
                <p className="text-xs font-medium text-[#525252] mt-0.5">
                  Uses your competing offers as leverage to draft a warm,
                  collaborative counter-offer email.
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <label htmlFor="neg-select-offer" className="sr-only">
                  Choose offer to negotiate
                </label>
                <select
                  id="neg-select-offer"
                  value={selectedOffer?.id || ''}
                  onChange={(e) => setSelectedOfferId(e.target.value)}
                  className="px-3 py-2 text-sm font-semibold bg-white border border-[#DEDEDE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCD00]"
                >
                  {offers.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.company} — {o.role}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={playbookLoading}
                  onClick={handleDraftNegotiation}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-black hover:bg-[#212121] disabled:opacity-60 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {playbookLoading && (
                    <Loader2
                      className="w-4 h-4 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  {playbookLoading ? 'Drafting...' : 'Draft Script'}
                </button>
              </div>
            </div>

            {playbookError && (
              <p
                role="alert"
                className="text-xs font-medium text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-lg"
              >
                {playbookError}
              </p>
            )}

            {playbookScript && (
              <div className="bg-[#FBF9F7] border border-[#DEDEDE] rounded-lg p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-sm text-black">
                    Tailored Script for {selectedOffer?.company}
                  </h3>
                  <button
                    type="button"
                    onClick={handleCopyScript}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-black hover:underline cursor-pointer"
                  >
                    {copiedScript ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Playbook
                      </>
                    )}
                  </button>
                </div>
                <div className="prose prose-sm max-w-none text-[#212121]">
                  <Markdown>{playbookScript}</Markdown>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
