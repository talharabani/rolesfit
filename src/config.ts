import type { JobTypeCode, RegionCode } from './types';

export const config = {
  webhookUrl: (import.meta.env.VITE_N8N_WEBHOOK_URL as string | undefined) || '',
  googleClientId: (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) || '',
  useMock: import.meta.env.VITE_USE_MOCK === 'true',
} as const;

export const SCAN_HOURS = [8, 14, 20] as const;
export const TIMEZONE = 'Asia/Karachi';

export const MAX_CV_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const REGIONS: ReadonlyArray<{ value: RegionCode; label: string; shortLabel: string }> = [
  { value: 'remote', label: 'Remote (worldwide)', shortLabel: 'Remote' },
  { value: 'us', label: 'United States', shortLabel: 'US' },
  { value: 'in', label: 'India', shortLabel: 'India' },
  { value: 'eu', label: 'Europe', shortLabel: 'Europe' },
];

export const JOB_TYPES: ReadonlyArray<{ value: JobTypeCode; label: string }> = [
  { value: 'full_time', label: 'Full-time' },
  { value: 'part_time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
  { value: 'freelance', label: 'Freelance' },
];
