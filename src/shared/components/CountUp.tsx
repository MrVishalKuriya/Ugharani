import React, { useEffect, useState, useRef } from 'react';

interface CountUpProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  locale?: string;
  className?: string;
}

/**
 * CountUp
 * ReactBits-inspired animated number counter with Indian numbering format (en-IN),
 * cubic ease-out physics, and tabular-nums layout stability.
 */
export const CountUp: React.FC<CountUpProps> = ({
  value,
  duration = 750,
  prefix = '',
  suffix = '',
  locale = 'en-IN',
  className = '',
}) => {
  const [displayValue, setDisplayValue] = useState<number>(value);
  const prevValueRef = useRef<number>(value);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    // Check reduced motion
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setDisplayValue(value);
      prevValueRef.current = value;
      return;
    }

    const startValue = prevValueRef.current;
    const endValue = value;
    const change = endValue - startValue;

    if (change === 0) return;

    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out cubic: 1 - (1 - t)^3
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = startValue + change * easeProgress;

      setDisplayValue(Math.round(current));

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayValue(endValue);
        prevValueRef.current = endValue;
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [value, duration]);

  const formatted = Math.abs(displayValue).toLocaleString(locale);
  const sign = displayValue < 0 ? '-' : '';

  return (
    <span className={`tabular-nums inline-block ${className}`} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {sign}
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
