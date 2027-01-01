import React from 'react';
import { StatKey } from '../game/types';

export function StatIcon({ stat, className = 'h-5 w-5' }: { stat: StatKey; className?: string }) {
  switch (stat) {
    case 'grain':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 21V6M12 10C9.5 10 7.5 8 7.5 5.5 10 5.5 12 7.5 12 10ZM12 10C14.5 10 16.5 8 16.5 5.5 14 5.5 12 7.5 12 10ZM12 15C9 15 6.8 13 6.8 10.2 9.5 10.2 12 12.2 12 15ZM12 15C15 15 17.2 13 17.2 10.2 14.5 10.2 12 12.2 12 15Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M12 6C12 4.2 13 2.8 14 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'people':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="9.5" cy="8.5" r="3.2" stroke="currentColor" strokeWidth="1.9" />
          <path d="M3.5 19.5c.4-3.3 2.8-5.5 6-5.5s5.6 2.2 6 5.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="16.8" cy="10.2" r="2.3" stroke="currentColor" strokeWidth="1.7" />
          <path d="M15.8 14.6c2.5.3 4.3 2.2 4.7 4.9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'army':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 3l7.5 3.2v5.4c0 4.6-3.1 8.4-7.5 9.8-4.4-1.4-7.5-5.2-7.5-9.8V6.2L12 3z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path d="M12 7.5v8.5M9 11l3-3.5 3 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'fame':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="4.5" y="4.5" width="15" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.9" />
          <path d="M8.5 9.5h7M12 7v10M9 14.5h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
  }
}

export function StratagemIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M8 6.5c1.5-2 6.5-2 8 0l-1 2H9l-1-2z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9 8.5c-3 2-4 5.5-3.2 8.2.8 2.8 3.2 3.8 6.2 3.8s5.4-1 6.2-3.8C19 14 18 10.5 15 8.5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M10 13.5h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function SoundIcon({ muted, className = 'h-4 w-4' }: { muted: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M5 9.5h3.5L13 5.5v13l-4.5-4H5v-5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      {muted ? (
        <path d="M16.5 9.5l4 5M20.5 9.5l-4 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      ) : (
        <path d="M16.2 9a4.2 4.2 0 0 1 0 6M18.6 6.8a7.4 7.4 0 0 1 0 10.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function PauseIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="6.5" y="5" width="3.8" height="14" rx="1" stroke="currentColor" strokeWidth="1.8" />
      <rect x="13.7" y="5" width="3.8" height="14" rx="1" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function BookIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M5 5.5a2 2 0 0 1 2-2h11v16H7a2 2 0 0 0-2 2v-16z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9 8h6M9 12h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function RefreshIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M4.5 12a7.5 7.5 0 1 1 2.2 5.3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M4.5 17.5v-4.2h4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
