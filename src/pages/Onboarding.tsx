import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { AuthExpiredError, saveProfileFile, saveProfileText } from '../api';
import { useAuth } from '../auth';
import { BrandLogo } from '../components/BrandLogo';
import { Dropzone } from '../components/Dropzone';
import { ProfileCard } from '../components/ProfileCard';
import { ThemeToggle } from '../components/ThemeToggle';
import type { Profile } from '../types';

interface OnboardingProps {
  onContinueToDashboard: () => void;
}

export function Onboarding({ onContinueToDashboard }: OnboardingProps) {
  const { user, me, setProfile, logout, handleAuthExpired } = useAuth();
  const [uploadedProfile, setUploadedProfile] = useState<Profile | null>(
    me?.profile ?? null,
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUploadFile = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    try {
      const res = await saveProfileFile(file);
      setProfile(res.profile);
      setUploadedProfile(res.profile);
      toast.success('Resume processed. Review your profile below.');
    } catch (err) {
      if (err instanceof AuthExpiredError) {
        handleAuthExpired(err.message);
        return;
      }
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not process your CV. Try pasting your CV text instead.';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUploadText = async (text: string) => {
    setIsProcessing(true);
    setError(null);
    try {
      const res = await saveProfileText(text);
      setProfile(res.profile);
      setUploadedProfile(res.profile);
      toast.success('Resume text processed. Review your profile below.');
    } catch (err) {
      if (err instanceof AuthExpiredError) {
        handleAuthExpired(err.message);
        return;
      }
      const msg =
        err instanceof Error ? err.message : 'Could not parse your CV text.';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="mx-auto flex max-w-4xl items-center justify-between border-b border-neutral-200/80 px-4 py-4 sm:px-6 dark:border-neutral-800">
        <BrandLogo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 hover:border-neutral-400 hover:text-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            Log out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
            Welcome{user?.name ? `, ${user.name}` : ''}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-neutral-900 sm:text-4xl dark:text-white">
            {uploadedProfile ? 'Review your candidate profile' : 'Upload your resume'}
          </h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            {uploadedProfile
              ? 'We extracted your skills and target roles. You can replace your resume anytime.'
              : 'Drop your PDF resume or paste your CV text to start matching with relevant roles.'}
          </p>
        </motion.div>

        {uploadedProfile ? (
          <div className="space-y-6">
            <ProfileCard
              profile={uploadedProfile}
              onUploadNew={() => {
                setUploadedProfile(null);
                setError(null);
              }}
            />

            <div className="flex justify-end">
              <motion.button
                type="button"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={onContinueToDashboard}
                className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
              >
                Find my matches
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </div>
          </div>
        ) : (
          <Dropzone
            onUploadFile={handleUploadFile}
            onUploadText={handleUploadText}
            isProcessing={isProcessing}
            error={error}
            onClearError={() => setError(null)}
          />
        )}
      </main>
    </div>
  );
}
