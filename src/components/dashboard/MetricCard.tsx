'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';

type MetricCardProps = {
  title: string;
  target: number;
  achieved: number;
  percentage: number | null;
  icon?: React.ReactNode;
};

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  target,
  achieved,
  percentage,
  icon,
}) => {
  let color: 'blue' | 'green' | 'amber' | 'red' = 'blue';
  if (percentage !== null) {
    if (percentage >= 100) color = 'green';
    else if (percentage >= 50) color = 'amber';
    else color = 'red';
  }

  const accentClass = {
    blue: 'border-t-blue-500',
    green: 'border-t-emerald-500',
    amber: 'border-t-amber-500',
    red: 'border-t-rose-500',
  }[color];

  return (
    <Card className={`flex flex-col border-t-4 ${accentClass}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-500">{title}</h3>
        {icon && <span className="text-gray-400">{icon}</span>}
      </div>
      <div className="flex justify-between items-end mb-4">
        <div>
          <p className="text-xs text-gray-500 mb-1">Achieved / Target</p>
          <div className="flex items-baseline space-x-1">
            <span className="text-2xl font-bold text-gray-900">{achieved}</span>
            <span className="text-sm text-gray-500">/ {target}</span>
          </div>
        </div>
      </div>
      <p className={`mb-3 text-sm font-semibold ${percentage !== null && percentage >= 100 ? 'text-green-700' : 'text-amber-700'}`}>
        Pending: {Math.max(target - achieved, 0)}
      </p>
      <ProgressBar value={percentage} color={color} size="md" />
    </Card>
  );
};
