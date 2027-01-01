'use client';

interface RankItLogoProps {
  variant?: 'compact' | 'hero';
  uppercase?: boolean;
  className?: string;
}

function RankItMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Crown */}
      <path
        d="M42 29L36 12L49 20L60 7L71 20L84 12L78 29H42Z"
        fill="#FBBF24"
        stroke="#B45309"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="36" cy="11" r="2.5" fill="#FDE68A" stroke="#B45309" strokeWidth="1.5" />
      <circle cx="60" cy="6" r="2.8" fill="#FDE68A" stroke="#B45309" strokeWidth="1.5" />
      <circle cx="84" cy="11" r="2.5" fill="#FDE68A" stroke="#B45309" strokeWidth="1.5" />
      <rect x="41" y="27" width="38" height="4" rx="2" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />

      {/* Card #1 (Gold) */}
      <rect x="8" y="31" width="104" height="25" rx="7" fill="#FCD34D" stroke="#B45309" strokeWidth="2.5" />
      <rect x="14" y="36" width="15" height="15" rx="4" fill="#D97706" />
      <text x="21.5" y="47.5" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900" fontFamily="system-ui, sans-serif">
        1
      </text>
      <path
        d="M31.5 46L32.8 48.6L35.6 49L33.6 51L34.1 53.8L31.5 52.5L28.9 53.8L29.4 51L27.4 49L30.2 48.6L31.5 46Z"
        fill="#FEF08A"
        stroke="#B45309"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <rect x="39" y="39" width="52" height="4.5" rx="2.25" fill="#FEF9C3" />
      <rect x="39" y="46.5" width="34" height="3.5" rx="1.75" fill="#D97706" opacity="0.65" />
      {/* Grip dots */}
      <circle cx="101" cy="39.5" r="1.3" fill="#B45309" opacity="0.65" />
      <circle cx="105.5" cy="39.5" r="1.3" fill="#B45309" opacity="0.65" />
      <circle cx="101" cy="43.5" r="1.3" fill="#B45309" opacity="0.65" />
      <circle cx="105.5" cy="43.5" r="1.3" fill="#B45309" opacity="0.65" />
      <circle cx="101" cy="47.5" r="1.3" fill="#B45309" opacity="0.65" />
      <circle cx="105.5" cy="47.5" r="1.3" fill="#B45309" opacity="0.65" />

      {/* Card #2 (Blue) */}
      <rect x="16" y="59" width="88" height="23" rx="6.5" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
      <rect x="22" y="63.5" width="14" height="14" rx="3.5" fill="#0284C7" />
      <text x="29" y="74.2" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="900" fontFamily="system-ui, sans-serif">
        2
      </text>
      <rect x="42" y="66" width="40" height="4" rx="2" fill="#E0F2FE" />
      <rect x="42" y="73" width="26" height="3" rx="1.5" fill="#0369A1" opacity="0.6" />
      <circle cx="94" cy="66.5" r="1.2" fill="#0369A1" opacity="0.65" />
      <circle cx="98" cy="66.5" r="1.2" fill="#0369A1" opacity="0.65" />
      <circle cx="94" cy="70.5" r="1.2" fill="#0369A1" opacity="0.65" />
      <circle cx="98" cy="70.5" r="1.2" fill="#0369A1" opacity="0.65" />
      <circle cx="94" cy="74.5" r="1.2" fill="#0369A1" opacity="0.65" />
      <circle cx="98" cy="74.5" r="1.2" fill="#0369A1" opacity="0.65" />

      {/* Card #3 (Coral) */}
      <rect x="16" y="85" width="88" height="23" rx="6.5" fill="#FB7185" stroke="#BE123C" strokeWidth="2.5" />
      <rect x="22" y="89.5" width="14" height="14" rx="3.5" fill="#E11D48" />
      <text x="29" y="100.2" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="900" fontFamily="system-ui, sans-serif">
        3
      </text>
      <rect x="42" y="92" width="40" height="4" rx="2" fill="#FFE4E6" />
      <rect x="42" y="99" width="26" height="3" rx="1.5" fill="#9F1239" opacity="0.6" />
      <circle cx="94" cy="92.5" r="1.2" fill="#9F1239" opacity="0.65" />
      <circle cx="98" cy="92.5" r="1.2" fill="#9F1239" opacity="0.65" />
      <circle cx="94" cy="96.5" r="1.2" fill="#9F1239" opacity="0.65" />
      <circle cx="98" cy="96.5" r="1.2" fill="#9F1239" opacity="0.65" />
      <circle cx="94" cy="100.5" r="1.2" fill="#9F1239" opacity="0.65" />
      <circle cx="98" cy="100.5" r="1.2" fill="#9F1239" opacity="0.65" />
    </svg>
  );
}

export function RankItLogo({
  variant = 'compact',
  uppercase = false,
  className = '',
}: RankItLogoProps) {
  const rankText = uppercase ? 'RANK' : 'Rank';
  const itText = uppercase ? '-IT' : '-it';

  if (variant === 'hero') {
    return (
      <div className={`inline-flex flex-col items-center ${className}`}>
        <RankItMark className="h-24 w-auto drop-shadow-md sm:h-28" />
        <div
          style={{ fontFamily: 'var(--t-font-display)' }}
          className="mt-1 text-3xl font-black tracking-tight sm:text-4xl"
        >
          <span style={{ color: 'var(--t-text)' }}>{rankText}</span>
          <span style={{ color: '#F97316' }}>{itText}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <RankItMark className="h-8 w-auto shrink-0 drop-shadow-sm sm:h-9" />
      <span
        style={{ fontFamily: 'var(--t-font-display)' }}
        className="truncate text-base font-black tracking-tight sm:text-lg"
      >
        <span style={{ color: 'var(--t-text)' }}>{rankText}</span>
        <span style={{ color: '#F97316' }}>{itText}</span>
      </span>
    </div>
  );
}
