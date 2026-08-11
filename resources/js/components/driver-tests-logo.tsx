import React from 'react';

interface DriverTestsLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
}

const sizeMap = {
  sm: 'h-6 w-6',
  md: 'h-8 w-8',
  lg: 'h-10 w-10',
  xl: 'h-12 w-12',
};

const textSizeMap = {
  sm: 'text-sm',
  md: 'text-lg',
  lg: 'text-2xl',
  xl: 'text-3xl',
};

export default function DriverTestsLogo({ 
  className = '', 
  size = 'md',
  showText = false 
}: DriverTestsLogoProps) {
  const iconSize = sizeMap[size];
  const textSize = textSizeMap[size];

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={`${iconSize} bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center flex-shrink-0 shadow-lg`}>
        <svg
          className="w-full h-full p-1.5 text-white"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Steering wheel */}
          <circle cx="12" cy="12" r="9" />
          {/* Center hub */}
          <circle cx="12" cy="12" r="2" />
          {/* Spokes */}
          <line x1="12" y1="3" x2="12" y2="5" />
          <line x1="12" y1="19" x2="12" y2="21" />
          <line x1="21" y1="12" x2="19" y2="12" />
          <line x1="5" y1="12" x2="3" y2="12" />
          {/* Diagonal spokes */}
          <line x1="18.36" y1="5.64" x2="17.28" y2="6.72" />
          <line x1="6.72" y1="17.28" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="18.36" x2="17.28" y2="17.28" />
          <line x1="6.72" y1="6.72" x2="5.64" y2="5.64" />
        </svg>
      </div>
      {showText && (
        <span className={`font-bold text-gray-900 dark:text-white ${textSize} whitespace-nowrap`}>
          BC Road Mastery
        </span>
      )}
    </div>
  );
}
