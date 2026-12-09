import type {
  CareerPath,
  EmailCandidate,
  JobApplication,
  JobOffer,
  PipelineStage,
} from './types';

export interface ParsedLinkedInProfile {
  firstName: string;
  lastName: string;
  fullName: string;
  slug: string;
  isValidUrl: boolean;
}

export interface OfferCompBreakdown {
  baseSalary: number;
  annualBonus: number;
  annualEquity: number;
  signingBonusAmortized: number;
  annualBenefitsValue: number;
  yearOneTotal: number;
  annualizedFourYear: number;
  colAdjustedAnnualized: number;
}

export const PIPELINE_STAGES: PipelineStage[] = [
  'Saved',
  'Applied',
  'Interviewing',
  'Offer',
  'Archived',
];

/**
 * Strips accents/diacritics and non-ASCII characters for email local-parts.
 */
export function normalizeEmailToken(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Extracts a clean hostname/domain from a company name or website URL.
 */
export function normalizeDomain(domainOrCompany: string): string {
  const trimmed = domainOrCompany.trim().toLowerCase();
  if (!trimmed) return '';

  // Remove protocol and paths if URL provided
  const withoutProtocol = trimmed
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0]
    .split('?')[0]
    .trim();

  // If it already looks like a domain (has a dot and valid TLD)
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(withoutProtocol)) {
    return withoutProtocol;
  }

  // Otherwise derive a best-guess .com domain from company name
  const cleanedCompany = withoutProtocol
    .replace(/\b(inc|llc|ltd|corp|corporation|co|technologies|labs)\b/g, '')
    .replace(/[^a-z0-9]/g, '');

  return cleanedCompany ? `${cleanedCompany}.com` : '';
}

function toTitleCase(word: string): string {
  if (!word) return '';
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

/**
 * Parses a LinkedIn profile URL (e.g. https://www.linkedin.com/in/claire-dubois-9a23b1/)
 * and extracts a probable first/last name.
 */
export function parseLinkedInUrl(rawUrl: string): ParsedLinkedInProfile {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      firstName: '',
      lastName: '',
      fullName: '',
      slug: '',
      isValidUrl: false,
    };
  }

  const match = trimmed.match(
    /(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com\/in\/([^/?#]+)/i
  );

  if (!match || !match[1]) {
    return {
      firstName: '',
      lastName: '',
      fullName: '',
      slug: '',
      isValidUrl: false,
    };
  }

  let slug = '';
  try {
    slug = decodeURIComponent(match[1]).replace(/\/+$/, '');
  } catch {
    slug = match[1].replace(/\/+$/, '');
  }

  const rawParts = slug.split('-').filter(Boolean);

  // Strip trailing LinkedIn random hash/numeric IDs (e.g. "9a23b1", "4b2a9110", "12345678")
  const filteredParts = [...rawParts];
  while (
    filteredParts.length > 2 &&
    (/^[0-9a-f]{5,}$/i.test(filteredParts[filteredParts.length - 1]) ||
      /^\d+$/.test(filteredParts[filteredParts.length - 1]))
  ) {
    filteredParts.pop();
  }
  if (
    filteredParts.length === 2 &&
    /^\d+$/.test(filteredParts[filteredParts.length - 1])
  ) {
    filteredParts.pop();
  }

  // Filter out common trailing noise words like "pm", "mba", "phd", "product" if >2 parts
  const roleNoise = new Set([
    'pm',
    'mba',
    'phd',
    'cpa',
    'md',
    'product',
    'eng',
    'design',
    'recruiter',
    'talent',
  ]);
  while (
    filteredParts.length > 2 &&
    roleNoise.has(filteredParts[filteredParts.length - 1].toLowerCase())
  ) {
    filteredParts.pop();
  }

  const firstName = filteredParts[0] ? toTitleCase(filteredParts[0]) : '';
  const lastName =
    filteredParts.length > 1
      ? filteredParts
          .slice(1)
          .map((p) => toTitleCase(p))
          .join(' ')
      : '';
  const fullName = [firstName, lastName].filter(Boolean).join(' ');

  return {
    firstName,
    lastName,
    fullName,
    slug,
    isValidUrl: true,
  };
}

/**
 * Generates ranked corporate email candidates from a person's full name and company domain.
 */
export function generateEmailCandidates(
  fullName: string,
  domainInput: string
): EmailCandidate[] {
  const domain = normalizeDomain(domainInput);
  if (!domain) return [];

  const tokens = fullName
    .trim()
    .split(/\s+/)
    .map((part) => normalizeEmailToken(part))
    .filter(Boolean);

  if (tokens.length === 0) return [];

  const first = tokens[0];
  const last = tokens.length > 1 ? tokens[tokens.length - 1] : '';
  const f = first.charAt(0);
  const l = last ? last.charAt(0) : '';

  const candidates: EmailCandidate[] = [];
  const seen = new Set<string>();

  const pushCandidate = (
    localPart: string,
    patternName: string,
    confidence: EmailCandidate['confidence'],
    score: number
  ) => {
    if (!localPart) return;
    const email = `${localPart}@${domain}`;
    if (seen.has(email)) return;
    seen.add(email);
    candidates.push({ email, patternName, confidence, score });
  };

  if (first && last) {
    pushCandidate(`${first}.${last}`, 'first.last', 'Most Common', 92);
    pushCandidate(`${first}`, 'first', 'Startup Pattern', 78);
    pushCandidate(`${f}${last}`, 'flast', 'Common', 74);
    pushCandidate(`${first}${last}`, 'firstlast', 'Common', 65);
    pushCandidate(`${f}.${last}`, 'f.last', 'Enterprise Pattern', 58);
    pushCandidate(`${first}_${last}`, 'first_last', 'Enterprise Pattern', 52);
    pushCandidate(`${first}${l}`, 'firstl', 'Startup Pattern', 45);
  } else if (first) {
    pushCandidate(`${first}`, 'first', 'Startup Pattern', 75);
  }

  return candidates;
}

/**
 * Calculates deterministic Year 1, 4-Year Annualized, and COL-adjusted compensation.
 */
export function calculateOfferCompensation(
  offer: Pick<
    JobOffer,
    | 'baseSalary'
    | 'annualBonusPct'
    | 'totalEquityGrant'
    | 'vestingYears'
    | 'signingBonus'
    | 'annualBenefitsValue'
    | 'colIndex'
  >
): OfferCompBreakdown {
  const baseSalary = Math.max(0, Number(offer.baseSalary) || 0);
  const bonusPct = Math.max(0, Number(offer.annualBonusPct) || 0);
  const totalEquityGrant = Math.max(0, Number(offer.totalEquityGrant) || 0);
  const vestingYears = Math.max(1, Number(offer.vestingYears) || 4);
  const signingBonus = Math.max(0, Number(offer.signingBonus) || 0);
  const annualBenefitsValue = Math.max(0, Number(offer.annualBenefitsValue) || 0);
  const colIndex = Math.max(40, Number(offer.colIndex) || 100);

  const annualBonus = Math.round(baseSalary * (bonusPct / 100));
  const annualEquity = Math.round(totalEquityGrant / vestingYears);
  const signingBonusAmortized = Math.round(signingBonus / vestingYears);

  const yearOneTotal =
    baseSalary + annualBonus + annualEquity + signingBonus + annualBenefitsValue;

  const annualizedFourYear =
    baseSalary +
    annualBonus +
    annualEquity +
    signingBonusAmortized +
    annualBenefitsValue;

  // Normalize purchasing power back to COL index 100
  const colAdjustedAnnualized = Math.round(annualizedFourYear * (100 / colIndex));

  return {
    baseSalary,
    annualBonus,
    annualEquity,
    signingBonusAmortized,
    annualBenefitsValue,
    yearOneTotal,
    annualizedFourYear,
    colAdjustedAnnualized,
  };
}

/**
 * Computes completion percentage for a career path's milestones.
 */
export function calculatePathProgress(path: CareerPath): {
  completed: number;
  total: number;
  percent: number;
} {
  const total = path.milestones.length;
  if (total === 0) return { completed: 0, total: 0, percent: 0 };
  const completed = path.milestones.filter((m) => m.completed).length;
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}

/**
 * Computes pipeline counts and conversion metrics.
 */
export function calculatePipelineMetrics(applications: JobApplication[]) {
  const counts: Record<PipelineStage, number> = {
    Saved: 0,
    Applied: 0,
    Interviewing: 0,
    Offer: 0,
    Archived: 0,
  };

  for (const app of applications) {
    counts[app.stage] = (counts[app.stage] || 0) + 1;
  }

  const activeCount =
    counts.Saved + counts.Applied + counts.Interviewing + counts.Offer;
  const submittedCount = counts.Applied + counts.Interviewing + counts.Offer;
  const interviewRate =
    submittedCount > 0
      ? Math.round(((counts.Interviewing + counts.Offer) / submittedCount) * 100)
      : 0;

  return {
    counts,
    activeCount,
    submittedCount,
    interviewRate,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}
