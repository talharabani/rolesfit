import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  UploadCloud,
} from 'lucide-react';
import { MAX_CV_SIZE_BYTES } from '../config';

const PROCESSING_STEPS = [
  'Uploading resume',
  'Extracting work history',
  'Indexing skills & roles',
  'Done',
] as const;

interface DropzoneProps {
  onUploadFile: (file: File) => Promise<void>;
  onUploadText: (text: string) => Promise<void>;
  isProcessing: boolean;
  error: string | null;
  onClearError?: () => void;
}

export function Dropzone({
  onUploadFile,
  onUploadText,
  isProcessing,
  error,
  onClearError,
}: DropzoneProps) {
  const [mode, setMode] = useState<'pdf' | 'text'>('pdf');
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [cvText, setCvText] = useState('');
  const [stepIndex, setStepIndex] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const wasProcessing = useRef(false);

  useEffect(() => {
    if (isProcessing) {
      wasProcessing.current = true;
      setShowSuccess(false);
      setStepIndex(0);

      const t1 = window.setTimeout(() => setStepIndex(1), 1600);
      const t2 = window.setTimeout(() => setStepIndex(2), 5500);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    if (wasProcessing.current && !error) {
      setStepIndex(3);
      setShowSuccess(true);
    }
    wasProcessing.current = false;
  }, [isProcessing, error]);

  const validateAndUpload = useCallback(
    async (file: File) => {
      setValidationError(null);
      onClearError?.();

      const isPdf =
        file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      if (!isPdf) {
        setValidationError('Please upload a PDF file (.pdf).');
        return;
      }
      if (file.size > MAX_CV_SIZE_BYTES) {
        setValidationError('File is too large. Maximum allowed size is 5 MB.');
        return;
      }
      if (file.size === 0) {
        setValidationError('The selected file appears to be empty.');
        return;
      }

      await onUploadFile(file);
    },
    [onUploadFile, onClearError],
  );

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (isProcessing) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void validateAndUpload(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void validateAndUpload(file);
    }
    e.target.value = '';
  };

  const handleTextSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    onClearError?.();
    const trimmed = cvText.trim();
    if (trimmed.length < 40) {
      setValidationError('Please paste at least a few lines of your CV (40+ characters).');
      return;
    }
    await onUploadText(trimmed);
  };

  const activeError = validationError || error;

  if (isProcessing || showSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-xl border border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
      >
        <div className="mx-auto max-w-sm text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950">
            {showSuccess ? (
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              >
                <CheckCircle2 className="h-8 w-8 text-emerald-600" />
              </motion.div>
            ) : (
              <Loader2 className="h-7 w-7 animate-spin text-red-600 dark:text-red-400" />
            )}
          </div>

          <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
            {showSuccess ? 'Profile ready' : 'Processing your resume...'}
          </h3>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            This usually takes 10–40 seconds while we index your skills and experience.
          </p>

          <div className="mt-6 space-y-2.5 text-left">
            {PROCESSING_STEPS.map((label, idx) => {
              const isDone = showSuccess || idx < stepIndex;
              const isCurrent = !showSuccess && idx === stepIndex;
              return (
                <motion.div
                  key={label}
                  initial={{ opacity: 0.45 }}
                  animate={{ opacity: isDone || isCurrent ? 1 : 0.45 }}
                  className={`flex items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition ${
                    isCurrent
                      ? 'border-neutral-900 bg-neutral-50 font-medium text-neutral-900 dark:border-white dark:bg-neutral-800 dark:text-white'
                      : isDone
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300'
                        : 'border-neutral-200 bg-white text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  ) : isCurrent ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin text-red-600" />
                  ) : (
                    <span className="h-4 w-4 shrink-0 rounded-full border border-neutral-300 dark:border-neutral-600" />
                  )}
                  <span>{label}</span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-1 dark:border-neutral-800 dark:bg-neutral-900">
          <button
            type="button"
            onClick={() => {
              setMode('pdf');
              setValidationError(null);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'pdf'
                ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            Upload PDF
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('text');
              setValidationError(null);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'text'
                ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            Paste CV text instead
          </button>
        </div>
        <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
          PDF up to 5 MB
        </span>
      </div>

      <AnimatePresence mode="wait">
        {mode === 'pdf' ? (
          <motion.div
            key="pdf-mode"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
          >
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              role="button"
              tabIndex={0}
              aria-label="Upload your CV PDF"
              className={`group flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${
                isDragging
                  ? 'border-red-600 bg-red-50/60 dark:bg-red-500/10'
                  : 'border-neutral-300 bg-white hover:border-neutral-500 dark:border-neutral-700 dark:bg-neutral-900 dark:hover:border-neutral-500'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-800 transition group-hover:scale-105 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="text-base font-bold text-neutral-900 dark:text-white">
                Drop your resume PDF here, or click to browse
              </p>
              <p className="mt-1.5 text-sm text-neutral-500 dark:text-neutral-400">
                We read your CV only to match roles and prepare your application kit.
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="text-mode"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            onSubmit={handleTextSubmit}
            className="space-y-3 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs dark:border-neutral-800 dark:bg-neutral-900"
          >
            <label
              htmlFor="cv-text-area"
              className="flex items-center gap-2 text-sm font-semibold text-neutral-800 dark:text-neutral-200"
            >
              <FileText className="h-4 w-4 text-red-600 dark:text-red-400" />
              Paste your resume / CV text
            </label>
            <textarea
              id="cv-text-area"
              rows={7}
              value={cvText}
              onChange={(e) => setCvText(e.target.value)}
              placeholder="Paste your work experience, skills, education, and summary here..."
              className="w-full rounded-lg border border-neutral-200 bg-neutral-50/50 p-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isProcessing}
                className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
              >
                Save & Build Profile
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {activeError && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <div className="flex-1">
            <p className="font-medium">{activeError}</p>
            {mode === 'pdf' && (
              <button
                type="button"
                onClick={() => {
                  setMode('text');
                  setValidationError(null);
                }}
                className="mt-1 text-xs font-semibold underline hover:no-underline"
              >
                Switch to paste CV text instead →
              </button>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
