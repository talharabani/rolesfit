import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface MatchRingProps {
  percent: number;
  size?: 'sm' | 'md' | 'lg';
}

const SIZES = {
  sm: { px: 44, stroke: 3.5, text: 'text-xs' },
  md: { px: 56, stroke: 4.5, text: 'text-sm' },
  lg: { px: 70, stroke: 5, text: 'text-base' },
};

function getColors(percent: number) {
  if (percent >= 80) {
    return {
      stroke: 'stroke-emerald-600 dark:stroke-emerald-400',
      text: 'text-emerald-700 dark:text-emerald-400',
      track: 'stroke-neutral-200 dark:stroke-neutral-800',
    };
  }
  if (percent >= 60) {
    return {
      stroke: 'stroke-amber-600 dark:stroke-amber-400',
      text: 'text-amber-700 dark:text-amber-400',
      track: 'stroke-neutral-200 dark:stroke-neutral-800',
    };
  }
  return {
    stroke: 'stroke-red-600 dark:stroke-red-400',
    text: 'text-neutral-700 dark:text-neutral-300',
    track: 'stroke-neutral-200 dark:stroke-neutral-800',
  };
}

export function MatchRing({ percent, size = 'md' }: MatchRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const prefersReduced = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(prefersReduced ? clamped : 0);

  const { px, stroke, text } = SIZES[size];
  const radius = (px - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const colors = getColors(clamped);

  useEffect(() => {
    if (prefersReduced) {
      setDisplayValue(clamped);
      return;
    }

    let rafId = 0;
    const duration = 700;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(eased * clamped));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [clamped, prefersReduced]);

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: px, height: px }}
      role="img"
      aria-label={`${clamped}% match`}
    >
      <svg width={px} height={px} className="-rotate-90">
        <circle
          cx={px / 2}
          cy={px / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className={colors.track}
        />
        <motion.circle
          cx={px / 2}
          cy={px / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: prefersReduced ? offset : circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: prefersReduced ? 0 : 0.75, ease: 'easeOut' }}
          className={colors.stroke}
        />
      </svg>
      <span className={`absolute font-bold tabular-nums ${text} ${colors.text}`}>
        {displayValue}%
      </span>
    </div>
  );
}
