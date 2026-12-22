export type RoleName = 'STUDENT' | 'ORGANIZATION' | 'MODERATOR' | 'ADMIN';

export interface SelfUser {
  id: string;
  username: string;
  email: string;
  status: string;
  emailVerified: boolean;
  publicProfileOptIn: boolean;
  notifyReviewActivity: boolean;
  notifyCommunityActivity: boolean;
  notifySubmissionUpdates: boolean;
  notifySystem: boolean;
  roles: RoleName[];
  createdAt: string;
}

export type RatingCategory =
  | 'OVERALL'
  | 'PLACEMENT'
  | 'FACULTY'
  | 'INFRASTRUCTURE'
  | 'ADMINISTRATION'
  | 'CAMPUS_LIFE'
  | 'VALUE_FOR_MONEY'
  | 'HOSTEL';

export interface RatingSummaryItem {
  category: RatingCategory;
  average: number;
  count: number;
}

export interface InstitutionLocation {
  city: string;
  state: string;
  country?: string;
}

export interface InstitutionSummary {
  id: string;
  slug: string;
  name: string;
  type: string;
  logoUrl?: string | null;
  verified: boolean;
  featured?: boolean;
  locations: InstitutionLocation[];
  summary: { reviewCount: number; verifiedCount: number; ratings: RatingSummaryItem[] };
}

// A claimed college on /colleges-that-listen (GET /institutions/listening).
export interface ListeningInstitution extends InstitutionSummary {
  listening: { responseCount: number; claimedAt: string };
}

export interface CourseDetail {
  id: string;
  name: string;
  level: string;
  department?: string | null;
  durationYears?: number | null;
  feePerYearInr?: number | null;
  totalFeeInr?: number | null;
}

export interface AdmissionCutoff {
  id: string;
  courseId: string;
  course: { name: string };
  examName: string;
  category: string;
  year: number;
  openingRank?: number | null;
  closingRank?: number | null;
  percentile?: number | null;
  // JoSAA detail: AI / HS / OS / GO / JK / LA, gender pool, round, source note.
  quota?: string | null;
  gender?: string | null;
  round?: number | null;
  source?: string | null;
}

export interface PlacementRow {
  year: string; // graduating batch, e.g. "2023-24"
  graduating: number;
  placed: number;
  medianSalary: number; // rupees per year
  higherStudies: number;
}

// Official placement figures from the institution's NIRF data submission.
export interface PlacementStats {
  source: string;
  year: number;
  nirfId: string;
  sourceUrl: string;
  sections: { programme: string; rows: PlacementRow[] }[];
}

export interface InstitutionDetail extends InstitutionSummary {
  // Views of this college's pages by real browsers in the last 30 days.
  views30d?: number;
  placementStats?: PlacementStats | null;
  website?: string | null;
  description?: string | null;
  establishedYear?: number | null;
  claimed: boolean;
  courses: CourseDetail[];
  entranceExams: string[];
  admissionProcess?: string | null;
  admissionCutoffs: AdmissionCutoff[];
  editorialOverview?: string | null;
  aiSummary?: string | null;
  aiSummaryUpdatedAt?: string | null;
}

export interface ReviewAuthor {
  label: string;
  verified: boolean;
}

export type ReviewKind = 'EXPERIENCE' | 'ADMISSION_PROCESS';
export type AdmissionOutcome = 'ADMITTED' | 'REJECTED' | 'WAITLISTED' | 'WITHDREW';

export interface PublicReview {
  id: string;
  institutionId: string;
  courseId?: string | null;
  type: ReviewKind;
  relationship: 'CURRENT_STUDENT' | 'ALUMNI' | 'FORMER_STUDENT' | 'APPLICANT';
  admissionOutcome?: AdmissionOutcome | null;
  batchYear?: number | null; // withheld until a college has enough reviews (anonymity)
  title?: string | null;
  body?: string;
  recommend: boolean;
  status: string;
  author: ReviewAuthor;
  ratings: { category: RatingCategory; value: number }[];
  sentiment?: string | null;
  helpfulCount: number;
  officialResponse?: { body: string; createdAt: string } | null;
  createdAt: string;
  editedAt?: string | null;
}

export type ContentStatus = 'PENDING' | 'APPROVED' | 'FLAGGED' | 'REJECTED' | 'REMOVED';

export interface QuestionSummary {
  id: string;
  title: string;
  body?: string | null;
  status: ContentStatus;
  createdAt: string;
  _count: { answers: number };
}

export interface AnswerItem {
  id: string;
  questionId: string;
  body?: string;
  status: ContentStatus;
  author: ReviewAuthor;
  upvoteCount: number;
  createdAt: string;
}

export interface RankingRow {
  rank: number;
  score: number;
  institution: {
    id: string;
    slug: string;
    name: string;
    logoUrl?: string | null;
    verified: boolean;
    location: { city: string; state: string } | null;
  };
}

export interface JobListing {
  id: string;
  title: string;
  description: string;
  type: 'JOB' | 'INTERNSHIP';
  locationType: 'ONSITE' | 'REMOTE' | 'HYBRID';
  location?: string | null;
  compensation?: string | null;
  applicationUrl?: string | null;
  deadline?: string | null;
  status: string;
}
