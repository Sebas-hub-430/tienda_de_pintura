import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-3 select-none">
      {/* Minimalist blue gentleman holding a paintbrush on clean neutral tile */}
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-blue-700">
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-7 w-7"
          aria-hidden="true"
        >
          {/* Gentleman hat brim & crown */}
          <path
            d="M10.5 13.5H22.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M13 13.5L14.2 8.5C14.5 7.6 15.3 7 16.3 7H17.1C18.1 7 18.9 7.6 19.2 8.5L20.3 13.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Gentleman head */}
          <circle
            cx="16.5"
            cy="18.2"
            r="3.8"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          {/* Minimalist mustache */}
          <path
            d="M14.3 19.4C15 19.9 15.8 19.8 16.5 19.3C17.2 19.8 18 19.9 18.7 19.4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Gentleman shoulders */}
          <path
            d="M9 32.5C9 27.6 12.3 24.5 16.5 24.5C20.7 24.5 24 27.6 24 32.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Arm raising brush */}
          <path
            d="M22.8 27.5L28.5 23"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Paintbrush handle, ferrule & bristles in minimalist blue */}
          <path
            d="M28.5 24.5V16.2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect
            x="26.5"
            y="12.5"
            width="4"
            height="3.5"
            rx="0.6"
            fill="currentColor"
          />
          <path
            d="M26.5 12.5C26.5 9.8 27.4 7.5 28.5 7.5C29.6 7.5 30.5 9.8 30.5 12.5H26.5Z"
            fill="#1D4ED8"
            fillOpacity="0.25"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0">
          PINTURE´S
        </span>
      )}
    </div>
  );
};
