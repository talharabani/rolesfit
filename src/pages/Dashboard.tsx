import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Briefcase,
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
  Clock,
  Layers,
  LogOut,
  Send,
  Sliders,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { AuthExpiredError, getMatches, updateStatus } from '../api';
import { useAuth } from '../auth';
import { BrandLogo } from '../components/BrandLogo';
import { EmptyState } from '../components/EmptyState';
import { FilterBar } from '../components/FilterBar';
import { JobCard } from '../components/JobCard';
import { KitDrawer } from '../components/KitDrawer';
import {
  JobGridSkeleton,
  StatCardSkeleton,
  TrackerSkeleton,
} from '../components/Skeletons';
import { StatCard } from '../components/StatCard';
import { ThemeToggle } from '../components/ThemeToggle';
import { Tracker } from '../components/Tracker';
import { useKit } from '../hooks/useKit';
import { DEFAULT_MATCHES_QUERY, useMatches } from '../hooks/useMatches';
import { useNextScan } from '../hooks/useNextScan';
import type { JobStatus, Match } from '../types';

type DashboardTab = 'matches' | 'tracker' | 'skipped';

interface DashboardProps {
  onOpenPreferences: () => void;
}

export function Dashboard({ onOpenPreferences }: DashboardProps) {
  const { user, logout, handleAuthExpired } = useAuth();
  const nextScanLabel = useNextScan();

  const [activeTab, setActiveTab] = useState<DashboardTab>('matches');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const {
    query,
    updateQuery,
    matches,
    stats,
    total,
    hasMore,
    isInitialLoading,
    isFetching,
    isLoadingMore,
    error,
    loadMore,
    refetch,
    changeStatus,
    markHasKit,
  } = useMatches();

  const [trackerMatches, setTrackerMatches] = useState<Match[]>([]);
  const [trackerLoading, setTrackerLoading] = useState(false);
  const [trackerError, setTrackerError] = useState<string | null>(null);

  const fetchTracker = useCallback(async () => {
    setTrackerLoading(true);
    setTrackerError(null);
    try {
      const res = await getMatches({
        ...DEFAULT_MATCHES_QUERY,
        status: 'all',
        limit: 200,
        offset: 0,
      });
      setTrackerMatches(res.matches);
    } catch (err) {
      if (err instanceof AuthExpiredError) {
        handleAuthExpired(err.message);
        return;
      }
      setTrackerError(
        err instanceof Error ? err.message : 'Failed to load tracker.',
      );
    } finally {
      setTrackerLoading(false);
    }
  }, [handleAuthExpired]);

  useEffect(() => {
    if (activeTab === 'tracker') {
      void fetchTracker();
    }
  }, [activeTab, fetchTracker]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const {
    activeKit,
    isLoading: kitLoading,
    error: kitError,
    loadKit,
    clearActiveKit,
  } = useKit((jobId) => {
    markHasKit(jobId);
    setTrackerMatches((prev) =>
      prev.map((m) => (m.job_id === jobId ? { ...m, has_kit: true } : m)),
    );
  });

  const handleOpenKit = (match: Match) => {
    setSelectedMatch(match);
    void loadKit(match.job_id, false);
  };

  const handleCloseKit = () => {
    setSelectedMatch(null);
    clearActiveKit();
  };

  const handleTabChange = (tab: DashboardTab) => {
    setActiveTab(tab);
    if (tab === 'matches') {
      updateQuery({ status: 'all' });
    } else if (tab === 'skipped') {
      updateQuery({ status: 'skipped' });
    }
  };

  const handleTrackerMove = async (jobId: string, nextStatus: JobStatus) => {
    const prev = trackerMatches.find((m) => m.job_id === jobId);
    if (!prev) return;

    setTrackerMatches((list) =>
      list.map((m) => (m.job_id === jobId ? { ...m, status: nextStatus } : m)),
    );

    try {
      await updateStatus(jobId, nextStatus);
      toast.success(`Moved to ${nextStatus}`);
    } catch (err) {
      if (err instanceof AuthExpiredError) {
        handleAuthExpired(err.message);
        return;
      }
      setTrackerMatches((list) =>
        list.map((m) => (m.job_id === jobId ? { ...m, status: prev.status } : m)),
      );
      toast.error('Failed to update status.');
    }
  };

  const handleMarkAppliedFromKit = async (jobId: string) => {
    await changeStatus(jobId, 'applied');
    setSelectedMatch((prev) =>
      prev && prev.job_id === jobId ? { ...prev, status: 'applied' } : prev,
    );
    setTrackerMatches((list) =>
      list.map((m) => (m.job_id === jobId ? { ...m, status: 'applied' } : m)),
    );
  };

  const hasActiveFilters =
    query.min_match > 0 ||
    query.remote_only ||
    query.regions.length > 0 ||
    query.job_types.length > 0 ||
    query.search.trim().length > 0 ||
    (activeTab === 'matches' && query.status !== 'all');

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen pb-16">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <BrandLogo />

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Next-scan countdown */}
            <div
              title="Automated scans run at 08:00, 14:00, and 20:00 (Asia/Karachi)"
              className="hidden items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-semibold text-neutral-700 sm:inline-flex dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
            >
              <Clock className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
              Next scan in {nextScanLabel}
            </div>

            <ThemeToggle />

            {/* Avatar menu */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white p-1 pr-2.5 text-sm font-medium text-neutral-700 transition hover:border-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
              >
                {user?.picture ? (
                  <img
                    src={user.picture}
                    alt={user.name}
                    className="h-7 w-7 rounded-md object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-neutral-900 text-xs font-bold text-white dark:bg-white dark:text-neutral-950">
                    {initials}
                  </span>
                )}
                <span className="hidden max-w-[110px] truncate text-xs font-semibold sm:inline">
                  {user?.name || 'Account'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-neutral-400" />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    role="menu"
                    className="absolute right-0 mt-2 w-56 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl dark:border-neutral-800 dark:bg-neutral-900"
                  >
                    <div className="border-b border-neutral-100 px-3 py-2 dark:border-neutral-800">
                      <p className="truncate text-xs font-bold text-neutral-900 dark:text-white">
                        {user?.name}
                      </p>
                      <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                        {user?.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenPreferences();
                      }}
                      className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
                    >
                      <User className="h-4 w-4 text-neutral-500" />
                      Profile &amp; CV
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenPreferences();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
                    >
                      <Sliders className="h-4 w-4 text-neutral-500" />
                      Preferences
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        logout();
                      }}
                      className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                    >
                      <LogOut className="h-4 w-4" />
                      Log out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6">
        {/* Mobile Next Scan Pill */}
        <div className="flex items-center justify-between sm:hidden">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-semibold text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
            <Clock className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
            Next scan in {nextScanLabel}
          </div>
        </div>

        {/* Stat Cards */}
        <section aria-label="Match statistics" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {isInitialLoading && !stats ? (
            <>
              <StatCardSkeleton />
              <StatCardSkeleton />
              <StatCardSkeleton />
              <StatCardSkeleton />
            </>
          ) : (
            <>
              <StatCard
                label="Total matches"
                value={stats?.total ?? 0}
                icon={Layers}
                accent="neutral"
                active={activeTab === 'matches' && query.min_match === 0 && query.status === 'all'}
                onClick={() => {
                  setActiveTab('matches');
                  updateQuery({ status: 'all', min_match: 0 });
                }}
              />
              <StatCard
                label="Strong (80%+)"
                value={stats?.strong ?? 0}
                icon={CheckCircle2}
                accent="emerald"
                active={activeTab === 'matches' && query.min_match === 80}
                onClick={() => {
                  setActiveTab('matches');
                  updateQuery({ status: 'all', min_match: 80 });
                }}
              />
              <StatCard
                label="Applied"
                value={stats?.by_status.applied ?? 0}
                icon={Send}
                accent="red"
                active={activeTab === 'matches' && query.status === 'applied'}
                onClick={() => {
                  setActiveTab('matches');
                  updateQuery({ status: 'applied', min_match: 0 });
                }}
              />
              <StatCard
                label="Interviews"
                value={stats?.by_status.interview ?? 0}
                icon={CalendarCheck2}
                accent="amber"
                active={activeTab === 'matches' && query.status === 'interview'}
                onClick={() => {
                  setActiveTab('matches');
                  updateQuery({ status: 'interview', min_match: 0 });
                }}
              />
            </>
          )}
        </section>

        {/* View Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Dashboard views"
            className="inline-flex rounded-lg border border-neutral-200 bg-white p-1 shadow-xs dark:border-neutral-800 dark:bg-neutral-900"
          >
            {(
              [
                { id: 'matches', label: 'Matches' },
                { id: 'tracker', label: 'Tracker' },
                {
                  id: 'skipped',
                  label: `Skipped${stats?.by_status.skipped ? ` (${stats.by_status.skipped})` : ''}`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={activeTab === tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`rounded-md px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
                  activeTab === tab.id
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                    : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab !== 'tracker' && (
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Showing <strong className="text-neutral-900 dark:text-white">{matches.length}</strong> of{' '}
              <strong className="text-neutral-900 dark:text-white">{total}</strong> jobs
              {isFetching && !isInitialLoading ? ' · Updating...' : ''}
            </p>
          )}
        </div>

        {/* Tab Content */}
        {activeTab === 'tracker' ? (
          trackerLoading ? (
            <TrackerSkeleton />
          ) : trackerError ? (
            <EmptyState
              variant="error"
              errorMessage={trackerError}
              onRetry={() => void fetchTracker()}
            />
          ) : (
            <Tracker
              matches={trackerMatches}
              onMoveStatus={handleTrackerMove}
              onOpenKit={handleOpenKit}
            />
          )
        ) : (
          <div className="space-y-5">
            <FilterBar
              query={query}
              onChange={updateQuery}
              onReset={() =>
                updateQuery({
                  ...DEFAULT_MATCHES_QUERY,
                  status: activeTab === 'skipped' ? 'skipped' : 'all',
                })
              }
              hideStatusSelect={activeTab === 'skipped'}
            />

            {/* Subtle shimmer indicator bar while re-querying without clearing cards */}
            {isFetching && !isInitialLoading && (
              <div className="h-1 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                <div className="h-full w-1/2 rounded-full bg-red-600 animate-shimmer" />
              </div>
            )}

            {isInitialLoading ? (
              <JobGridSkeleton count={6} />
            ) : error ? (
              <EmptyState
                variant="error"
                errorMessage={error}
                onRetry={refetch}
              />
            ) : matches.length === 0 ? (
              activeTab === 'skipped' ? (
                <EmptyState variant="empty-skipped" />
              ) : hasActiveFilters ? (
                <EmptyState
                  variant="no-filter-results"
                  onResetFilters={() => updateQuery(DEFAULT_MATCHES_QUERY)}
                />
              ) : (
                <EmptyState
                  variant="no-matches-yet"
                  nextScanLabel={nextScanLabel}
                />
              )
            ) : (
              <>
                <div
                  className={`grid grid-cols-1 gap-4 transition-opacity md:grid-cols-2 lg:grid-cols-3 ${
                    isFetching ? 'opacity-70' : 'opacity-100'
                  }`}
                >
                  <AnimatePresence mode="popLayout">
                    {matches.map((match, idx) => (
                      <JobCard
                        key={match.job_id}
                        match={match}
                        index={idx}
                        onOpenKit={handleOpenKit}
                        onUpdateStatus={changeStatus}
                      />
                    ))}
                  </AnimatePresence>
                </div>

                {hasMore && (
                  <div className="flex justify-center pt-4">
                    <button
                      type="button"
                      disabled={isLoadingMore}
                      onClick={loadMore}
                      className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 bg-white px-6 py-2.5 text-sm font-semibold text-neutral-800 shadow-xs transition hover:border-neutral-500 hover:text-neutral-950 disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                    >
                      <Briefcase className="h-4 w-4" />
                      {isLoadingMore ? 'Loading more...' : 'Load more matches'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </main>

      <KitDrawer
        match={selectedMatch}
        kitData={activeKit}
        isLoading={kitLoading}
        error={kitError}
        onClose={handleCloseKit}
        onRegenerate={(jobId) => void loadKit(jobId, true)}
        onMarkApplied={handleMarkAppliedFromKit}
      />
    </div>
  );
}
