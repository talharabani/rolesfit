import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpDown, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { JOB_TYPES, REGIONS } from '../config';
import type { JobStatus, JobTypeCode, MatchesQuery, RegionCode } from '../types';

interface FilterBarProps {
  query: MatchesQuery;
  onChange: (updater: Partial<MatchesQuery>) => void;
  onReset: () => void;
  hideStatusSelect?: boolean;
}

export function FilterBar({
  query,
  onChange,
  onReset,
  hideStatusSelect = false,
}: FilterBarProps) {
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const toggleRegion = (region: RegionCode) => {
    const exists = query.regions.includes(region);
    onChange({
      regions: exists
        ? query.regions.filter((r) => r !== region)
        : [...query.regions, region],
    });
  };

  const toggleJobType = (jt: JobTypeCode) => {
    const exists = query.job_types.includes(jt);
    onChange({
      job_types: exists
        ? query.job_types.filter((t) => t !== jt)
        : [...query.job_types, jt],
    });
  };

  const activeChips: Array<{ key: string; label: string; onRemove: () => void }> = [];
  if (query.min_match > 0) {
    activeChips.push({
      key: 'min_match',
      label: `Match ≥ ${query.min_match}%`,
      onRemove: () => onChange({ min_match: 0 }),
    });
  }
  if (query.remote_only) {
    activeChips.push({
      key: 'remote_only',
      label: 'Remote only',
      onRemove: () => onChange({ remote_only: false }),
    });
  }
  query.regions.forEach((r) => {
    const label = REGIONS.find((reg) => reg.value === r)?.shortLabel ?? r;
    activeChips.push({
      key: `region-${r}`,
      label: `Region: ${label}`,
      onRemove: () => toggleRegion(r),
    });
  });
  query.job_types.forEach((jt) => {
    const label = JOB_TYPES.find((j) => j.value === jt)?.label ?? jt;
    activeChips.push({
      key: `jt-${jt}`,
      label,
      onRemove: () => toggleJobType(jt),
    });
  });
  if (!hideStatusSelect && query.status !== 'all') {
    activeChips.push({
      key: 'status',
      label: `Status: ${query.status}`,
      onRemove: () => onChange({ status: 'all' }),
    });
  }
  if (query.search.trim()) {
    activeChips.push({
      key: 'search',
      label: `"${query.search.trim()}"`,
      onRemove: () => onChange({ search: '' }),
    });
  }

  const filterControls = (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
        {/* Search */}
        <div className="relative md:col-span-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={query.search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="Search title, company, skill..."
            aria-label="Search jobs"
            className="w-full rounded-lg border border-neutral-200 bg-white py-2 pl-9 pr-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:focus:border-neutral-400"
          />
        </div>

        {/* Min Match Slider */}
        <div className="flex items-center gap-3 rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-1.5 md:col-span-3 dark:border-neutral-700 dark:bg-neutral-950/60">
          <label
            htmlFor="min-match-slider"
            className="shrink-0 text-xs font-semibold text-neutral-700 dark:text-neutral-300"
          >
            Min {query.min_match}%
          </label>
          <input
            id="min-match-slider"
            type="range"
            min={0}
            max={95}
            step={5}
            value={query.min_match}
            onChange={(e) => onChange({ min_match: Number(e.target.value) })}
            className="w-full accent-red-600"
          />
        </div>

        {/* Status Select */}
        {!hideStatusSelect && (
          <div className="md:col-span-2">
            <select
              aria-label="Filter by status"
              value={query.status}
              onChange={(e) =>
                onChange({ status: e.target.value as 'all' | JobStatus })
              }
              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-800 focus:border-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
            >
              <option value="all">All active</option>
              <option value="new">New</option>
              <option value="saved">Saved</option>
              <option value="applied">Applied</option>
              <option value="interview">Interview</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        )}

        {/* Sort & Remote Toggle */}
        <div className="flex items-center justify-between gap-2 md:col-span-3 md:justify-end">
          <button
            type="button"
            onClick={() => onChange({ remote_only: !query.remote_only })}
            role="switch"
            aria-checked={query.remote_only}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
              query.remote_only
                ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/20 dark:text-emerald-300'
                : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-300'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                query.remote_only ? 'bg-emerald-600' : 'bg-neutral-300 dark:bg-neutral-600'
              }`}
            />
            Remote only
          </button>

          <button
            type="button"
            onClick={() =>
              onChange({ sort: query.sort === 'match' ? 'new' : 'match' })
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
            {query.sort === 'match' ? 'Best match' : 'Newest'}
          </button>
        </div>
      </div>

      {/* Region & Job Type Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
          Regions:
        </span>
        {REGIONS.map((reg) => {
          const active = query.regions.includes(reg.value);
          return (
            <button
              key={reg.value}
              type="button"
              onClick={() => toggleRegion(reg.value)}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                active
                  ? 'border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300'
              }`}
            >
              {reg.shortLabel}
            </button>
          );
        })}

        <span className="ml-2 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
          Type:
        </span>
        {JOB_TYPES.map((jt) => {
          const active = query.job_types.includes(jt.value);
          return (
            <button
              key={jt.value}
              type="button"
              onClick={() => toggleJobType(jt.value)}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                active
                  ? 'border-red-600 bg-red-600 text-white'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300'
              }`}
            >
              {jt.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      {/* Desktop / Tablet inline filter bar */}
      <div className="hidden rounded-xl border border-neutral-200 bg-white p-4 shadow-xs md:block dark:border-neutral-800 dark:bg-neutral-900">
        {filterControls}
      </div>

      {/* Mobile compact bar + bottom sheet trigger */}
      <div className="flex items-center gap-2 md:hidden">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={query.search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="Search jobs..."
            aria-label="Search jobs"
            className="w-full rounded-lg border border-neutral-200 bg-white py-2 pl-9 pr-3 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
          />
        </div>
        <button
          type="button"
          onClick={() => setMobileSheetOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 shadow-xs dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
        >
          <SlidersHorizontal className="h-4 w-4 text-red-600 dark:text-red-400" />
          Filters
          {activeChips.length > 0 && (
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
              {activeChips.length}
            </span>
          )}
        </button>
      </div>

      {/* Active filter chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <AnimatePresence>
            {activeChips.map((chip) => (
              <motion.button
                key={chip.key}
                type="button"
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.88 }}
                onClick={chip.onRemove}
                className="inline-flex items-center gap-1 rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-800 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
              >
                {chip.label}
                <X className="h-3 w-3" />
              </motion.button>
            ))}
          </AnimatePresence>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      )}

      {/* Mobile Bottom Sheet */}
      <AnimatePresence>
        {mobileSheetOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSheetOpen(false)}
              className="absolute inset-0 bg-neutral-950/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-neutral-200 bg-white p-5 shadow-2xl dark:border-neutral-800 dark:bg-neutral-900"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                  Filter Matches
                </h3>
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(false)}
                  aria-label="Close filters"
                  className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {filterControls}
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setMobileSheetOpen(false);
                  }}
                  className="flex-1 rounded-lg border border-neutral-200 py-2.5 text-sm font-semibold text-neutral-700 dark:border-neutral-700 dark:text-neutral-200"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(false)}
                  className="flex-1 rounded-lg bg-neutral-900 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-neutral-950"
                >
                  Apply
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
