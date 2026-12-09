import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  active?: boolean;
  accent?: 'neutral' | 'emerald' | 'red' | 'amber';
  onClick?: () => void;
}

const ACCENTS = {
  neutral: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  red: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
};

export function StatCard({
  label,
  value,
  icon: Icon,
  active = false,
  accent = 'neutral',
  onClick,
}: StatCardProps) {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(prefersReduced ? value : 0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    const startVal = 0;
    const duration = 550;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(startVal + eased * (value - startVal)));
      if (p < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, prefersReduced]);

  return (
    <motion.button
      type="button"
      whileHover={prefersReduced ? undefined : { y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`group flex w-full items-center justify-between rounded-xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${
        active
          ? 'border-neutral-900 bg-white shadow-sm ring-1 ring-neutral-900 dark:border-white dark:bg-neutral-900 dark:ring-white'
          : 'border-neutral-200 bg-white hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-600'
      }`}
    >
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          {label}
        </p>
        <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900 dark:text-white">
          {display}
        </p>
      </div>
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-lg ${ACCENTS[accent]}`}
      >
        <Icon className="h-5 w-5" />
      </div>
    </motion.button>
  );
}
