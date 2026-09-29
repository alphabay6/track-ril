'use client';

import React from 'react';

type ProgressBarProps = {
  value: number | null;
  color?: 'blue' | 'green' | 'amber' | 'red';
  label?: string;
  showPercentage?: boolean;
  size?: 'sm' | 'md';
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  color = 'blue',
  label,
  showPercentage = true,
  size = 'md',
}) => {
  const isNA = value === null;
  const safeValue = isNA ? 0 : Math.min(Math.max(value, 0), 100);

  const colorClass = {
    blue: 'bg-blue-600',
    green: 'bg-green-600',
    amber: 'bg-amber-600',
    red: 'bg-red-600',
  }[color];

  const heightClass = size === 'sm' ? 'h-1.5' : 'h-2.5';

  return (
    <div className="w-full">
      {(label || showPercentage) && (
        <div className="flex justify-between items-center mb-1 text-sm font-medium">
          {label && <span className="text-gray-700">{label}</span>}
          {showPercentage && (
            <span className={isNA ? 'text-gray-400' : 'text-gray-900'}>
              {isNA ? 'NA' : `${Math.round(value)}%`}
            </span>
          )}
        </div>
      )}
      {!isNA && (
        <div className={`w-full bg-gray-200 rounded-full ${heightClass}`}>
          <div
            className={`${heightClass} rounded-full ${colorClass} transition-all duration-500 ease-out`}
            style={{ width: `${safeValue}%` }}
          />
        </div>
      )}
    </div>
  );
};
