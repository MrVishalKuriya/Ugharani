import React, { useEffect, useRef, useState } from 'react';

interface CountUpProps {
  value: number;
  prefix?: string;
  suffix?: string;
  showPlusSign?: boolean;
  durationMs?: number;
  className?: string;
}

export const CountUp: React.FC<CountUpProps> = ({
  value,
  prefix = '₹',
  suffix = '',
  showPlusSign = false,
  durationMs = 680,
  className = '',
}) => {
  const safeValue = Number.isFinite(value) ? value : 0;
  const [displayValue, setDisplayValue] = useState<number>(safeValue);
  const prevValueRef = useRef<number>(0);
  const isFirstMountRef = useRef<boolean>(true);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplayValue(safeValue);
      prevValueRef.current = safeValue;
      isFirstMountRef.current = false;
      return;
    }

    const from = isFirstMountRef.current ? 0 : prevValueRef.current;
    isFirstMountRef.current = false;
    const to = safeValue;

    if (from === to) {
      setDisplayValue(to);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      // Ease-out cubic settling curve
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (to - from) * eased);
      setDisplayValue(current);

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplayValue(to);
        prevValueRef.current = to;
      }
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      prevValueRef.current = to;
    };
  }, [safeValue, durationMs]);

  const absFormatted = Math.abs(displayValue).toLocaleString('en-IN');
  const sign = displayValue < 0 ? '-' : showPlusSign && displayValue > 0 ? '+' : '';

  return (
    <span className={`tabular-nums ${className}`}>
      {sign}
      {prefix}
      {absFormatted}
      {suffix}
    </span>
  );
};
