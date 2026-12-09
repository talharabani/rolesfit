import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Info, Save, SlidersHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import { AuthExpiredError, saveFilters, saveProfileFile, saveProfileText } from '../api';
import { useAuth } from '../auth';
import { Dropzone } from '../components/Dropzone';
import { ProfileCard } from '../components/ProfileCard';
import { ThemeToggle } from '../components/ThemeToggle';
import { JOB_TYPES, REGIONS } from '../config';
import type { Filters, JobTypeCode, RegionCode } from '../types';

const DEFAULT_FILTERS: Filters = {
  min_match: 50,
  remote_only: false,
  regions: ['remote'],
  job_types: ['full_time'],
  keywords_include: [],
  keywords_exclude: [],
  salary_min: 0,
};

interface PreferencesProps {
  onBack: () => void;
}

export function Preferences({ onBack }: PreferencesProps) {
  const { me, setFilters, setProfile, handleAuthExpired } = useAuth();
  const [form, setForm] = useState<Filters>(() => ({
    ...DEFAULT_FILTERS,
    ...(me?.filters ?? {}),
  }));
  const [includeText, setIncludeText] = useState(() =>
    (me?.filters?.keywords_include ?? []).join(', '),
  );
  const [excludeText, setExcludeText] = useState(() =>
    (me?.filters?.keywords_exclude ?? []).join(', '),
  );
  const [saving, setSaving] = useState(false);

  const [showUpload, setShowUpload] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [cvError, setCvError] = useState<string | null>(null);

  const toggleRegion = (region: RegionCode) => {
    setForm((prev) => ({
      ...prev,
      regions: prev.regions.includes(region)
        ? prev.regions.filter((r) => r !== region)
        : [...prev.regions, region],
    }));
  };

  const toggleJobType = (jt: JobTypeCode) => {
    setForm((prev) => ({
      ...prev,
      job_types: prev.job_types.includes(jt)
        ? prev.job_types.filter((t) => t !== jt)
        : [...prev.job_types, jt],
    }));
  };

  const parseTags = (raw: string) =>
    raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    const payload: Filters = {
      ...form,
      keywords_include: parseTags(includeText),
      keywords_exclude: parseTags(excludeText),
    };
    try {
      const res = await saveFilters(payload);
      setFilters(res.filters);
      toast.success('Preferences saved for the next scheduled scan');
    } catch (err) {
      if (err instanceof AuthExpiredError) {
        handleAuthExpired(err.message);
        return;
      }
      toast.error(
        err instanceof Error ? err.message : 'Failed to save preferences.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCvFile = async (file: File) => {
    setUploadingCv(true);
    setCvError(null);
    try {
      const res = await saveProfileFile(file);
      setProfile(res.profile);
      setShowUpload(false);
      toast.success('Profile updated from your new CV');
    } catch (err) {
      if (err instanceof AuthExpiredError) {
        handleAuthExpired(err.message);
        return;
      }
      const msg = err instanceof Error ? err.message : 'CV upload failed.';
      setCvError(msg);
      toast.error(msg);
    } finally {
      setUploadingCv(false);
    }
  };

  const handleCvText = async (text: string) => {
    setUploadingCv(true);
    setCvError(null);
    try {
      const res = await saveProfileText(text);
      setProfile(res.profile);
      setShowUpload(false);
      toast.success('Profile updated from your CV text');
    } catch (err) {
      if (err instanceof AuthExpiredError) {
        handleAuthExpired(err.message);
        return;
      }
      const msg = err instanceof Error ? err.message : 'CV text parsing failed.';
      setCvError(msg);
      toast.error(msg);
    } finally {
      setUploadingCv(false);
    }
  };

  return (
    <div className="min-h-screen pb-16">
      <header className="mx-auto flex max-w-4xl items-center justify-between border-b border-neutral-200/80 px-4 py-4 sm:px-6 dark:border-neutral-800">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-700 transition hover:border-neutral-400 hover:text-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </button>

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-red-600 dark:text-red-400" />
          <span className="text-sm font-bold text-neutral-900 dark:text-white">
            Preferences &amp; Profile
          </span>
        </div>

        <ThemeToggle />
      </header>

      <main className="mx-auto max-w-4xl space-y-8 px-4 pt-6 sm:px-6">
        {/* Saved Scan Preferences */}
        <motion.form
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSave}
          className="space-y-6 rounded-xl border border-neutral-200 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900"
        >
          <div>
            <h1 className="text-xl font-bold text-neutral-900 dark:text-white">
              Scheduled Scan Preferences
            </h1>
            <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50 p-3.5 text-xs leading-relaxed text-neutral-700 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-300">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
              <span>
                Saved preferences control which jobs are fetched and scored on the{' '}
                <strong>next scheduled scan</strong> (08:00, 14:00, and 20:00 Asia/Karachi). They do not instantly reshuffle your existing matches.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Min Match */}
            <div>
              <label
                htmlFor="pref-min-match"
                className="flex items-center justify-between text-sm font-semibold text-neutral-800 dark:text-neutral-200"
              >
                <span>Minimum match score</span>
                <span className="font-bold text-red-600 dark:text-red-400">
                  {form.min_match}%
                </span>
              </label>
              <input
                id="pref-min-match"
                type="range"
                min={0}
                max={95}
                step={5}
                value={form.min_match}
                onChange={(e) =>
                  setForm((p) => ({ ...p, min_match: Number(e.target.value) }))
                }
                className="mt-3 w-full accent-red-600"
              />
            </div>

            {/* Minimum Salary */}
            <div>
              <label
                htmlFor="pref-salary-min"
                className="block text-sm font-semibold text-neutral-800 dark:text-neutral-200"
              >
                Minimum annual salary (USD)
              </label>
              <input
                id="pref-salary-min"
                type="number"
                min={0}
                step={5000}
                value={form.salary_min}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    salary_min: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="mt-2 w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
              />
            </div>
          </div>

          {/* Remote Only */}
          <div className="flex items-center justify-between rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-950">
            <div>
              <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                Remote-only jobs
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Exclude on-site and hybrid roles from future scans
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={form.remote_only}
              onClick={() =>
                setForm((p) => ({ ...p, remote_only: !p.remote_only }))
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                form.remote_only
                  ? 'bg-neutral-900 dark:bg-white'
                  : 'bg-neutral-300 dark:bg-neutral-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition dark:bg-neutral-900 ${
                  form.remote_only ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Regions */}
          <div>
            <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              Regions
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {REGIONS.map((r) => {
                const active = form.regions.includes(r.value);
                return (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => toggleRegion(r.value)}
                    className={`rounded-md border px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300'
                    }`}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Job Types */}
          <div>
            <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              Job types
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {JOB_TYPES.map((jt) => {
                const active = form.job_types.includes(jt.value);
                return (
                  <button
                    key={jt.value}
                    type="button"
                    onClick={() => toggleJobType(jt.value)}
                    className={`rounded-md border px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-red-600 bg-red-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300'
                    }`}
                  >
                    {jt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Keywords */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="kw-include"
                className="block text-sm font-semibold text-neutral-800 dark:text-neutral-200"
              >
                Keywords to include (comma-separated)
              </label>
              <input
                id="kw-include"
                type="text"
                value={includeText}
                onChange={(e) => setIncludeText(e.target.value)}
                placeholder="React, TypeScript, Node.js"
                className="mt-2 w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
              />
            </div>
            <div>
              <label
                htmlFor="kw-exclude"
                className="block text-sm font-semibold text-neutral-800 dark:text-neutral-200"
              >
                Keywords to exclude (comma-separated)
              </label>
              <input
                id="kw-exclude"
                type="text"
                value={excludeText}
                onChange={(e) => setExcludeText(e.target.value)}
                placeholder="WordPress, PHP, Unpaid"
                className="mt-2 w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <motion.button
              type="submit"
              whileTap={{ scale: 0.97 }}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save preferences'}
            </motion.button>
          </div>
        </motion.form>

        {/* Profile Summary & Replace CV */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
            Your Candidate Profile
          </h2>
          {showUpload ? (
            <div className="space-y-3">
              <Dropzone
                onUploadFile={handleCvFile}
                onUploadText={handleCvText}
                isProcessing={uploadingCv}
                error={cvError}
                onClearError={() => setCvError(null)}
              />
              {!uploadingCv && (
                <button
                  type="button"
                  onClick={() => setShowUpload(false)}
                  className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                >
                  Cancel
                </button>
              )}
            </div>
          ) : me?.profile ? (
            <ProfileCard
              profile={me.profile}
              onUploadNew={() => setShowUpload(true)}
            />
          ) : null}
        </section>
      </main>
    </div>
  );
}
