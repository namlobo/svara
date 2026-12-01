interface SvaraLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export function SvaraLogo({ size = 'md', showTagline = false }: SvaraLogoProps) {
  const iconBox =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5">
      <div
        className={`${iconBox} flex items-center justify-center rounded-xl bg-indigo-950 text-white shadow-sm`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 28 28"
          className="h-5 w-5"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="4" y="10" width="2.6" height="8" rx="1.3" fill="#93C5FD" />
          <rect x="8.8" y="6" width="2.6" height="16" rx="1.3" fill="#FFFFFF" />
          <rect x="13.6" y="4" width="2.8" height="20" rx="1.4" fill="#60A5FA" />
          <rect x="18.6" y="7" width="2.6" height="14" rx="1.3" fill="#FFFFFF" />
          <rect x="23.4" y="10.5" width="2.6" height="7" rx="1.3" fill="#93C5FD" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${textSize} font-bold tracking-tight text-indigo-950`}
        >
          SVARA
        </span>
        {showTagline && (
          <span className="mt-0.5 text-[11px] font-medium text-slate-500">
            Your voice, shaping your city.
          </span>
        )}
      </div>
    </div>
  );
}
