import { config } from './config';
import {
  INITIAL_MOCK_MATCHES,
  MOCK_FILTERS,
  MOCK_PROFILE,
  MOCK_USER,
  buildMockApplyKit,
} from './mock/mockData';
import type {
  ApplyKitResponse,
  Filters,
  GetMeResponse,
  JobStatus,
  Match,
  MatchesQuery,
  MatchesResponse,
  Profile,
  SaveFiltersResponse,
  SaveProfileResponse,
  Stats,
  UpdateStatusResponse,
} from './types';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export class AuthExpiredError extends ApiError {
  constructor(message = 'Your session has expired. Please sign in again.') {
    super(message, 401);
    this.name = 'AuthExpiredError';
  }
}

type TokenGetter = () => string | null;
type TokenRefresher = () => Promise<string | null>;

let getIdToken: TokenGetter = () => null;
let refreshIdToken: TokenRefresher = async () => null;

export function registerAuthHandlers(getter: TokenGetter, refresher: TokenRefresher) {
  getIdToken = getter;
  refreshIdToken = refresher;
}

// ---------- In-memory mock state ----------
let mockHasProfile = true;
let mockProfile: Profile | null = { ...MOCK_PROFILE };
let mockFilters: Filters = { ...MOCK_FILTERS };
let mockMatches: Match[] = INITIAL_MOCK_MATCHES.map((m) => ({ ...m }));

export function resetMockState(options?: { hasProfile?: boolean }) {
  mockHasProfile = options?.hasProfile ?? true;
  mockProfile = mockHasProfile ? { ...MOCK_PROFILE } : null;
  mockFilters = { ...MOCK_FILTERS };
  mockMatches = INITIAL_MOCK_MATCHES.map((m) => ({ ...m }));
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomDelay(min = 600, max = 1400) {
  return sleep(Math.floor(Math.random() * (max - min + 1)) + min);
}

function computeMockStats(): Stats {
  const by_status = {
    new: 0,
    saved: 0,
    applied: 0,
    interview: 0,
    rejected: 0,
    skipped: 0,
  };
  let strong = 0;
  for (const m of mockMatches) {
    by_status[m.status] = (by_status[m.status] ?? 0) + 1;
    if (m.status !== 'skipped' && m.match_percent >= 80) {
      strong += 1;
    }
  }
  const totalNonSkipped = mockMatches.filter((m) => m.status !== 'skipped').length;
  return {
    total: totalNonSkipped,
    strong,
    by_status,
  };
}

// ---------- Real HTTP helper with 401 refresh + single retry ----------
async function postJson<T>(
  action: string,
  payload: Record<string, unknown>,
  isRetry = false,
): Promise<T> {
  const token = getIdToken();
  if (!token) {
    throw new AuthExpiredError('Please sign in to continue.');
  }

  let res: Response;
  try {
    res = await fetch(config.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, id_token: token, ...payload }),
    });
  } catch {
    throw new ApiError('Network error. Please check your connection and try again.', 0);
  }

  if (res.status === 401) {
    if (!isRetry) {
      const freshToken = await refreshIdToken();
      if (freshToken) {
        return postJson<T>(action, payload, true);
      }
    }
    throw new AuthExpiredError('Your Google session expired. Please sign in again.');
  }

  let data: Record<string, unknown> | null = null;
  try {
    data = (await res.json()) as Record<string, unknown>;
  } catch {
    // Non-JSON error body
  }

  if (!res.ok) {
    const friendlyMsg =
      (typeof data?.message === 'string' && data.message) ||
      (typeof data?.hint === 'string' && data.hint) ||
      (res.status === 400
        ? 'Invalid request sent to the server.'
        : 'Something went wrong on the server. Please try again.');
    throw new ApiError(friendlyMsg, res.status);
  }

  return data as unknown as T;
}

async function postFormData<T>(
  buildFormData: (token: string) => FormData,
  isRetry = false,
): Promise<T> {
  const token = getIdToken();
  if (!token) {
    throw new AuthExpiredError('Please sign in to continue.');
  }

  let res: Response;
  try {
    res = await fetch(config.webhookUrl, {
      method: 'POST',
      body: buildFormData(token),
    });
  } catch {
    throw new ApiError('Network error while uploading your CV. Please try again.', 0);
  }

  if (res.status === 401) {
    if (!isRetry) {
      const freshToken = await refreshIdToken();
      if (freshToken) {
        return postFormData<T>(buildFormData, true);
      }
    }
    throw new AuthExpiredError('Your Google session expired. Please sign in again.');
  }

  let data: Record<string, unknown> | null = null;
  try {
    data = (await res.json()) as Record<string, unknown>;
  } catch {
    // Non-JSON error body
  }

  if (!res.ok) {
    const friendlyMsg =
      (typeof data?.message === 'string' && data.message) ||
      (typeof data?.hint === 'string' && data.hint) ||
      'Could not process your CV. If it is a scanned PDF, try pasting your CV text instead.';
    throw new ApiError(friendlyMsg, res.status);
  }

  return data as unknown as T;
}

// ---------- Public Typed API Methods ----------

export async function getMe(): Promise<GetMeResponse> {
  if (config.useMock) {
    await randomDelay(600, 900);
    return {
      ok: true,
      email: MOCK_USER.email,
      name: MOCK_USER.name,
      has_profile: mockHasProfile,
      profile: mockProfile,
      filters: mockFilters,
    };
  }
  return postJson<GetMeResponse>('get_me', {});
}

export async function saveProfileFile(file: File): Promise<SaveProfileResponse> {
  if (config.useMock) {
    await randomDelay(2200, 2800);
    mockHasProfile = true;
    mockProfile = {
      ...MOCK_PROFILE,
      full_name: MOCK_USER.name,
    };
    return {
      ok: true,
      message: 'CV parsed and profile updated.',
      profile: mockProfile,
    };
  }

  return postFormData<SaveProfileResponse>((token) => {
    const formData = new FormData();
    formData.append('action', 'save_profile');
    formData.append('id_token', token);
    formData.append('cv', file);
    return formData;
  });
}

export async function saveProfileText(cvText: string): Promise<SaveProfileResponse> {
  if (config.useMock) {
    await randomDelay(2000, 2600);
    mockHasProfile = true;
    mockProfile = {
      ...MOCK_PROFILE,
      summary: cvText.slice(0, 220).trim() || MOCK_PROFILE.summary,
    };
    return {
      ok: true,
      message: 'CV text parsed and profile updated.',
      profile: mockProfile,
    };
  }

  return postJson<SaveProfileResponse>('save_profile', { cv_text: cvText });
}

export async function saveFilters(filters: Filters): Promise<SaveFiltersResponse> {
  if (config.useMock) {
    await randomDelay(600, 1000);
    mockFilters = { ...filters };
    return {
      ok: true,
      message: 'Preferences saved. They will apply on the next scheduled scan.',
      filters: mockFilters,
    };
  }
  return postJson<SaveFiltersResponse>('save_filters', { filters });
}

export async function getMatches(query: MatchesQuery): Promise<MatchesResponse> {
  if (config.useMock) {
    await randomDelay(600, 1100);
    let filtered = [...mockMatches];

    if (query.status === 'all') {
      filtered = filtered.filter((m) => m.status !== 'skipped');
    } else {
      filtered = filtered.filter((m) => m.status === query.status);
    }

    if (query.min_match > 0) {
      filtered = filtered.filter((m) => m.match_percent >= query.min_match);
    }

    if (query.remote_only) {
      filtered = filtered.filter((m) => m.remote);
    }

    if (query.regions.length > 0) {
      filtered = filtered.filter((m) => query.regions.includes(m.region));
    }

    if (query.job_types.length > 0) {
      filtered = filtered.filter((m) => query.job_types.includes(m.job_type));
    }

    if (query.search.trim()) {
      const q = query.search.trim().toLowerCase();
      filtered = filtered.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.company.toLowerCase().includes(q) ||
          m.reason.toLowerCase().includes(q) ||
          m.location.toLowerCase().includes(q) ||
          m.missing_skills.some((s) => s.toLowerCase().includes(q)),
      );
    }

    if (query.sort === 'match') {
      filtered.sort((a, b) => b.match_percent - a.match_percent);
    } else {
      filtered.sort((a, b) => {
        const da = a.posted_at ? new Date(a.posted_at).getTime() : 0;
        const db = b.posted_at ? new Date(b.posted_at).getTime() : 0;
        return db - da;
      });
    }

    const total = filtered.length;
    const sliced = filtered.slice(query.offset, query.offset + query.limit);

    return {
      ok: true,
      total,
      count: sliced.length,
      stats: computeMockStats(),
      matches: sliced,
    };
  }

  return postJson<MatchesResponse>('get_matches', { query });
}

export async function updateStatus(
  jobId: string,
  status: JobStatus,
): Promise<UpdateStatusResponse> {
  if (config.useMock) {
    await randomDelay(400, 800);
    mockMatches = mockMatches.map((m) => (m.job_id === jobId ? { ...m, status } : m));
    return { ok: true, job_id: jobId, status };
  }
  return postJson<UpdateStatusResponse>('update_status', { job_id: jobId, status });
}

export async function applyKit(jobId: string): Promise<ApplyKitResponse> {
  if (config.useMock) {
    await randomDelay(1800, 2500);
    const match = mockMatches.find((m) => m.job_id === jobId) ?? mockMatches[0];
    mockMatches = mockMatches.map((m) =>
      m.job_id === jobId ? { ...m, has_kit: true } : m,
    );
    const kit = buildMockApplyKit(match);
    return {
      ok: true,
      job: {
        job_id: match.job_id,
        title: match.title,
        company: match.company,
        url: match.url,
        match_percent: match.match_percent,
      },
      apply_url: match.url,
      kit,
    };
  }
  return postJson<ApplyKitResponse>('apply_kit', { job_id: jobId });
}
