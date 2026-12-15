import React, { useRef } from 'react';

export type SpotlightTone = 'blue' | 'indigo' | 'emerald' | 'rose' | 'amber' | 'neutral';

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: SpotlightTone;
  interactive?: boolean;
  children: React.ReactNode;
}

const TONE_MAP: Record<SpotlightTone, { fill: string; border: string }> = {
  blue: {
    fill: 'rgba(37, 99, 235, 0.11)',
    border: 'rgba(37, 99, 235, 0.34)',
  },
  indigo: {
    fill: 'rgba(79, 70, 229, 0.11)',
    border: 'rgba(79, 70, 229, 0.34)',
  },
  emerald: {
    fill: 'rgba(5, 150, 105, 0.12)',
    border: 'rgba(5, 150, 105, 0.36)',
  },
  rose: {
    fill: 'rgba(225, 29, 72, 0.11)',
    border: 'rgba(225, 29, 72, 0.34)',
  },
  amber: {
    fill: 'rgba(217, 119, 6, 0.12)',
    border: 'rgba(217, 119, 6, 0.36)',
  },
  neutral: {
    fill: 'rgba(51, 65, 85, 0.08)',
    border: 'rgba(100, 116, 139, 0.28)',
  },
};

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  tone = 'blue',
  interactive = false,
  className = '',
  onMouseMove,
  onMouseLeave,
  onClick,
  style,
  children,
  ...rest
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const colors = TONE_MAP[tone];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
      el.style.setProperty('--spot-opacity', '1');
    }
    onMouseMove?.(e);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (el) {
      el.style.setProperty('--spot-opacity', '0');
    }
    onMouseLeave?.(e);
  };

  const isClickable = interactive || Boolean(onClick);

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      role={isClickable && onClick ? 'button' : undefined}
      tabIndex={isClickable && onClick ? 0 : undefined}
      onKeyDown={
        isClickable && onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick(e as unknown as React.MouseEvent<HTMLDivElement>);
              }
            }
          : undefined
      }
      style={
        {
          '--spot-color': colors.fill,
          '--spot-border': colors.border,
          ...style,
        } as React.CSSProperties
      }
      className={`spotlight-card glass-surface transition-all duration-200 ${
        isClickable
          ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60'
          : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};
