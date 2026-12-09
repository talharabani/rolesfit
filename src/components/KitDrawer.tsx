import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Lightbulb,
  Mail,
  RefreshCw,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import type { ApplyKitResponse, Match } from '../types';
import { triggerAppliedConfetti } from '../utils/confetti';
import { MatchRing } from './MatchRing';

const WRITING_MESSAGES = [
  'Reviewing job requirements',
  'Matching your experience',
  'Drafting your cover letter',
] as const;

type KitTab = 'cover_letter' | 'highlights' | 'answers' | 'tips';

interface KitDrawerProps {
  match: Match | null;
  kitData: ApplyKitResponse | null;
  isLoading: boolean;
  error: string | null;
  onClose: () => void;
  onRegenerate: (jobId: string) => void;
  onMarkApplied: (jobId: string) => Promise<void>;
}

export function KitDrawer({
  match,
  kitData,
  isLoading,
  error,
  onClose,
  onRegenerate,
  onMarkApplied,
}: KitDrawerProps) {
  const [activeTab, setActiveTab] = useState<KitTab>('cover_letter');
  const [coverLetter, setCoverLetter] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [msgIndex, setMsgIndex] = useState(0);
  const [markingApplied, setMarkingApplied] = useState(false);

  useEffect(() => {
    if (kitData?.kit.cover_letter) {
      setCoverLetter(kitData.kit.cover_letter);
    }
  }, [kitData]);

  useEffect(() => {
    if (!isLoading) return;
    setMsgIndex(0);
    const id = window.setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % WRITING_MESSAGES.length);
    }, 2000);
    return () => window.clearInterval(id);
  }, [isLoading]);

  useEffect(() => {
    if (!match) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [match, onClose]);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success('Copied to clipboard');
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      toast.error('Could not copy to clipboard');
    }
  };

  const wordCount = coverLetter.trim() ? coverLetter.trim().split(/\s+/).length : 0;
  const applyUrl = kitData?.apply_url || kitData?.kit.apply_url || match?.url || '#';
  const mailtoHref = kitData
    ? `mailto:?subject=${encodeURIComponent(kitData.kit.email_subject || '')}&body=${encodeURIComponent(coverLetter)}`
    : '#';

  const handleMarkApplied = async () => {
    if (!match || markingApplied) return;
    setMarkingApplied(true);
    try {
      await onMarkApplied(match.job_id);
      triggerAppliedConfetti();
    } finally {
      setMarkingApplied(false);
    }
  };

  return (
    <AnimatePresence>
      {match && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Apply Kit">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-neutral-950/50 backdrop-blur-xs"
          />

          {/* Drawer panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="relative z-10 flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-2xl dark:bg-neutral-900"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-neutral-200 px-5 py-4 dark:border-neutral-800">
              <div className="flex min-w-0 items-center gap-3.5">
                <MatchRing percent={match.match_percent} size="md" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                      Application Kit
                    </span>
                  </div>
                  <h2 className="truncate text-lg font-bold text-neutral-900 dark:text-white">
                    {match.title}
                  </h2>
                  <p className="truncate text-sm text-neutral-500 dark:text-neutral-400">
                    {match.company || 'Company not disclosed'}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => onRegenerate(match.job_id)}
                  title="Regenerate Apply Kit"
                  aria-label="Regenerate Apply Kit"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 transition hover:border-neutral-400 hover:text-neutral-950 disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">Regenerate</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Apply Kit"
                  className="rounded-lg p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5">
              {isLoading ? (
                <div className="space-y-6 py-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-red-600 dark:border-neutral-800 dark:bg-neutral-950 dark:text-red-400">
                      <FileText className="h-5 w-5 animate-pulse" />
                    </div>
                    <div>
                      <AnimatePresence mode="wait">
                        <motion.p
                          key={WRITING_MESSAGES[msgIndex]}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="text-sm font-bold text-neutral-900 dark:text-white"
                        >
                          {WRITING_MESSAGES[msgIndex]}...
                        </motion.p>
                      </AnimatePresence>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Preparing your cover letter, resume highlights, and answers (5–25s)
                      </p>
                    </div>
                  </div>

                  {/* Shimmering writing lines */}
                  <div className="space-y-3 rounded-xl border border-neutral-200 bg-neutral-50 p-5 dark:border-neutral-800 dark:bg-neutral-950">
                    <div className="h-4 w-1/3 rounded-md animate-shimmer" />
                    <div className="h-3.5 w-full rounded-md animate-shimmer" />
                    <div className="h-3.5 w-11/12 rounded-md animate-shimmer" />
                    <div className="h-3.5 w-4/5 rounded-md animate-shimmer" />
                    <div className="pt-2 h-3.5 w-full rounded-md animate-shimmer" />
                    <div className="h-3.5 w-10/12 rounded-md animate-shimmer" />
                    <div className="h-3.5 w-2/3 rounded-md animate-shimmer" />
                  </div>
                </div>
              ) : error ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-500/30 dark:bg-red-500/10">
                  <p className="text-sm font-medium text-red-800 dark:text-red-200">
                    {error}
                  </p>
                  <button
                    type="button"
                    onClick={() => onRegenerate(match.job_id)}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Retry
                  </button>
                </div>
              ) : kitData ? (
                <div className="space-y-5">
                  {/* Email Subject Bar */}
                  {kitData.kit.email_subject && (
                    <div className="flex flex-col gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800 dark:bg-neutral-950">
                      <div className="min-w-0">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                          Email Subject
                        </span>
                        <p className="truncate text-sm font-medium text-neutral-800 dark:text-neutral-200">
                          {kitData.kit.email_subject}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            void copyText('subject', kitData.kit.email_subject)
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                        >
                          {copiedKey === 'subject' ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          Copy
                        </button>
                        <a
                          href={mailtoHref}
                          className="inline-flex items-center gap-1 rounded-md bg-neutral-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          Open in email
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Tabs */}
                  <div className="flex gap-1 overflow-x-auto rounded-lg border border-neutral-200 bg-neutral-100 p-1 dark:border-neutral-800 dark:bg-neutral-950">
                    {(
                      [
                        { id: 'cover_letter', label: 'Cover letter' },
                        { id: 'highlights', label: 'CV highlights' },
                        { id: 'answers', label: 'Answers' },
                        { id: 'tips', label: 'Tips' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTab(t.id)}
                        className={`flex-1 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                          activeTab === t.id
                            ? 'bg-white text-neutral-900 shadow-xs dark:bg-neutral-800 dark:text-white'
                            : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {/* Tab Panels */}
                  {activeTab === 'cover_letter' && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-neutral-500 dark:text-neutral-400">
                          {wordCount} words · Editable
                        </span>
                        <button
                          type="button"
                          onClick={() => void copyText('cover_letter', coverLetter)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                        >
                          {copiedKey === 'cover_letter' ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          Copy letter
                        </button>
                      </div>
                      <textarea
                        rows={13}
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        aria-label="Cover letter"
                        className="w-full rounded-lg border border-neutral-200 bg-neutral-50/60 p-4 text-sm leading-relaxed text-neutral-800 focus:border-neutral-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:focus:border-neutral-500"
                      />
                    </div>
                  )}

                  {activeTab === 'highlights' && (
                    <div className="space-y-3">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            void copyText(
                              'highlights_all',
                              kitData.kit.cv_highlights.map((h) => `• ${h}`).join('\n'),
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          Copy all
                        </button>
                      </div>
                      <ul className="space-y-2.5">
                        {kitData.kit.cv_highlights.map((item, idx) => (
                          <li
                            key={idx}
                            className="flex items-start justify-between gap-3 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3.5 dark:border-neutral-800 dark:bg-neutral-950"
                          >
                            <div className="flex items-start gap-2.5">
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                              <span className="text-sm text-neutral-700 dark:text-neutral-200">
                                {item}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => void copyText(`hl-${idx}`, item)}
                              aria-label="Copy highlight"
                              className="shrink-0 rounded-md p-1.5 text-neutral-400 hover:bg-neutral-200/70 hover:text-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                            >
                              {copiedKey === `hl-${idx}` ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeTab === 'answers' && (
                    <div className="space-y-3.5">
                      {(
                        [
                          { key: 'why_this_role', title: 'Why this role?' },
                          { key: 'why_this_company', title: 'Why this company?' },
                          { key: 'strengths', title: 'Key strengths' },
                          { key: 'expected_salary', title: 'Expected salary' },
                        ] as const
                      ).map(({ key, title }) => {
                        const val = kitData.kit.answers[key];
                        if (!val) return null;
                        return (
                          <div
                            key={key}
                            className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-4 dark:border-neutral-800 dark:bg-neutral-950"
                          >
                            <div className="mb-2 flex items-center justify-between">
                              <h4 className="text-[11px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                                {title}
                              </h4>
                              <button
                                type="button"
                                onClick={() => void copyText(`ans-${key}`, val)}
                                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800"
                              >
                                {copiedKey === `ans-${key}` ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                                Copy
                              </button>
                            </div>
                            <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-200">
                              {val}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {activeTab === 'tips' && (
                    <ul className="space-y-2.5">
                      {kitData.kit.tips.map((tip, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 text-sm text-amber-950 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-100"
                        >
                          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : null}
            </div>

            {/* Footer Actions */}
            <div className="flex flex-col gap-2.5 border-t border-neutral-200 bg-neutral-50 px-5 py-4 sm:flex-row dark:border-neutral-800 dark:bg-neutral-950">
              <a
                href={applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
              >
                Open application page
                <ExternalLink className="h-4 w-4" />
              </a>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                disabled={markingApplied || match.status === 'applied'}
                onClick={() => void handleMarkApplied()}
                className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:opacity-60 ${
                  match.status === 'applied'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/20 dark:text-emerald-300'
                    : 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {match.status === 'applied' ? 'Applied' : 'Mark as applied'}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
