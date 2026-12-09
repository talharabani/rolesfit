import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { AuthExpiredError, getMatches, updateStatus } from '../api';
import { useAuth } from '../auth';
import type { JobStatus, Match, MatchesQuery, Stats } from '../types';

export const DEFAULT_MATCHES_QUERY: MatchesQuery = {
  min_match: 0,
  status: 'all',
  regions: [],
  remote_only: false,
  job_types: [],
  search: '',
  sort: 'match',
  limit: 24,
  offset: 0,
};

export function useMatches(initialQuery: MatchesQuery = DEFAULT_MATCHES_QUERY) {
  const { handleAuthExpired } = useAuth();
  const [query, setQuery] = useState<MatchesQuery>(initialQuery);
  const [matches, setMatches] = useState<Match[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [total, setTotal] = useState(0);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestSeq = useRef(0);

  const fetchMatches = useCallback(
    async (targetQuery: MatchesQuery, append = false) => {
      const seq = ++requestSeq.current;
      if (append) {
        setIsLoadingMore(true);
      } else {
        setIsFetching(true);
      }
      setError(null);

      try {
        const res = await getMatches(targetQuery);
        if (seq !== requestSeq.current) return;
        setMatches((prev) => (append ? [...prev, ...res.matches] : res.matches));
        setStats(res.stats);
        setTotal(res.total);
      } catch (err) {
        if (seq !== requestSeq.current) return;
        if (err instanceof AuthExpiredError) {
          handleAuthExpired(err.message);
          return;
        }
        const msg =
          err instanceof Error ? err.message : 'Failed to load job matches.';
        setError(msg);
      } finally {
        if (seq === requestSeq.current) {
          setIsInitialLoading(false);
          setIsFetching(false);
          setIsLoadingMore(false);
        }
      }
    },
    [handleAuthExpired],
  );

  // Debounce 300ms when query changes (skip debounce for offset > 0 pagination)
  useEffect(() => {
    if (query.offset > 0) {
      void fetchMatches(query, true);
      return;
    }

    const timer = window.setTimeout(() => {
      void fetchMatches(query, false);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [query, fetchMatches]);

  const updateQuery = useCallback(
    (updater: Partial<MatchesQuery> | ((prev: MatchesQuery) => MatchesQuery)) => {
      setQuery((prev) => {
        const next =
          typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
        return { ...next, offset: 0 };
      });
    },
    [],
  );

  const loadMore = useCallback(() => {
    setQuery((prev) => ({
      ...prev,
      offset: matches.length,
    }));
  }, [matches.length]);

  const refetch = useCallback(() => {
    void fetchMatches({ ...query, offset: 0 }, false);
  }, [fetchMatches, query]);

  const changeStatus = useCallback(
    async (jobId: string, nextStatus: JobStatus) => {
      const target = matches.find((m) => m.job_id === jobId);
      if (!target) return;
      const previousStatus = target.status;

      // Optimistic update
      setMatches((prev) => {
        const updated = prev.map((m) =>
          m.job_id === jobId ? { ...m, status: nextStatus } : m,
        );
        // Hide skipped items immediately when viewing 'all'
        if (query.status === 'all' && nextStatus === 'skipped') {
          return updated.filter((m) => m.job_id !== jobId);
        }
        // Hide items that no longer match an explicit status filter
        if (query.status !== 'all' && nextStatus !== query.status) {
          return updated.filter((m) => m.job_id !== jobId);
        }
        return updated;
      });

      setStats((prev) => {
        if (!prev) return prev;
        const nextByStatus = { ...prev.by_status };
        nextByStatus[previousStatus] = Math.max(0, (nextByStatus[previousStatus] ?? 0) - 1);
        nextByStatus[nextStatus] = (nextByStatus[nextStatus] ?? 0) + 1;
        return { ...prev, by_status: nextByStatus };
      });

      try {
        await updateStatus(jobId, nextStatus);

        if (nextStatus === 'skipped') {
          toast('Job skipped', {
            description: `${target.title} moved to Skipped.`,
            action: {
              label: 'Undo',
              onClick: () => {
                void updateStatus(jobId, previousStatus)
                  .then(() => {
                    toast.success('Restored job to your matches');
                    refetch();
                  })
                  .catch(() => {
                    toast.error('Could not undo skip.');
                  });
              },
            },
          });
        } else if (nextStatus === 'saved') {
          toast.success('Saved to your tracker');
        } else if (nextStatus === 'applied') {
          toast.success('Marked as Applied!');
        }
      } catch (err) {
        if (err instanceof AuthExpiredError) {
          handleAuthExpired(err.message);
          return;
        }
        // Rollback optimistic update
        refetch();
        toast.error(
          err instanceof Error ? err.message : 'Failed to update job status.',
        );
      }
    },
    [matches, query.status, handleAuthExpired, refetch],
  );

  const markHasKit = useCallback((jobId: string) => {
    setMatches((prev) =>
      prev.map((m) => (m.job_id === jobId ? { ...m, has_kit: true } : m)),
    );
  }, []);

  return {
    query,
    updateQuery,
    matches,
    stats,
    total,
    hasMore: matches.length < total,
    isInitialLoading,
    isFetching,
    isLoadingMore,
    error,
    loadMore,
    refetch,
    changeStatus,
    markHasKit,
  };
}
