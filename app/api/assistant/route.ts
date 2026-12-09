import { NextRequest, NextResponse } from 'next/server';
import { Type } from '@google/genai';
import { GEMINI_MODEL, getGeminiClient } from '@/lib/gemini';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = String(body?.action ?? '');
    const ai = getGeminiClient();

    if (action === 'career-path') {
      const targetRole = String(body?.targetRole ?? '').trim();
      const background = String(body?.background ?? '').trim();
      if (!targetRole) {
        return NextResponse.json(
          { error: 'Enter a target role to generate a career path.' },
          { status: 400 }
        );
      }

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Design a realistic, focused career transition & job search path for someone targeting "${targetRole}". Current background: "${
          background || 'Mid-to-senior individual contributor'
        }". Return JSON with title, trackLabel (one lowercase word with a period like "product."), targetComp, timeline, summary, 5 targetCompanies, and 5 concrete milestones.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              trackLabel: { type: Type.STRING },
              targetComp: { type: Type.STRING },
              timeline: { type: Type.STRING },
              summary: { type: Type.STRING },
              targetCompanies: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              milestones: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    category: {
                      type: Type.STRING,
                      enum: ['Skills', 'Portfolio', 'Network', 'Search'],
                    },
                  },
                  required: ['title', 'category'],
                },
              },
            },
            required: [
              'title',
              'trackLabel',
              'targetComp',
              'timeline',
              'summary',
              'targetCompanies',
              'milestones',
            ],
          },
        },
      });

      return NextResponse.json(JSON.parse((response.text ?? '{}').trim()));
    }

    if (action === 'interview-feedback') {
      const question = String(body?.question ?? '').trim();
      const draftAnswer = String(body?.draftAnswer ?? '').trim();
      const company = String(body?.company ?? '').trim();

      if (!question || !draftAnswer) {
        return NextResponse.json(
          { error: 'Write a draft answer before requesting feedback.' },
          { status: 400 }
        );
      }

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `You are an experienced hiring manager coaching a candidate${
          company ? ` interviewing at ${company}` : ''
        }. Question: "${question}". Candidate draft answer: "${draftAnswer}". Provide concise, encouraging, high-signal Markdown coaching with three short sections: **What works well**, **What to sharpen (STAR & metrics)**, and **Tighter 60-second delivery**.`,
      });

      return NextResponse.json({ feedback: response.text ?? '' });
    }

    if (action === 'generate-questions') {
      const company = String(body?.company ?? '').trim();
      const role = String(body?.role ?? '').trim();
      if (!company) {
        return NextResponse.json(
          { error: 'Select or enter a company to generate tailored questions.' },
          { status: 400 }
        );
      }

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Generate 4 realistic, specific interview questions for a "${
          role || 'Senior'
        }" candidate interviewing at "${company}". Return JSON array of objects with question and category.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                category: {
                  type: Type.STRING,
                  enum: [
                    'Behavioral',
                    'Product & Strategy',
                    'Technical & Execution',
                    'Leadership',
                  ],
                },
              },
              required: ['question', 'category'],
            },
          },
        },
      });

      return NextResponse.json({
        questions: JSON.parse((response.text ?? '[]').trim()),
      });
    }

    if (action === 'negotiation-script') {
      const offer = body?.offer;
      const competingSummary = String(body?.competingSummary ?? '').trim();
      if (!offer?.company) {
        return NextResponse.json(
          { error: 'Select an offer to draft a negotiation playbook.' },
          { status: 400 }
        );
      }

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Draft a collaborative, confident, human compensation negotiation playbook for this job offer:
Company: ${offer.company}
Role: ${offer.role}
Base: $${offer.baseSalary}, Bonus: ${offer.annualBonusPct}%, Equity Grant: $${offer.totalEquityGrant} over ${offer.vestingYears} years, Signing: $${offer.signingBonus}.
Additional leverage / competing offers: ${competingSummary || 'Strong market interest and active late-stage interviews.'}

Return concise Markdown with:
1. **Recommended Counter Targets** (Base, Signing, Equity)
2. **Ready-to-Send Email Script** (warm, collaborative tone)
3. **If They Say "Base Is Capped"** (2 crisp pivot lines)`,
      });

      return NextResponse.json({ script: response.text ?? '' });
    }

    return NextResponse.json(
      { error: `Unsupported action: ${action}` },
      { status: 400 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Assistant request failed.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
