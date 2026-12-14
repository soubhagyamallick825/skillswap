interface SkillSwapLogoProps {
  className?: string;
}

export function SkillSwapLogo({ className = 'h-9 w-9' }: SkillSwapLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ss-badge" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06B6D4" />
          <stop offset="52%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#84CC16" />
        </linearGradient>
        <linearGradient id="ss-shine" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Vibrant gradient squircle */}
      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#ss-badge)" />
      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#ss-shine)" />

      {/* Bold interlocking two-way SkillSwap S-ribbon */}
      <path
        d="M44 21C44 16.5 39.5 14 33 14C25.5 14 20 17.5 20 22.5C20 27.5 25.5 29.5 32 31.5C38.5 33.5 44 35.5 44 41.5C44 46.5 38.5 50 31 50C24.5 50 20 47.5 20 43"
        stroke="#090D16"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M44 21C44 16.5 39.5 14 33 14C25.5 14 20 17.5 20 22.5C20 27.5 25.5 29.5 32 31.5C38.5 33.5 44 35.5 44 41.5C44 46.5 38.5 50 31 50C24.5 50 20 47.5 20 43"
        stroke="#FFFFFF"
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* Exchange accent dots */}
      <circle cx="44" cy="21" r="3.2" fill="#A3E635" stroke="#090D16" strokeWidth="1.5" />
      <circle cx="20" cy="43" r="3.2" fill="#22D3EE" stroke="#090D16" strokeWidth="1.5" />
    </svg>
  );
}
