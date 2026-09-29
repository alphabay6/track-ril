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

  return (
    <Card className="flex flex-col">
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
      <ProgressBar value={percentage} color={color} size="md" />
    </Card>
  );
};
