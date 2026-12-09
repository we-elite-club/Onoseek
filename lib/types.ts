export type WorkspaceTab =
  | 'paths'
  | 'pipeline'
  | 'research'
  | 'interview'
  | 'offers';

export type ResearchSubTab = 'dossiers' | 'email-finder';

export type PipelineStage =
  | 'Saved'
  | 'Applied'
  | 'Interviewing'
  | 'Offer'
  | 'Archived';

export type PriorityLevel = 'High' | 'Medium' | 'Low';

export interface PathMilestone {
  id: string;
  title: string;
  category: 'Skills' | 'Portfolio' | 'Network' | 'Search';
  completed: boolean;
}

export interface CareerPath {
  id: string;
  title: string;
  trackLabel: string;
  targetComp: string;
  timeline: string;
  summary: string;
  targetCompanies: string[];
  accentColor: 'yellow' | 'green' | 'violet' | 'blue';
  milestones: PathMilestone[];
}

export interface JobApplication {
  id: string;
  company: string;
  domain: string;
  role: string;
  location: string;
  workMode: 'Remote' | 'Hybrid' | 'On-site';
  stage: PipelineStage;
  priority: PriorityLevel;
  salaryRange: string;
  appliedDate: string;
  nextAction: string;
  nextActionDate: string;
  contactName?: string;
  contactEmail?: string;
  jobUrl?: string;
  notes: string;
}

export interface ResearchSource {
  title: string;
  uri: string;
}

export interface CompanyDossier {
  id: string;
  company: string;
  domain: string;
  targetRole: string;
  updatedAt: string;
  overview: string;
  recentNews: string[];
  cultureSignals: string[];
  interviewProcess: string;
  smartQuestions: string[];
  personalNotes: string;
  sources: ResearchSource[];
}

export type OutreachStatus =
  | 'To Reach Out'
  | 'Emailed'
  | 'Replied'
  | 'Referral Secured';

export interface EmailCandidate {
  email: string;
  patternName: string;
  confidence: 'Most Common' | 'Common' | 'Startup Pattern' | 'Enterprise Pattern';
  score: number;
}

export interface LinkedInContact {
  id: string;
  fullName: string;
  roleTitle: string;
  company: string;
  domain: string;
  linkedinUrl: string;
  primaryEmail: string;
  mxProvider?: string;
  mxVerified?: boolean;
  status: OutreachStatus;
  outreachDraft: string;
  savedAt: string;
}

export type InterviewCategory =
  | 'Behavioral'
  | 'Product & Strategy'
  | 'Technical & Execution'
  | 'Leadership';

export interface StarStory {
  id: string;
  title: string;
  competency: InterviewCategory;
  linkedCompany: string;
  situation: string;
  task: string;
  action: string;
  result: string;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  category: InterviewCategory;
  company: string;
  draftAnswer: string;
  aiFeedback?: string;
  practiced: boolean;
}

export interface PrepChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface JobOffer {
  id: string;
  company: string;
  role: string;
  location: string;
  baseSalary: number;
  annualBonusPct: number;
  totalEquityGrant: number;
  vestingYears: number;
  signingBonus: number;
  annualBenefitsValue: number;
  colIndex: number; // 100 = US baseline, e.g. 135 = SF/NYC, 95 = Remote/Austin, 110 = Paris/London
  deadline: string;
  pros: string[];
  cons: string[];
  negotiationNotes: string;
}

export interface WorkspaceState {
  paths: CareerPath[];
  activePathId: string;
  applications: JobApplication[];
  dossiers: CompanyDossier[];
  contacts: LinkedInContact[];
  stories: StarStory[];
  questions: InterviewQuestion[];
  prepChecklist: PrepChecklistItem[];
  offers: JobOffer[];
}
