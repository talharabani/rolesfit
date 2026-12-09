import { motion } from 'framer-motion';
import { Clock, RotateCcw } from 'lucide-react';

interface EmptyStateProps {
  variant: 'no-matches-yet' | 'no-filter-results' | 'empty-skipped' | 'error';
  nextScanLabel?: string;
  errorMessage?: string;
  onResetFilters?: () => void;
  onRetry?: () => void;
}

export function EmptyState({
  variant,
  nextScanLabel,
  errorMessage,
  onResetFilters,
  onRetry,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto flex max-w-md flex-col items-center rounded-xl border border-neutral-200 bg-white p-8 text-center shadow-xs dark:border-neutral-800 dark:bg-neutral-900"
    >
      {/* Inline SVG Illustration */}
      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950">
        {variant === 'no-matches-yet' && (
          <svg
            viewBox="0 0 64 64"
            className="h-12 w-12 text-neutral-800 dark:text-neutral-200"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="32" cy="32" r="24" stroke="currentColor" strokeWidth="2.5" strokeDasharray="6 4" />
            <path
              d="M32 18v14l9 5"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="50" cy="14" r="5" className="fill-red-600" />
          </svg>
        )}
        {variant === 'no-filter-results' && (
          <svg
            viewBox="0 0 64 64"
            className="h-12 w-12 text-neutral-700 dark:text-neutral-300"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="28" cy="28" r="16" stroke="currentColor" strokeWidth="3" />
            <path d="M40 40l12 12" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M22 28h12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        )}
        {variant === 'empty-skipped' && (
          <svg
            viewBox="0 0 64 64"
            className="h-12 w-12 text-neutral-400 dark:text-neutral-500"
            fill="none"
            aria-hidden="true"
          >
            <rect x="12" y="16" width="40" height="32" rx="6" stroke="currentColor" strokeWidth="2.5" />
            <path d="M22 32l6 6 14-14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        {variant === 'error' && (
          <svg
            viewBox="0 0 64 64"
            className="h-12 w-12 text-red-600 dark:text-red-400"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="32" cy="32" r="22" stroke="currentColor" strokeWidth="2.5" />
            <path d="M32 21v14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <circle cx="32" cy="43" r="2" fill="currentColor" />
          </svg>
        )}
      </div>

      {variant === 'no-matches-yet' && (
        <>
          <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
            Your first scan is queued
          </h3>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            Your resume profile is ready. RoleFit automatically scans job boards and scores roles at 08:00, 14:00, and 20:00 (Asia/Karachi).
          </p>
          {nextScanLabel && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-4 py-1.5 text-sm font-medium text-neutral-800 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
              <Clock className="h-4 w-4 text-red-600 dark:text-red-400" />
              Next scan in {nextScanLabel}
            </div>
          )}
        </>
      )}

      {variant === 'no-filter-results' && (
        <>
          <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
            No jobs match these filters
          </h3>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            Try lowering the minimum match score, clearing search keywords, or resetting your filters.
          </p>
          {onResetFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              <RotateCcw className="h-4 w-4" />
              Reset filters
            </button>
          )}
        </>
      )}

      {variant === 'empty-skipped' && (
        <>
          <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
            No skipped jobs
          </h3>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            Roles you dismiss from your matches will appear here in case you want to revisit them later.
          </p>
        </>
      )}

      {variant === 'error' && (
        <>
          <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
            Something went wrong
          </h3>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            {errorMessage || 'We could not load your matches right now. Please try again.'}
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
            >
              <RotateCcw className="h-4 w-4" />
              Retry
            </button>
          )}
        </>
      )}
    </motion.div>
  );
}
