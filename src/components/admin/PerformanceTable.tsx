'use client';

import React from 'react';

type MetricData = { target: number; achieved: number; percentage: number | null };

type StaffPerformance = {
  id: string;
  employeeId: string;
  name: string;
  storeName: string;
  metrics: {
    value: MetricData;
    phone: MetricData;
    rcp: MetricData;
    attach: MetricData;
    gr: MetricData;
    lead: MetricData;
    nob: MetricData;
  };
};

type SummaryData = {
  metrics: {
    value: MetricData;
    phone: MetricData;
    rcp: MetricData;
    attach: MetricData;
    gr: MetricData;
    lead: MetricData;
    nob: MetricData;
  };
};

type PerformanceTableProps = {
  data: StaffPerformance[];
  showSummary?: boolean;
  summaryData?: SummaryData;
};

export const PerformanceTable: React.FC<PerformanceTableProps> = ({ data, showSummary, summaryData }) => {
  const renderCell = (metric: MetricData) => {
    let colorClass = 'text-gray-500';
    if (metric.percentage !== null) {
      if (metric.percentage >= 100) colorClass = 'text-green-600 font-bold';
      else if (metric.percentage >= 50) colorClass = 'text-amber-600 font-bold';
      else colorClass = 'text-red-600 font-bold';
    }

    return (
      <div className="text-xs">
        <div className="flex justify-between w-16 mb-1">
          <span className="text-gray-900">{metric.achieved}</span>
          <span className="text-gray-400">/ {metric.target}</span>
        </div>
        <div className={colorClass}>
          {metric.percentage === null ? 'NA' : `${Math.round(metric.percentage)}%`}
        </div>
      </div>
    );
  };

  return (
    <div className="overflow-x-auto w-full">
      <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Staff</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase border-l">Value</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase border-l">Phone</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase border-l">RCP</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase border-l">Attach</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase border-l">GR</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase border-l">Lead</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase border-l">NOB</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.map((row) => (
            <tr key={row.id} className="hover:bg-gray-50">
              <td className="px-4 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">{row.name}</div>
                <div className="text-xs text-gray-500">{row.employeeId} | {row.storeName}</div>
              </td>
              <td className="px-4 py-4 whitespace-nowrap border-l">{renderCell(row.metrics.value)}</td>
              <td className="px-4 py-4 whitespace-nowrap border-l">{renderCell(row.metrics.phone)}</td>
              <td className="px-4 py-4 whitespace-nowrap border-l">{renderCell(row.metrics.rcp)}</td>
              <td className="px-4 py-4 whitespace-nowrap border-l">{renderCell(row.metrics.attach)}</td>
              <td className="px-4 py-4 whitespace-nowrap border-l">{renderCell(row.metrics.gr)}</td>
              <td className="px-4 py-4 whitespace-nowrap border-l">{renderCell(row.metrics.lead)}</td>
              <td className="px-4 py-4 whitespace-nowrap border-l">{renderCell(row.metrics.nob)}</td>
            </tr>
          ))}
          {showSummary && summaryData && (
            <tr className="bg-blue-50 font-semibold">
              <td className="px-4 py-4 whitespace-nowrap">
                <div className="text-sm font-bold text-gray-900">Summary / Total</div>
              </td>
              <td className="px-4 py-4 whitespace-nowrap border-l">{renderCell(summaryData.metrics.value)}</td>
              <td className="px-4 py-4 whitespace-nowrap border-l">{renderCell(summaryData.metrics.phone)}</td>
              <td className="px-4 py-4 whitespace-nowrap border-l">{renderCell(summaryData.metrics.rcp)}</td>
              <td className="px-4 py-4 whitespace-nowrap border-l">{renderCell(summaryData.metrics.attach)}</td>
              <td className="px-4 py-4 whitespace-nowrap border-l">{renderCell(summaryData.metrics.gr)}</td>
              <td className="px-4 py-4 whitespace-nowrap border-l">{renderCell(summaryData.metrics.lead)}</td>
              <td className="px-4 py-4 whitespace-nowrap border-l">{renderCell(summaryData.metrics.nob)}</td>
            </tr>
          )}
          {data.length === 0 && (
            <tr>
              <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                No performance data available.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};
