'use client';

import React from 'react';

type SpinnerProps = {
  size?: 'sm' | 'md' | 'lg';
};

export const Spinner: React.FC<SpinnerProps> = ({ size = 'md' }) => {
  const sizeClasses = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-4',
  }[size];

  return (
    <div className="flex justify-center items-center">
      <div className={`animate-spin rounded-full border-gray-200 border-t-blue-600 ${sizeClasses}`}></div>
    </div>
  );
};
