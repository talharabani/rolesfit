export type RegionCode = 'remote' | 'us' | 'in' | 'eu';

export type JobTypeCode = 'full_time' | 'part_time' | 'contract' | 'internship' | 'freelance';

export type JobStatus = 'new' | 'saved' | 'applied' | 'interview' | 'rejected' | 'skipped';

export interface Profile {
  full_name: string;
  headline: string;
  summary: string;
  skills: string[];
  target_roles: string[];
  seniority: string;
  years_experience: number;
  education: string;
  languages: string[];
  industries: string[];
  location: string;
  keywords_avoid: string[];
}

export interface Filters {
  min_match: number;
  remote_only: boolean;
  regions: RegionCode[];
  job_types: JobTypeCode[];
  keywords_include: string[];
  keywords_exclude: string[];
  salary_min: number;
}

export interface Match {
  job_id: string;
  title: string;
  company: string;
  location: string;
  region: RegionCode;
  remote: boolean;
  job_type: JobTypeCode;
  salary: string;
  url: string;
  source: string;
  posted_at: string;
  match_percent: number;
  reason: string;
  missing_skills: string[];
  red_flags: string[];
  status: JobStatus;
  has_kit: boolean;
  scored_at: string;
}

export interface Stats {
  total: number;
  strong: number;
  by_status: {
    new: number;
    saved: number;
    applied: number;
    interview?: number;
    rejected?: number;
    skipped: number;
  };
}

export interface MatchesQuery {
  min_match: number;
  status: 'all' | JobStatus;
  regions: RegionCode[];
  remote_only: boolean;
  job_types: JobTypeCode[];
  search: string;
  sort: 'match' | 'new';
  limit: number;
  offset: number;
}

export interface GetMeResponse {
  ok: true;
  email: string;
  name: string;
  has_profile: boolean;
  profile: Profile | null;
  filters: Filters | null;
}

export interface SaveProfileResponse {
  ok: true;
  message: string;
  profile: Profile;
}

export interface SaveFiltersResponse {
  ok: true;
  message: string;
  filters: Filters;
}

export interface MatchesResponse {
  ok: true;
  total: number;
  count: number;
  stats: Stats;
  matches: Match[];
}

export interface UpdateStatusResponse {
  ok: true;
  job_id: string;
  status: JobStatus;
}

export interface ApplyKitAnswers {
  why_this_role: string;
  why_this_company: string;
  strengths: string;
  expected_salary: string;
}

export interface ApplyKit {
  cover_letter: string;
  cv_highlights: string[];
  answers: ApplyKitAnswers;
  email_subject: string;
  tips: string[];
  apply_url: string;
}

export interface ApplyKitResponse {
  ok: true;
  job: {
    job_id: string;
    title: string;
    company: string;
    url: string;
    match_percent: number;
  };
  apply_url: string;
  kit: ApplyKit;
}

export interface UserInfo {
  email: string;
  name: string;
  picture?: string;
}
