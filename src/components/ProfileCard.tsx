import { motion } from 'framer-motion';
import { Briefcase, GraduationCap, MapPin, Upload } from 'lucide-react';
import type { Profile } from '../types';

interface ProfileCardProps {
  profile: Profile;
  onUploadNew?: () => void;
}

export function ProfileCard({ profile, onUploadNew }: ProfileCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-neutral-200 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h3 className="text-xl font-bold text-neutral-900 dark:text-white">
            {profile.full_name || 'Candidate Profile'}
          </h3>
          <p className="mt-1 text-sm font-medium text-red-600 dark:text-red-400">
            {profile.headline}
          </p>
        </div>
        {onUploadNew && (
          <button
            type="button"
            onClick={onUploadNew}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-700 transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:border-neutral-500"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload a new CV
          </button>
        )}
      </div>

      {profile.summary && (
        <p className="mt-4 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
          {profile.summary}
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-2.5 text-xs text-neutral-600 dark:text-neutral-400">
        {profile.location && (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-neutral-100 px-2.5 py-1 dark:bg-neutral-800">
            <MapPin className="h-3.5 w-3.5 text-neutral-500" />
            {profile.location}
          </span>
        )}
        <span className="inline-flex items-center gap-1.5 rounded-md bg-neutral-100 px-2.5 py-1 capitalize dark:bg-neutral-800">
          <Briefcase className="h-3.5 w-3.5 text-neutral-500" />
          {profile.seniority} · {profile.years_experience} yrs exp
        </span>
        {profile.education && (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-neutral-100 px-2.5 py-1 dark:bg-neutral-800">
            <GraduationCap className="h-3.5 w-3.5 text-neutral-500" />
            {profile.education}
          </span>
        )}
      </div>

      {profile.target_roles.length > 0 && (
        <div className="mt-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Target Roles
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {profile.target_roles.map((role) => (
              <span
                key={role}
                className="rounded-md border border-neutral-300 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-800 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
              >
                {role}
              </span>
            ))}
          </div>
        </div>
      )}

      {profile.skills.length > 0 && (
        <div className="mt-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Extracted Skills
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {profile.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800/80 dark:text-neutral-200"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
