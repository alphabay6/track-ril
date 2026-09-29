'use client';

import React from 'react';
import { MetricCard } from './MetricCard';

type Metric = {
  title: string;
  target: number;
  achieved: number;
  percentage: number | null;
  icon?: React.ReactNode;
};

type TargetProgressProps = {
  metrics: Metric[];
};

export const TargetProgress: React.FC<TargetProgressProps> = ({ metrics }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      {metrics.map((metric, index) => (
        <MetricCard key={index} {...metric} />
      ))}
    </div>
  );
};
