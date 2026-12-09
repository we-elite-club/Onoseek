import { NextRequest, NextResponse } from 'next/server';
import { Type } from '@google/genai';
import {
  GEMINI_MODEL,
  getGeminiClient,
  extractGroundingSources,
} from '@/lib/gemini';
import { normalizeDomain } from '@/lib/job-logic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const company = String(body?.company ?? '').trim();
    const targetRole = String(body?.targetRole ?? '').trim();
    const domainInput = String(body?.domain ?? '').trim();

    if (!company) {
      return NextResponse.json(
        { error: 'Please enter a company name to research.' },
        { status: 400 }
      );
    }

    const ai = getGeminiClient();
    const domain = normalizeDomain(domainInput || company);

    const prompt = [
      `Create a concise, practical job-candidate company research dossier for "${company}"${
        domain ? ` (${domain})` : ''
      }${targetRole ? ` specifically tailored for someone interviewing for "${targetRole}"` : ''}.`,
      'Use Google Search to gather up-to-date product news, business positioning, engineering/product culture signals, and interview loop insights.',
      'Return ONLY valid JSON matching the requested schema.',
    ].join(' ');

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overview: {
              type: Type.STRING,
              description: '2-3 sentence summary of business model, market position, and products.',
            },
            recentNews: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 concrete recent product launches, funding updates, or strategic moves.',
            },
            cultureSignals: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 honest signals about working style, engineering/product craft, and values.',
            },
            interviewProcess: {
              type: Type.STRING,
              description: 'Typical interview stages and what interviewers test most.',
            },
            smartQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 sharp, thoughtful questions a candidate can ask the hiring manager.',
            },
          },
          required: [
            'overview',
            'recentNews',
            'cultureSignals',
            'interviewProcess',
            'smartQuestions',
          ],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      return NextResponse.json(
        { error: 'No research output returned from Gemini.' },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText);
    const sources = extractGroundingSources(response);

    return NextResponse.json({
      company,
      domain,
      targetRole: targetRole || 'General Role',
      updatedAt: new Date().toISOString().slice(0, 10),
      overview: String(parsed.overview || ''),
      recentNews: Array.isArray(parsed.recentNews) ? parsed.recentNews : [],
      cultureSignals: Array.isArray(parsed.cultureSignals)
        ? parsed.cultureSignals
        : [],
      interviewProcess: String(parsed.interviewProcess || ''),
      smartQuestions: Array.isArray(parsed.smartQuestions)
        ? parsed.smartQuestions
        : [],
      sources,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to complete company research.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
