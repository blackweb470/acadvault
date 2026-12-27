import { cn } from '@/lib/utils';

interface AcadVaultLogoProps {
  variant?: 'full' | 'mark';
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
  className?: string;
}

export function AcadVaultLogo({
  variant = 'full',
  size = 'md',
  subtitle = 'Computer Science Dept.',
  className,
}: AcadVaultLogoProps) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const titleSize = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-[15px]';

  const mark = (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(iconSize, 'shrink-0 drop-shadow-xs')}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="acadvault-bg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="55%" stopColor="#3730A3" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id="acadvault-shield" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#C7D2FE" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#acadvault-bg)" />
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="15"
        stroke="white"
        strokeOpacity="0.18"
        strokeWidth="1.5"
      />
      {/* Academic Vault Shield */}
      <path
        d="M32 12L48 18.5V31.5C48 41.8 41.2 49.4 32 52.5C22.8 49.4 16 41.8 16 31.5V18.5L32 12Z"
        fill="white"
        fillOpacity="0.12"
        stroke="url(#acadvault-shield)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Stylized 'A' apex */}
      <path
        d="M23.5 40L32 20.5L40.5 40"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Vault crossbar & verified emerald keystone */}
      <path d="M26.5 34.5H37.5" stroke="#A5B4FC" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="32" cy="27.5" r="2.2" fill="#34D399" />
    </svg>
  );

  if (variant === 'mark') return mark;

  return (
    <div className={cn('inline-flex items-center gap-3', className)}>
      {mark}
      <div className="leading-tight">
        <div className="flex items-center gap-1">
          <span className={cn('font-display font-extrabold tracking-tight text-slate-900', titleSize)}>
            Acad<span className="text-indigo-600">Vault</span>
          </span>
        </div>
        {subtitle && (
          <p className="text-[11px] font-medium text-slate-400">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
