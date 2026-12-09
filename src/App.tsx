import { useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './auth';
import { Dashboard } from './pages/Dashboard';
import { Landing } from './pages/Landing';
import { Onboarding } from './pages/Onboarding';
import { Preferences } from './pages/Preferences';

function EditorialBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 bg-[#F7F7F5] bg-editorial-grid dark:bg-[#111215]"
    />
  );
}

function AppContent() {
  const { isAuthenticated, isInitializing, me } = useAuth();
  const [view, setView] = useState<'dashboard' | 'preferences'>('dashboard');
  const [onboardingDismissed, setOnboardingDismissed] = useState(false);

  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md space-y-4 rounded-xl border border-neutral-200 bg-white p-8 text-center shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
          <div className="mx-auto h-10 w-10 rounded-lg animate-shimmer" />
          <div className="mx-auto h-4 w-48 rounded-md animate-shimmer" />
          <div className="mx-auto h-3 w-32 rounded-md animate-shimmer" />
        </div>
      </div>
    );
  }

  let screenKey = 'landing';
  let content: React.ReactNode = <Landing />;

  if (isAuthenticated && me) {
    if (!me.has_profile && !onboardingDismissed) {
      screenKey = 'onboarding';
      content = (
        <Onboarding
          onContinueToDashboard={() => {
            setOnboardingDismissed(true);
            setView('dashboard');
          }}
        />
      );
    } else if (view === 'preferences') {
      screenKey = 'preferences';
      content = <Preferences onBack={() => setView('dashboard')} />;
    } else {
      screenKey = 'dashboard';
      content = <Dashboard onOpenPreferences={() => setView('preferences')} />;
    }
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={screenKey}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.2 }}
      >
        {content}
      </motion.div>
    </AnimatePresence>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <EditorialBackdrop />
        <AppContent />
        <Toaster position="bottom-right" richColors closeButton />
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
