import type { WorkspaceState } from './types';

export const SEED_WORKSPACE: WorkspaceState = {
  activePathId: 'path-pm-saas',
  paths: [
    {
      id: 'path-pm-saas',
      title: 'Senior Product Manager — B2B SaaS',
      trackLabel: 'product.',
      targetComp: '$195k – $245k TC',
      timeline: '8–12 weeks',
      summary:
        'Target product-led growth companies (Series B to public) building developer tools, workflow automation, or fintech infrastructure.',
      targetCompanies: ['Linear', 'Stripe', 'Figma', 'Notion', 'Vercel'],
      accentColor: 'yellow',
      milestones: [
        {
          id: 'm1',
          title: 'Refresh 3 metrics-driven product case studies (activation & retention)',
          category: 'Portfolio',
          completed: true,
        },
        {
          id: 'm2',
          title: 'Map hiring managers across top 10 B2B SaaS target companies',
          category: 'Network',
          completed: true,
        },
        {
          id: 'm3',
          title: 'Practice 6 product-sense and prioritization prompts out loud',
          category: 'Skills',
          completed: false,
        },
        {
          id: 'm4',
          title: 'Send 5 warm outreach notes with a concise product teardown',
          category: 'Search',
          completed: false,
        },
        {
          id: 'm5',
          title: 'Benchmark staff vs senior PM compensation bands for negotiation',
          category: 'Search',
          completed: false,
        },
      ],
    },
    {
      id: 'path-growth-ai',
      title: 'Growth & Lifecycle Lead — AI Products',
      trackLabel: 'growth.',
      targetComp: '$175k – $220k TC',
      timeline: '6–10 weeks',
      summary:
        'Focus on fast-growing AI workflow and productivity teams looking to scale self-serve acquisition, onboarding loops, and enterprise expansion.',
      targetCompanies: ['Mistral AI', 'Perplexity', 'Loom', 'Retool', 'Webflow'],
      accentColor: 'green',
      milestones: [
        {
          id: 'g1',
          title: 'Document top 3 funnel experiments with clear lift and payback math',
          category: 'Portfolio',
          completed: true,
        },
        {
          id: 'g2',
          title: 'Audit onboarding flows of 4 target AI SaaS products',
          category: 'Skills',
          completed: false,
        },
        {
          id: 'g3',
          title: 'Reach out to VPs of Growth via LinkedIn email finder',
          category: 'Network',
          completed: false,
        },
        {
          id: 'g4',
          title: 'Prepare SQL / experimentation design interview refresher',
          category: 'Skills',
          completed: false,
        },
      ],
    },
    {
      id: 'path-design-systems',
      title: 'Product Lead — Design & Platform',
      trackLabel: 'platform.',
      targetComp: '$205k – $260k TC',
      timeline: '10–14 weeks',
      summary:
        'Bridge design systems, developer experience, and internal platform strategy at craft-focused software organizations.',
      targetCompanies: ['Figma', 'Linear', 'Shopify', 'Atlassian', 'Vercel'],
      accentColor: 'violet',
      milestones: [
        {
          id: 'd1',
          title: 'Write executive summary on design-system adoption ROI',
          category: 'Portfolio',
          completed: true,
        },
        {
          id: 'd2',
          title: 'Conduct 3 informational chats with platform engineering leads',
          category: 'Network',
          completed: false,
        },
        {
          id: 'd3',
          title: 'Prepare cross-functional conflict & roadmap alignment stories',
          category: 'Skills',
          completed: false,
        },
      ],
    },
  ],
  applications: [
    {
      id: 'app-stripe',
      company: 'Stripe',
      domain: 'stripe.com',
      role: 'Senior Product Manager, Billing',
      location: 'San Francisco, CA',
      workMode: 'Hybrid',
      stage: 'Offer',
      priority: 'High',
      salaryRange: '$210k – $245k',
      appliedDate: '2026-11-12',
      nextAction: 'Review equity refresh & send counter-offer',
      nextActionDate: '2026-12-10',
      contactName: 'Claire Dubois',
      contactEmail: 'claire.dubois@stripe.com',
      jobUrl: 'https://stripe.com/jobs',
      notes: 'Final panel loved the usage-based billing monetization teardown. Comp band has room on signing bonus.',
    },
    {
      id: 'app-linear',
      company: 'Linear',
      domain: 'linear.app',
      role: 'Product Lead, Core Workflows',
      location: 'Remote (US / EU)',
      workMode: 'Remote',
      stage: 'Offer',
      priority: 'High',
      salaryRange: '$195k – $225k',
      appliedDate: '2026-11-15',
      nextAction: 'Chat with co-founder on equity valuation & roadmap',
      nextActionDate: '2026-12-11',
      contactName: 'Jori Lallo',
      contactEmail: 'jori@linear.app',
      jobUrl: 'https://linear.app/careers',
      notes: 'Small autonomous team, high craft bar, strong equity upside. Async-first culture fits well.',
    },
    {
      id: 'app-figma',
      company: 'Figma',
      domain: 'figma.com',
      role: 'Senior PM, Dev Mode',
      location: 'New York, NY',
      workMode: 'Hybrid',
      stage: 'Interviewing',
      priority: 'High',
      salaryRange: '$205k – $240k',
      appliedDate: '2026-11-22',
      nextAction: 'Product execution round (45 min)',
      nextActionDate: '2026-12-09',
      contactName: 'David Park',
      contactEmail: 'david.park@figma.com',
      jobUrl: 'https://figma.com/careers',
      notes: 'Focus on handoff telemetry, plugin ecosystem, and enterprise seat expansion.',
    },
    {
      id: 'app-notion',
      company: 'Notion',
      domain: 'makenotion.com',
      role: 'Product Manager, AI Workspace',
      location: 'San Francisco, CA',
      workMode: 'Hybrid',
      stage: 'Interviewing',
      priority: 'Medium',
      salaryRange: '$190k – $225k',
      appliedDate: '2026-11-26',
      nextAction: 'Hiring manager case review',
      nextActionDate: '2026-12-12',
      contactName: 'Maya Patel',
      contactEmail: 'maya.patel@makenotion.com',
      notes: 'Prepare concrete metrics from previous AI search launch.',
    },
    {
      id: 'app-vercel',
      company: 'Vercel',
      domain: 'vercel.com',
      role: 'Senior PM, Developer Experience',
      location: 'Remote',
      workMode: 'Remote',
      stage: 'Applied',
      priority: 'Medium',
      salaryRange: '$195k – $230k',
      appliedDate: '2026-12-02',
      nextAction: 'Follow up with hiring manager on LinkedIn email',
      nextActionDate: '2026-12-09',
      notes: 'Submitted with tailored DX onboarding audit.',
    },
    {
      id: 'app-mistral',
      company: 'Mistral AI',
      domain: 'mistral.ai',
      role: 'Product Manager, Enterprise API',
      location: 'Paris / Hybrid',
      workMode: 'Hybrid',
      stage: 'Saved',
      priority: 'Medium',
      salaryRange: '$170k – $210k',
      appliedDate: '2026-12-05',
      nextAction: 'Finish company dossier & find platform lead email',
      nextActionDate: '2026-12-13',
      notes: 'High-momentum European AI lab scaling enterprise deployments.',
    },
  ],
  dossiers: [
    {
      id: 'dos-stripe',
      company: 'Stripe',
      domain: 'stripe.com',
      targetRole: 'Senior Product Manager, Billing',
      updatedAt: '2026-12-04',
      overview:
        'Financial infrastructure platform powering online payments, subscriptions, tax, and revenue automation for startups through Fortune 500 enterprises.',
      recentNews: [
        'Expanding modular billing so enterprises can adopt Stripe Billing without migrating their underlying payment processor.',
        'Continued emphasis on usage-based and hybrid pricing infrastructure for AI SaaS companies.',
      ],
      cultureSignals: [
        'Writing-heavy culture: crisp 2-page memos beat slide decks.',
        'Obsession with API ergonomics, latency, and long-term architectural cleanliness.',
        'High ownership across engineering, risk, and commercial teams.',
      ],
      interviewProcess:
        'Recruiter screen -> Hiring Manager deep dive -> 4-round virtual onsite (Product Sense, Analytical/Metrics, Cross-Functional Collaboration, Written Memo Exercise).',
      smartQuestions: [
        'How is the Billing team balancing self-serve simplicity for AI startups with complex enterprise ERP integrations?',
        'What separated the most impactful PM memo written on your team in the last two quarters?',
      ],
      personalNotes:
        'Emphasize written clarity and my work on metered billing migrations.',
      sources: [
        { title: 'Stripe Billing Documentation', uri: 'https://stripe.com/billing' },
        { title: 'Stripe Newsroom', uri: 'https://stripe.com/newsroom' },
      ],
    },
    {
      id: 'dos-linear',
      company: 'Linear',
      domain: 'linear.app',
      targetRole: 'Product Lead, Core Workflows',
      updatedAt: '2026-12-03',
      overview:
        'Purpose-built issue tracking, roadmaps, and product operations workspace known for keyboard-first speed and opinionated design craft.',
      recentNews: [
        'Growing enterprise adoption across larger engineering organizations with Initiatives, Customer Requests, and Insights.',
        'Focused on keeping core interaction latency under 50ms even at enterprise scale.',
      ],
      cultureSignals: [
        'Low-meeting, high-trust remote team across US and Europe.',
        'Strong bias toward shipping polished details rather than bloated preference toggles.',
      ],
      interviewProcess:
        'Intro call -> Portfolio & craft walkthrough -> Practical work trial / product critique -> Founder conversation.',
      smartQuestions: [
        'Where do you feel the sharpest tension right now between enterprise workflow requests and keeping Linear opinionated?',
        'How do product leads and designers co-own scoping on a new cycle?',
      ],
      personalNotes:
        'Highlight my work trimming 14 legacy settings into 2 smart defaults.',
      sources: [
        { title: 'Linear Method', uri: 'https://linear.app/method' },
      ],
    },
  ],
  contacts: [
    {
      id: 'cnt-claire',
      fullName: 'Claire Dubois',
      roleTitle: 'Group Product Manager, Billing',
      company: 'Stripe',
      domain: 'stripe.com',
      linkedinUrl: 'https://www.linkedin.com/in/claire-dubois-product/',
      primaryEmail: 'claire.dubois@stripe.com',
      mxProvider: 'Google Workspace',
      mxVerified: true,
      status: 'Replied',
      outreachDraft:
        'Hi Claire — I enjoyed your talk on usage-based billing at Sessions. I have spent the last four years leading metered monetization tools and put together a 1-page note on Stripe Billing onboarding for AI teams. Would love to share it if helpful as you hire for the Senior PM role.',
      savedAt: '2026-11-10',
    },
    {
      id: 'cnt-david',
      fullName: 'David Park',
      roleTitle: 'Director of Product, Dev Mode',
      company: 'Figma',
      domain: 'figma.com',
      linkedinUrl: 'https://www.linkedin.com/in/david-park-8a91c2/',
      primaryEmail: 'david.park@figma.com',
      mxProvider: 'Google Workspace',
      mxVerified: true,
      status: 'Referral Secured',
      outreachDraft:
        'Hi David — noticed your team is scaling Dev Mode integrations. In my current role I led design-to-code token sync that lifted developer handoff adoption by 38%. Just applied for the Senior PM role and would welcome a quick 10-minute chat.',
      savedAt: '2026-11-21',
    },
  ],
  stories: [
    {
      id: 'story-1',
      title: 'Rebuilding Self-Serve Onboarding to Lift Activation +28%',
      competency: 'Product & Strategy',
      linkedCompany: 'Stripe',
      situation:
        'Trial-to-paid conversion had stalled at 6.4% because new teams faced an empty workspace requiring 7 configuration steps before seeing value.',
      task:
        'Lead a 6-week cross-functional sprint with design and growth engineering to compress time-to-first-value under 5 minutes.',
      action:
        'Ran 18 session replays, removed 4 premature billing/team prompts, introduced interactive pre-populated templates, and instrumented step-level drop-off alerts.',
      result:
        'Day-7 activation rose from 31% to 59% (+28 pts) and self-serve ARR grew by $1.8M over the following two quarters.',
    },
    {
      id: 'story-2',
      title: 'Resolving Platform vs. Feature Roadmap Deadlock',
      competency: 'Leadership',
      linkedCompany: 'Linear',
      situation:
        'Engineering wanted a 2-quarter database migration freeze while Sales committed to three enterprise reporting features for Q4 renewals.',
      task:
        'Align VP of Engineering and VP of Sales on a phased plan that protected system reliability without risking $900k in renewals.',
      action:
        'Quantified outage cost alongside renewal risk in a shared 2-page memo, proposed decoupling read-replica reporting first, and scoped one flagship export feature that reused the new schema.',
      result:
        'Zero unplanned downtime during peak traffic, 100% renewal retention, and the phased template became our quarterly planning standard.',
    },
    {
      id: 'story-3',
      title: 'Sunsetting a Legacy Enterprise Module Without Churn',
      competency: 'Behavioral',
      linkedCompany: 'Figma',
      situation:
        'A 5-year-old reporting module generated 42% of support tickets despite representing less than 3% of active enterprise usage.',
      task:
        'Decommission the module cleanly while migrating the remaining 19 high-value accounts to our modern analytics workflow.',
      action:
        'Built an automated migration script for saved views, hosted 1-on-1 office hours with customer champions, and gave a 120-day sunset runway with live parity tracking.',
      result:
        'Migrated 19 of 19 accounts with zero churn, cutting support load by 38% and freeing two engineers for core product work.',
    },
  ],
  questions: [
    {
      id: 'q-1',
      question:
        'Tell me about a time you had to make a high-stakes product call with incomplete data.',
      category: 'Product & Strategy',
      company: 'Stripe',
      draftAnswer:
        'When we launched metered API tiers, we only had 3 weeks of beta usage telemetry. I segmented power users vs casual teams, capped downside risk with soft spend alerts, and shipped a 30-day reversible pricing experiment that increased expansion revenue by 22%.',
      practiced: true,
    },
    {
      id: 'q-2',
      question:
        'How do you decide what NOT to build when enterprise customers are asking for heavy customization?',
      category: 'Product & Strategy',
      company: 'Linear',
      draftAnswer: '',
      practiced: false,
    },
    {
      id: 'q-3',
      question:
        'Describe a disagreement with a senior engineering partner and how you reached a durable decision.',
      category: 'Leadership',
      company: 'Figma',
      draftAnswer: '',
      practiced: false,
    },
    {
      id: 'q-4',
      question:
        'Walk me through a launch that underperformed your initial KPI and what you changed afterward.',
      category: 'Behavioral',
      company: 'Notion',
      draftAnswer: '',
      practiced: false,
    },
  ],
  prepChecklist: [
    {
      id: 'chk-1',
      label: 'Review saved company dossier & recent product announcements',
      done: true,
    },
    {
      id: 'chk-2',
      label: 'Select 3 STAR stories aligned to role competencies',
      done: true,
    },
    {
      id: 'chk-3',
      label: 'Prepare 3 thoughtful questions for the hiring manager',
      done: false,
    },
    {
      id: 'chk-4',
      label: 'Verify audio, camera lighting, and portfolio links 15 min before call',
      done: false,
    },
  ],
  offers: [
    {
      id: 'offer-stripe',
      company: 'Stripe',
      role: 'Senior Product Manager, Billing',
      location: 'San Francisco, CA (Hybrid)',
      baseSalary: 215000,
      annualBonusPct: 15,
      totalEquityGrant: 240000,
      vestingYears: 4,
      signingBonus: 25000,
      annualBenefitsValue: 12000,
      colIndex: 135,
      deadline: '2026-12-16',
      pros: [
        'Best-in-class product rigor and brand signal',
        'Strong cash base plus annual equity refresh program',
        'Deep fintech domain moat',
      ],
      cons: [
        'San Francisco hybrid commute & high cost of living',
        'Larger organization with more cross-team coordination',
      ],
      negotiationNotes:
        'Anchor on competing Product Lead scope; ask for $40k signing bonus and +15% initial equity grant.',
    },
    {
      id: 'offer-linear',
      company: 'Linear',
      role: 'Product Lead, Core Workflows',
      location: 'Remote (US / EU)',
      baseSalary: 200000,
      annualBonusPct: 0,
      totalEquityGrant: 320000,
      vestingYears: 4,
      signingBonus: 10000,
      annualBenefitsValue: 10000,
      colIndex: 100,
      deadline: '2026-12-18',
      pros: [
        '100% remote flexibility with stronger COL-adjusted purchasing power',
        'High autonomy, direct access to founders, exceptional product craft',
        'Significant private equity upside',
      ],
      cons: [
        'Private equity is less liquid near-term than public/tender-ready stock',
        'No annual cash performance bonus',
      ],
      negotiationNotes:
        'Clarify latest 409A / preferred valuation, tender offer cadence, and explore bumping base to $210k.',
    },
  ],
};
