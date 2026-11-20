import React, { useRef } from 'react';

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  spotlightColor?: string;
  variant?: 'default' | 'emerald' | 'rose' | 'blue';
  className?: string;
}

/**
 * SpotlightCard
 * ReactBits-inspired Spotlight Card component.
 * Tracks pointer coordinates directly via CSS custom properties on the DOM element
 * without triggering React state re-renders on pointermove, ensuring smooth 60fps performance.
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  spotlightColor,
  variant = 'default',
  className = '',
  ...props
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const getSpotColor = () => {
    if (spotlightColor) return spotlightColor;
    switch (variant) {
      case 'emerald':
        return 'rgba(16, 185, 129, 0.22)';
      case 'rose':
        return 'rgba(244, 63, 94, 0.22)';
      case 'blue':
        return 'rgba(37, 99, 235, 0.20)';
      default:
        return 'rgba(59, 130, 246, 0.16)';
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  };

  const handlePointerLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty('--mouse-x', `-999px`);
    card.style.setProperty('--mouse-y', `-999px`);
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white/85 backdrop-blur-md transition-all duration-200 group ${className}`}
      style={
        {
          '--mouse-x': '-999px',
          '--mouse-y': '-999px',
          '--spotlight-color': getSpotColor(),
        } as React.CSSProperties
      }
      {...props}
    >
      {/* Dynamic radial gradient highlight mapped to cursor */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `radial-gradient(400px circle at var(--mouse-x) var(--mouse-y), var(--spotlight-color), transparent 70%)`,
        }}
      />
      {/* Content wrapper */}
      <div className="relative z-10">{children}</div>
    </div>
  );
};
