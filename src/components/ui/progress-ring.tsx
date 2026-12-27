interface ProgressRingProps {
  value: number; // 0 to 100
  size?: number;
  strokeWidth?: number;
  trackClassName?: string;
  indicatorClassName?: string;
  label?: string;
  sublabel?: string;
  labelClassName?: string;
  sublabelClassName?: string;
}

export function ProgressRing({
  value,
  size = 120,
  strokeWidth = 10,
  trackClassName = 'stroke-slate-100',
  indicatorClassName = 'stroke-indigo-600',
  label,
  sublabel,
  labelClassName = 'text-slate-900',
  sublabelClassName = 'text-slate-500',
}: ProgressRingProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 transform">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className={trackClassName}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`${indicatorClassName} transition-all duration-700 ease-out`}
        />
      </svg>
      {(label || sublabel) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          {label && (
            <span className={`font-display text-2xl font-extrabold leading-none tabular-nums ${labelClassName}`}>
              {label}
            </span>
          )}
          {sublabel && (
            <span className={`mt-1 text-[11px] font-medium ${sublabelClassName}`}>
              {sublabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
