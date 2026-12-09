import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseLinkedInUrl,
  normalizeDomain,
  generateEmailCandidates,
  calculateOfferCompensation,
  calculatePathProgress,
  calculatePipelineMetrics,
} from './job-logic';
import { SEED_WORKSPACE } from './seed-data';

test('parseLinkedInUrl extracts clean first/last names and strips random trailing IDs', () => {
  const res1 = parseLinkedInUrl(
    'https://www.linkedin.com/in/marcus-chen-9a23b1/'
  );
  assert.equal(res1.isValidUrl, true);
  assert.equal(res1.firstName, 'Marcus');
  assert.equal(res1.lastName, 'Chen');
  assert.equal(res1.fullName, 'Marcus Chen');

  const res2 = parseLinkedInUrl(
    'https://fr.linkedin.com/in/claire-dubois-product?trk=public_profile'
  );
  assert.equal(res2.isValidUrl, true);
  assert.equal(res2.firstName, 'Claire');
  assert.equal(res2.lastName, 'Dubois');

  const invalid = parseLinkedInUrl('https://example.com/profile/foo');
  assert.equal(invalid.isValidUrl, false);
  assert.equal(invalid.fullName, '');
});

test('normalizeDomain handles URLs, bare domains, and company names', () => {
  assert.equal(normalizeDomain('https://www.Stripe.com/jobs'), 'stripe.com');
  assert.equal(normalizeDomain('linear.app'), 'linear.app');
  assert.equal(normalizeDomain('Mistral AI Inc'), 'mistralai.com');
  assert.equal(normalizeDomain('   '), '');
});

test('generateEmailCandidates normalizes accents and returns ranked deduplicated patterns', () => {
  const candidates = generateEmailCandidates('Élodie Lefèvre', 'stripe.com');
  assert.ok(candidates.length >= 5);
  assert.equal(candidates[0].email, 'elodie.lefevre@stripe.com');
  assert.equal(candidates[0].confidence, 'Most Common');
  assert.ok(candidates.some((c) => c.email === 'elefevre@stripe.com'));
  assert.ok(candidates.some((c) => c.email === 'elodie@stripe.com'));
  // Ensure no duplicates
  const emails = candidates.map((c) => c.email);
  assert.equal(new Set(emails).size, emails.length);
});

test('calculateOfferCompensation accurately computes Year 1, 4-Year Annualized, and COL-adjusted totals', () => {
  const breakdown = calculateOfferCompensation({
    baseSalary: 200000,
    annualBonusPct: 10,
    totalEquityGrant: 240000,
    vestingYears: 4,
    signingBonus: 20000,
    annualBenefitsValue: 10000,
    colIndex: 125,
  });

  // Base 200k + Bonus 20k + Equity 60k/yr + Signing 20k + Benefits 10k = 310k Year 1
  assert.equal(breakdown.annualBonus, 20000);
  assert.equal(breakdown.annualEquity, 60000);
  assert.equal(breakdown.yearOneTotal, 310000);

  // 4-year annualized: 200k + 20k + 60k + 5k (signing/4) + 10k = 295k
  assert.equal(breakdown.annualizedFourYear, 295000);

  // COL adjusted (100 / 125 = 0.8): 295000 * 0.8 = 236000
  assert.equal(breakdown.colAdjustedAnnualized, 236000);
});

test('calculatePathProgress and calculatePipelineMetrics compute accurate counts and rates', () => {
  const progress = calculatePathProgress(SEED_WORKSPACE.paths[0]);
  assert.equal(progress.completed, 2);
  assert.equal(progress.total, 5);
  assert.equal(progress.percent, 40);

  const metrics = calculatePipelineMetrics(SEED_WORKSPACE.applications);
  assert.equal(metrics.counts.Offer, 2);
  assert.equal(metrics.counts.Interviewing, 2);
  assert.equal(metrics.counts.Applied, 1);
  assert.equal(metrics.counts.Saved, 1);
  assert.equal(metrics.activeCount, 6);
  // Submitted = Applied(1) + Interviewing(2) + Offer(2) = 5; Interviewing+Offer = 4 -> 80%
  assert.equal(metrics.interviewRate, 80);
});
