interface BrandLogoProps {
  size?: 'sm' | 'md';
  showWordmark?: boolean;
}

export function BrandLogo({ size = 'md', showWordmark = true }: BrandLogoProps) {
  const iconSize = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Interlocking RoleFit diamond links mark */}
      <svg
        viewBox="0 0 48 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        {/* Left / Upper link (ink in light mode, white in dark mode) */}
        <path
          d="M21.5 6.5L10.5 17.5C9.4 18.6 9.4 20.4 10.5 21.5L17.5 28.5C18.6 29.6 20.4 29.6 21.5 28.5L26 24"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-neutral-900 dark:stroke-white"
        />
        <path
          d="M21.5 6.5L26.5 11.5"
          strokeWidth="4.5"
          strokeLinecap="round"
          className="stroke-neutral-900 dark:stroke-white"
        />

        {/* Right / Lower interlocked link (brand red) */}
        <path
          d="M26.5 31.5L37.5 20.5C38.6 19.4 38.6 17.6 37.5 16.5L30.5 9.5C29.4 8.4 27.6 8.4 26.5 9.5L22 14"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-red-600 dark:stroke-red-500"
        />
        <path
          d="M26.5 31.5L21.5 26.5"
          strokeWidth="4.5"
          strokeLinecap="round"
          className="stroke-red-600 dark:stroke-red-500"
        />
      </svg>

      {showWordmark && (
        <span
          className={`${textSize} font-extrabold tracking-tight text-neutral-900 dark:text-white`}
        >
          Role<span className="text-red-600 dark:text-red-500">Fit</span>
        </span>
      )}
    </div>
  );
}
