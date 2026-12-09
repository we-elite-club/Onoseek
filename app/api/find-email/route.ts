import { NextRequest, NextResponse } from 'next/server';
import dns from 'node:dns/promises';
import { Type } from '@google/genai';
import {
  GEMINI_MODEL,
  getGeminiClient,
  extractGroundingSources,
} from '@/lib/gemini';
import {
  generateEmailCandidates,
  normalizeDomain,
  parseLinkedInUrl,
} from '@/lib/job-logic';

function identifyMxProvider(exchanges: string[]): string {
  const joined = exchanges.join(' ').toLowerCase();
  if (joined.includes('google') || joined.includes('aspmx.l.google')) {
    return 'Google Workspace';
  }
  if (joined.includes('outlook') || joined.includes('protection.outlook')) {
    return 'Microsoft 365';
  }
  if (joined.includes('pphosted') || joined.includes('proofpoint')) {
    return 'Proofpoint Enterprise';
  }
  if (joined.includes('mimecast')) {
    return 'Mimecast';
  }
  if (joined.includes('fastmail') || joined.includes('messagingengine')) {
    return 'Fastmail';
  }
  if (joined.includes('protonmail')) {
    return 'Proton Mail';
  }
  return exchanges[0] || 'Custom Mail Server';
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const linkedinUrl = String(body?.linkedinUrl ?? '').trim();
    const fullNameInput = String(body?.fullName ?? '').trim();
    const companyInput = String(body?.company ?? '').trim();
    const domainInput = String(body?.domain ?? '').trim();
    const roleTitle = String(body?.roleTitle ?? '').trim();
    const targetJob = String(body?.targetJob ?? '').trim();
    const includeAi = Boolean(body?.includeAi);

    const parsedLinkedIn = linkedinUrl ? parseLinkedInUrl(linkedinUrl) : null;
    const fullName = fullNameInput || parsedLinkedIn?.fullName || '';
    const domain = normalizeDomain(domainInput || companyInput);

    if (!fullName) {
      return NextResponse.json(
        {
          error:
            'Provide either a valid LinkedIn profile URL (linkedin.com/in/...) or the contact’s full name.',
        },
        { status: 400 }
      );
    }

    if (!domain) {
      return NextResponse.json(
        { error: 'Provide a company name or website domain.' },
        { status: 400 }
      );
    }

    const candidates = generateEmailCandidates(fullName, domain);

    // Real DNS MX check to confirm domain accepts email & identify provider
    let mxVerified = false;
    let mxProvider = 'Unverified (no MX record found)';
    let mxRecords: string[] = [];

    try {
      const records = await dns.resolveMx(domain);
      if (records && records.length > 0) {
        records.sort((a, b) => a.priority - b.priority);
        mxRecords = records.map((r) => r.exchange);
        mxVerified = true;
        mxProvider = identifyMxProvider(mxRecords);
      }
    } catch {
      mxVerified = false;
      mxProvider = 'No MX records detected';
    }

    let aiPatternHint: string | null = null;
    let outreachDraft = `Hi ${fullName.split(' ')[0]},\n\nI came across your profile while researching ${
      companyInput || domain
    }${
      roleTitle ? ` and your work as ${roleTitle}` : ''
    }. I am exploring ${
      targetJob || 'open roles on your team'
    } and would love to share a quick note on my background and learn what your team is prioritizing this quarter.\n\nWould you be open to a brief 10-minute chat next week?`;
    let aiSources: Array<{ title: string; uri: string }> = [];
    let aiWarning: string | null = null;

    if (includeAi) {
      try {
        const ai = getGeminiClient();
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: [
            `Look up publicly known corporate email format conventions for the domain "${domain}" (${companyInput || domain}) using Google Search.`,
            `Also write a warm, concise, human 4-sentence cold outreach email to ${fullName}${
              roleTitle ? ` (${roleTitle})` : ''
            } regarding ${targetJob || 'a role on their team'}.`,
            'Return ONLY valid JSON.',
          ].join(' '),
          config: {
            tools: [{ googleSearch: {} }],
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                recommendedPattern: {
                  type: Type.STRING,
                  description:
                    'Most likely pattern token such as first.last, first, or flast based on public web signals.',
                },
                patternReasoning: {
                  type: Type.STRING,
                  description: 'One concise sentence explaining why this format is typical for the company.',
                },
                outreachSubject: {
                  type: Type.STRING,
                  description: 'Short natural subject line under 8 words.',
                },
                outreachBody: {
                  type: Type.STRING,
                  description: 'Concise 3-4 sentence personalized outreach email without fluff.',
                },
              },
              required: [
                'recommendedPattern',
                'patternReasoning',
                'outreachSubject',
                'outreachBody',
              ],
            },
          },
        });

        const parsed = JSON.parse((response.text ?? '{}').trim());
        aiPatternHint = parsed.patternReasoning || null;
        if (parsed.outreachSubject && parsed.outreachBody) {
          outreachDraft = `Subject: ${parsed.outreachSubject}\n\n${parsed.outreachBody}`;
        }
        aiSources = extractGroundingSources(response);

        // Bump recommended pattern to top if it matches one of our generated candidates
        const rec = String(parsed.recommendedPattern || '').toLowerCase();
        if (rec) {
          const idx = candidates.findIndex(
            (c) => c.patternName.toLowerCase() === rec
          );
          if (idx > 0) {
            const [matched] = candidates.splice(idx, 1);
            matched.confidence = 'Most Common';
            matched.score = 96;
            candidates.unshift(matched);
          }
        }
      } catch (err) {
        aiWarning =
          err instanceof Error
            ? err.message
            : 'AI enrichment unavailable; showing verified DNS & deterministic patterns.';
      }
    }

    return NextResponse.json({
      fullName,
      company: companyInput || domain,
      domain,
      linkedinUrl,
      mxVerified,
      mxProvider,
      mxRecords,
      candidates,
      aiPatternHint,
      outreachDraft,
      aiSources,
      aiWarning,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to process email lookup.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
