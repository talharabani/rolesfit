import { useCallback, useRef, useState } from 'react';
import { toast } from 'sonner';
import { AuthExpiredError, applyKit } from '../api';
import { useAuth } from '../auth';
import type { ApplyKitResponse } from '../types';

const KIT_STORAGE_PREFIX = 'jobmatch_kit_';

function readCachedKit(jobId: string): ApplyKitResponse | null {
  try {
    const raw = sessionStorage.getItem(`${KIT_STORAGE_PREFIX}${jobId}`);
    if (!raw) return null;
    return JSON.parse(raw) as ApplyKitResponse;
  } catch {
    return null;
  }
}

function writeCachedKit(jobId: string, data: ApplyKitResponse) {
  try {
    sessionStorage.setItem(`${KIT_STORAGE_PREFIX}${jobId}`, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function useKit(onKitGenerated?: (jobId: string) => void) {
  const { handleAuthExpired } = useAuth();
  const memoryCache = useRef<Map<string, ApplyKitResponse>>(new Map());
  const [activeKit, setActiveKit] = useState<ApplyKitResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadKit = useCallback(
    async (jobId: string, forceRegenerate = false) => {
      setError(null);

      if (!forceRegenerate) {
        const mem = memoryCache.current.get(jobId);
        if (mem) {
          setActiveKit(mem);
          return;
        }
        const stored = readCachedKit(jobId);
        if (stored) {
          memoryCache.current.set(jobId, stored);
          setActiveKit(stored);
          return;
        }
      }

      setIsLoading(true);
      if (forceRegenerate) {
        setActiveKit(null);
      }

      try {
        const res = await applyKit(jobId);
        memoryCache.current.set(jobId, res);
        writeCachedKit(jobId, res);
        setActiveKit(res);
        onKitGenerated?.(jobId);
        if (forceRegenerate) {
          toast.success('Apply Kit regenerated');
        }
      } catch (err) {
        if (err instanceof AuthExpiredError) {
          handleAuthExpired(err.message);
          return;
        }
        const msg =
          err instanceof Error
            ? err.message
            : 'Could not generate Apply Kit. Please try again.';
        setError(msg);
        toast.error(msg);
      } finally {
        setIsLoading(false);
      }
    },
    [handleAuthExpired, onKitGenerated],
  );

  const clearActiveKit = useCallback(() => {
    setActiveKit(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    activeKit,
    isLoading,
    error,
    loadKit,
    clearActiveKit,
  };
}
