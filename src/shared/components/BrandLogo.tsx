import React from 'react';
import { loc } from '../utils/localeStrings';

interface BrandLogoProps {
  size?: number | string;
  className?: string;
  showText?: boolean;
  language?: 'gu' | 'hi' | 'en';
  subtitle?: string;
  animated?: boolean;
}

/**
 * BrandLogo
 * Precision SVG vector emblem for Ugharani (ઉઘરાણી).
 * Combines the iconic Gujarati "ઉ" with an upward recovery growth arrow,
 * prosperity jewel dot, and modern rounded squircle geometry.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 40,
  className = '',
  showText = false,
  language = 'gu',
  subtitle,
  animated = false,
}) => {
  const numSize = typeof size === 'number' ? size : parseInt(String(size), 10) || 40;

  const logoMark = (
    <svg
      width={numSize}
      height={numSize}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 select-none ${animated ? 'hover:scale-105 active:scale-95' : ''}`}
    >
      <defs>
        <linearGradient id={`brand-bg-${numSize}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1D4ED8" />
          <stop offset="55%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id={`brand-accent-${numSize}`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
        <filter id={`brand-shadow-${numSize}`} x="-10%" y="-10%" width="125%" height="125%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0F172A" floodOpacity="0.25" />
        </filter>
      </defs>

      {/* Outer Squircle Container */}
      <rect
        x="6"
        y="6"
        width="108"
        height="108"
        rx="28"
        fill={`url(#brand-bg-${numSize})`}
      />
      <rect
        x="6"
        y="6"
        width="108"
        height="108"
        rx="28"
        stroke="rgba(255,255,255,0.25)"
        strokeWidth="2.5"
      />

      {/* Luminous Specular Sheen */}
      <path
        d="M 16 34 C 16 20, 20 16, 34 16 L 86 16 C 70 16, 20 18, 16 34 Z"
        fill="rgba(255,255,255,0.22)"
      />

      {/* Stylized Gujarati "ઉ" with Finial Growth Arrow */}
      <g filter={`url(#brand-shadow-${numSize})`}>
        <path
          d="M 36 41 C 36 30, 46 25, 59 25 C 72 25, 80 32, 80 41 C 80 48, 74 53, 63 56 C 74 58, 83 65, 83 76 C 83 89, 70 96, 54 96 C 40 96, 33 89, 33 80"
          stroke="#FFFFFF"
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 44 56 C 53 56, 61 56, 66 56"
          stroke="#FFFFFF"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 75 72 L 91 55 M 91 55 L 79 55 M 91 55 L 91 67"
          stroke={`url(#brand-accent-${numSize})`}
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="89" cy="31" r="5" fill="#34D399" />
      </g>
    </svg>
  );

  if (!showText) {
    return <div className={`inline-flex items-center justify-center shrink-0 ${className}`}>{logoMark}</div>;
  }

  return (
    <div className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
      {logoMark}
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight truncate leading-tight">
            {loc(language, 'ઉઘરાણી', 'उघराणी', 'Ugharani')}
          </span>
          <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 shrink-0">
            ERP
          </span>
        </div>
        <p className="text-[10px] sm:text-[11px] text-slate-500 truncate leading-none mt-0.5">
          {subtitle || loc(language, 'ડિજિટલ ખાતાવહી', 'डिजिटल बहीखाता', 'Digital Ledger')}
        </p>
      </div>
    </div>
  );
};
