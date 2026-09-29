'use client';

import { useState, useEffect } from 'react';
import { ReportFilters } from '@/components/admin/ReportFilters';
import { PerformanceTable } from '@/components/admin/PerformanceTable';
import { Tabs } from '@/components/ui/Tabs';
import { Spinner } from '@/components/ui/Spinner';

export default function ReportsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams(filters as any).toString();
        const res = await fetch(`/api/admin/reports?${queryParams}`);
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (error) {
        console.error('Failed to fetch reports:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, [filters]);

  const tabs = [
    {
      id: 'daily',
      label: 'Daily',
      content: data?.daily ? (
        <PerformanceTable data={data.daily.staff} showSummary={true} summaryData={data.daily.summary} />
      ) : <p className="p-4 text-gray-500">No daily data available.</p>
    },
    {
      id: 'weekly',
      label: 'Weekly',
      content: data?.weekly ? (
        <PerformanceTable data={data.weekly.staff} showSummary={true} summaryData={data.weekly.summary} />
      ) : <p className="p-4 text-gray-500">No weekly data available.</p>
    },
    {
      id: 'monthly',
      label: 'Monthly',
      content: data?.monthly ? (
        <PerformanceTable data={data.monthly.staff} showSummary={true} summaryData={data.monthly.summary} />
      ) : <p className="p-4 text-gray-500">No monthly data available.</p>
    }
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
      
      <ReportFilters onChange={setFilters} />

      {loading ? (
        <div className="flex justify-center p-12"><Spinner size="lg" /></div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <Tabs tabs={tabs} defaultTab="daily" />
        </div>
      )}
    </div>
  );
}
