import React from 'react';

interface UpiIconProps {
  className?: string;
}

export const GPayIcon: React.FC<UpiIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

export const PhonePeIcon: React.FC<UpiIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#5F259F" />
    <path
      fill="#FFFFFF"
      d="M15.4 10.3h-1.8V7.6c0-.4-.3-.6-.7-.6H9.2c-.3 0-.6.3-.6.6v1.1c0 .2.2.4.4.4h1.3v1.2H7.8c-.3 0-.5.2-.5.5v1c0 .3.2.5.5.5h.9v2.3c0 1.9 1.2 3.1 3.1 3.1.8 0 1.5-.2 2-.6v1.7c0 .3.2.5.5.5h1.1c.3 0 .5-.2.5-.5v-6.5h.5c.3 0 .5-.2.5-.5v-1c0-.3-.2-.5-.5-.5zm-3.6 5.2c-.8 0-1.2-.5-1.2-1.3v-1.9h2.2v2.4c-.3.5-.6.8-1 .8z"
    />
  </svg>
);

export const PaytmIcon: React.FC<UpiIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
    <rect x="1" y="1" width="22" height="22" rx="6" fill="#002E6E" />
    <path
      fill="#00BAF2"
      d="M12.5 6.8l4.9 5.2-4.9 5.2v-3.1H6.6v-4.2h5.9V6.8z"
    />
    <circle cx="18.2" cy="12" r="1.4" fill="#FFFFFF" />
  </svg>
);

export const BhimIcon: React.FC<UpiIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
    <rect x="1" y="1" width="22" height="22" rx="6" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
    <polygon points="8,5 15,12 8,19 10.6,12" fill="#F47920" />
    <polygon points="12.2,5 19,12 12.2,19 14.8,12" fill="#008C45" />
  </svg>
);
