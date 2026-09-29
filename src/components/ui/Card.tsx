'use client';

import React, { ReactNode } from 'react';

type CardProps = {
  title?: string;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
};

export const Card: React.FC<CardProps> = ({ title, children, className = '', actions }) => {
  return (
    <div className={`card ${className}`}>
      {(title || actions) && (
        <div className="flex justify-between items-center mb-4 border-b border-gray-100 pb-3">
          {title && <h3 className="text-lg font-semibold text-gray-800">{title}</h3>}
          {actions && <div>{actions}</div>}
        </div>
      )}
      <div>{children}</div>
    </div>
  );
};
