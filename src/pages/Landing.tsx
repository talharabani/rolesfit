import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Kanban,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { useAuth } from '../auth';
import { BrandLogo } from '../components/BrandLogo';
import { ThemeToggle } from '../components/ThemeToggle';
import { config } from '../config';

const FLOATING_CARDS = [
  {
    title: 'Senior Product Engineer',
    company: 'LinearFlow',
    match: 94,
    badge: 'Remote · USD 150k',
    pos: 'top-28 left-[3%] hidden xl:block',
    delay: 0,
  },
  {
    title: 'Staff Frontend Engineer',
    company: 'SynthLab',
    match: 89,
    badge: 'Worldwide · Full-time',
    pos: 'top-48 right-[4%] hidden xl:block',
    delay: 0.6,
  },
  {
    title: 'Design Systems Architect',
    company: 'NordicCloud',
    match: 82,
    badge: 'Europe · Remote',
    pos: 'bottom-20 left-[6%] hidden xl:block',
    delay: 1.2,
  },
];

export function Landing() {
  const { loginDemo, renderGoogleButton, authError } = useAuth();
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (!config.useMock && googleBtnRef.current) {
      renderGoogleButton(googleBtnRef.current);
    }
  }, [renderGoogleButton]);

  const handleDemoLogin = async () => {
    if (signingIn) return;
    setSigningIn(true);
    try {
      await loginDemo();
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Top Bar */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between border-b border-neutral-200/80 px-4 py-4 sm:px-6 dark:border-neutral-800/80">
        <BrandLogo />
        <div className="flex items-center gap-3">
          <span className="hidden text-xs font-medium tracking-wide text-neutral-500 uppercase sm:inline dark:text-neutral-400">
            Search · Match · Track
          </span>
          <ThemeToggle />
        </div>
      </header>

      {/* Subtle Floating Job Previews on Desktop */}
      {FLOATING_CARDS.map((card) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 14 }}
          animate={
            prefersReduced
              ? { opacity: 0.9, y: 0 }
              : {
                  opacity: 0.95,
                  y: [0, -8, 0],
                }
          }
          transition={
            prefersReduced
              ? { duration: 0.3 }
              : {
                  y: {
                    repeat: Infinity,
                    duration: 5.5 + card.delay,
                    ease: 'easeInOut',
                  },
                  opacity: { duration: 0.6, delay: card.delay * 0.25 },
                }
          }
          aria-hidden="true"
          className={`pointer-events-none absolute z-0 w-64 rounded-xl border border-neutral-200 bg-white p-4 shadow-md dark:border-neutral-800 dark:bg-neutral-900 ${card.pos}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
              {card.match}% match
            </span>
            <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
              Kit ready
            </span>
          </div>
          <p className="mt-2 truncate text-sm font-bold text-neutral-900 dark:text-white">
            {card.title}
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">{card.company}</p>
          <p className="mt-2 text-[11px] font-medium text-neutral-600 dark:text-neutral-300">
            {card.badge}
          </p>
        </motion.div>
      ))}

      {/* Hero */}
      <main className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-4 pt-12 pb-20 text-center sm:px-6 sm:pt-20">
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
          Curated Roles · Application Workspace
        </motion.div>

        <motion.h1
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="mt-6 text-4xl font-extrabold tracking-tight text-neutral-950 sm:text-6xl dark:text-white"
        >
          Jobs that{' '}
          <span className="text-red-600 dark:text-red-500">actually match</span>{' '}
          you.
        </motion.h1>

        <motion.p
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.16 }}
          className="mt-5 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg dark:text-neutral-300"
        >
          Upload your resume once. Get ranked job matches three times a day with clear fit scores, requirement gaps, and tailored application kits.
        </motion.p>

        {/* Auth Error Banner */}
        {authError && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
            className="mt-6 flex items-center gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{authError}</span>
          </motion.div>
        )}

        {/* Sign-in CTA */}
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.24 }}
          className="mt-8 flex flex-col items-center gap-3"
        >
          {config.useMock ? (
            <motion.button
              type="button"
              whileHover={prefersReduced ? undefined : { scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              disabled={signingIn}
              onClick={() => void handleDemoLogin()}
              className="inline-flex items-center gap-2.5 rounded-full bg-neutral-900 px-7 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 disabled:opacity-60 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              {signingIn ? 'Signing in...' : 'Continue as demo user'}
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          ) : (
            <div className="flex min-h-[44px] items-center justify-center">
              <div ref={googleBtnRef} />
            </div>
          )}

          <p className="inline-flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            We read your CV only to match jobs.
          </p>
        </motion.div>

        {/* 3 Feature Points */}
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.32 }}
          className="mt-14 grid w-full grid-cols-1 gap-4 text-left sm:grid-cols-3"
        >
          {[
            {
              icon: Target,
              title: 'Transparent fit scores',
              desc: 'See match percentages, missing skills, and potential red flags before you spend time applying.',
            },
            {
              icon: FileText,
              title: 'Ready-to-send Apply Kits',
              desc: 'Get a tailored cover letter, resume highlights, and interview answers for any role.',
            },
            {
              icon: Kanban,
              title: 'Organized Pipeline',
              desc: 'Track every application from Saved to Applied and Interview in one clean board.',
            },
          ].map((feat) => (
            <div
              key={feat.title}
              className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs dark:border-neutral-800 dark:bg-neutral-900"
            >
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white">
                <feat.icon className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
                {feat.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                {feat.desc}
              </p>
            </div>
          ))}
        </motion.div>

        {/* Bottom trust line */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-neutral-200/80 pt-6 text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Remote, US, EU &amp; India boards
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            3 automated scans daily
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Direct employer application links
          </span>
        </div>
      </main>
    </div>
  );
}
