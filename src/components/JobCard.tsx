import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  FileCheck2,
  FileText,
  Globe2,
  MapPin,
  RotateCcw,
  X,
} from 'lucide-react';
import { REGIONS } from '../config';
import type { JobStatus, Match } from '../types';
import { formatRelativeDate } from '../utils/date';
import { MatchRing } from './MatchRing';

interface JobCardProps {
  match: Match;
  index?: number;
  onOpenKit: (match: Match) => void;
  onUpdateStatus: (jobId: string, status: JobStatus) => Promise<void>;
}

const STATUS_BADGE: Record<JobStatus, { label: string; className: string }> = {
  new: {
    label: 'New',
    className:
      'bg-neutral-100 text-neutral-800 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 dark:border-neutral-700',
  },
  saved: {
    label: 'Saved',
    className:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  },
  applied: {
    label: 'Applied',
    className:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  },
  interview: {
    label: 'Interview',
    className:
      'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
  },
  rejected: {
    label: 'Rejected',
    className:
      'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30',
  },
  skipped: {
    label: 'Skipped',
    className:
      'bg-neutral-100 text-neutral-500 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:border-neutral-700',
  },
};

export function JobCard({ match, index = 0, onOpenKit, onUpdateStatus }: JobCardProps) {
  const prefersReduced = useReducedMotion();
  const [busy, setBusy] = useState(false);

  const regionObj = REGIONS.find((r) => r.value === match.region);
  const regionLabel = regionObj?.shortLabel || match.region.toUpperCase();
  const { relative, full } = formatRelativeDate(match.posted_at);
  const statusInfo = STATUS_BADGE[match.status] ?? STATUS_BADGE.new;

  const handleStatus = async (status: JobStatus) => {
    if (busy) return;
    setBusy(true);
    try {
      await onUpdateStatus(match.job_id, status);
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.article
      layout={!prefersReduced}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
      transition={{
        duration: 0.22,
        delay: prefersReduced ? 0 : Math.min(index * 0.035, 0.2),
      }}
      whileHover={prefersReduced ? undefined : { y: -2 }}
      className="group relative flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-5 shadow-xs transition-all hover:border-neutral-400 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-600"
    >
      <div>
        {/* Header: title, company, match ring */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${statusInfo.className}`}
              >
                {statusInfo.label}
              </span>
              {match.has_kit && (
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <FileCheck2 className="h-3 w-3" />
                  Kit ready
                </span>
              )}
            </div>
            <h3 className="line-clamp-2 text-base font-bold leading-snug text-neutral-900 dark:text-white">
              {match.title}
            </h3>
            <p className="mt-0.5 truncate text-sm font-medium text-neutral-600 dark:text-neutral-300">
              {match.company || 'Company not disclosed'}
            </p>
          </div>
          <MatchRing percent={match.match_percent} size="md" />
        </div>

        {/* Metadata badges */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2 py-1 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
            <MapPin className="h-3 w-3 text-neutral-400" />
            <span className="max-w-[140px] truncate">{match.location || regionLabel}</span>
          </span>
          <span className="rounded-md bg-neutral-100 px-2 py-1 font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
            {regionLabel}
          </span>
          {match.remote && (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              <Globe2 className="h-3 w-3" />
              Remote
            </span>
          )}
          {match.salary && (
            <span className="rounded-md bg-neutral-900/5 px-2 py-1 font-semibold text-neutral-800 dark:bg-white/10 dark:text-neutral-200">
              {match.salary}
            </span>
          )}
        </div>

        {/* Source & Relative date */}
        <div className="mt-2.5 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
          <span>via {match.source || 'Job Board'}</span>
          <time dateTime={match.posted_at || undefined} title={full}>
            {relative}
          </time>
        </div>

        {/* Match summary */}
        {match.reason && (
          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
            {match.reason}
          </p>
        )}

        {/* Missing skills & Red flags */}
        {(match.missing_skills.length > 0 || match.red_flags.length > 0) && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {match.missing_skills.slice(0, 3).map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[11px] font-medium text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
              >
                Gap: {skill}
              </span>
            ))}
            {match.red_flags.slice(0, 2).map((flag) => (
              <span
                key={flag}
                className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
              >
                <AlertTriangle className="h-3 w-3 shrink-0" />
                {flag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="mt-4 flex items-center gap-2 border-t border-neutral-100 pt-3.5 dark:border-neutral-800">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => onOpenKit(match)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          <FileText className="h-3.5 w-3.5" />
          Apply Kit
        </motion.button>

        <a
          href={match.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${match.title} job posting in new tab`}
          title="Open job"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-600 transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:border-neutral-500 dark:hover:text-white"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>

        {match.status === 'skipped' ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            disabled={busy}
            onClick={() => void handleStatus('new')}
            aria-label="Restore job"
            title="Restore to matches"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 transition hover:border-neutral-400 hover:text-neutral-950 disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restore
          </motion.button>
        ) : (
          <>
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              disabled={busy}
              onClick={() =>
                void handleStatus(match.status === 'saved' ? 'new' : 'saved')
              }
              aria-label={match.status === 'saved' ? 'Unsave job' : 'Save job'}
              title={match.status === 'saved' ? 'Saved' : 'Save'}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 disabled:opacity-50 ${
                match.status === 'saved'
                  ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/20 dark:text-amber-300'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 hover:text-neutral-950 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300'
              }`}
            >
              {match.status === 'saved' ? (
                <BookmarkCheck className="h-3.5 w-3.5" />
              ) : (
                <Bookmark className="h-3.5 w-3.5" />
              )}
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              disabled={busy}
              onClick={() => void handleStatus('skipped')}
              aria-label="Skip job"
              title="Skip"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-500 transition hover:border-red-300 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:border-red-500/50 dark:hover:text-red-400"
            >
              <X className="h-3.5 w-3.5" />
            </motion.button>
          </>
        )}
      </div>
    </motion.article>
  );
}
