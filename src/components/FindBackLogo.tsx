interface FindBackLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export function FindBackLogo({ size = 'md' }: FindBackLogoProps) {
  const iconBox =
    size === 'sm'
      ? 'h-7 w-7 rounded-lg'
      : size === 'lg'
      ? 'h-10 w-10 rounded-xl'
      : 'h-8 w-8 rounded-xl';
  const textSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <span
        className={`relative flex ${iconBox} items-center justify-center overflow-hidden bg-gradient-to-br from-sky-500 via-blue-600 to-teal-500 shadow-sm shadow-sky-600/25 ring-1 ring-white/60`}
      >
        {/* Subtle glossy liquid highlight on top half */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent"
        />

        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="relative h-[68%] w-[68%] text-white"
        >
          {/* Uppercase F */}
          <path
            d="M6.5 23V9h7.5M6.5 15.8h5.8"
            stroke="currentColor"
            strokeWidth="2.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Uppercase B */}
          <path
            d="M17.2 23V9h4.6a3.4 3.4 0 0 1 0 6.8h-4.6m0 0h5a3.6 3.6 0 0 1 0 7.2h-5"
            stroke="currentColor"
            strokeWidth="2.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      <span className={`font-display ${textSize} font-extrabold tracking-tight text-slate-900`}>
        Find
        <span className="bg-gradient-to-r from-sky-600 to-teal-600 bg-clip-text text-transparent">
          Back
        </span>
      </span>
    </span>
  );
}
