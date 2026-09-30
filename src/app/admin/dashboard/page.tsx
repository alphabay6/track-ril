'use client';

import { useState, useEffect } from 'react';
import { ReportFilters } from '@/components/admin/ReportFilters';
import { StatCard } from '@/components/ui/StatCard';
import { PerformanceTable } from '@/components/admin/PerformanceTable';
import { Tabs } from '@/components/ui/Tabs';
import { Spinner } from '@/components/ui/Spinner';

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<any>({});

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams(filters as any).toString();
        const res = await fetch(`/api/admin/dashboard?${queryParams}`);
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (error) {
        console.error('Failed to fetch admin dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [filters]);

  const tabs = [
    {
      id: 'daily',
      key: 'daily',
      label: 'Daily',
      content: data?.daily ? (
        <PerformanceTable data={data.daily.staff} />
      ) : <p className="p-4 text-gray-500">No daily data available.</p>
    },
    {
      id: 'weekly',
      key: 'weekly',
      label: 'Weekly',
      content: data?.weekly ? (
        <PerformanceTable data={data.weekly.staff} />
      ) : <p className="p-4 text-gray-500">No weekly data available.</p>
    },
    {
      id: 'monthly',
      key: 'monthly',
      label: 'Monthly',
      content: data?.monthly ? (
        <PerformanceTable data={data.monthly.staff} />
      ) : <p className="p-4 text-gray-500">No monthly data available.</p>
    }
  ];

  const handleFilterChange = (key: string, value: any) => {
    setFilters((prev: any) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
      
      <ReportFilters 
        filters={filters}
        onChange={handleFilterChange}
        staffList={[]}
        stores={[]}
      />

      {loading ? (
        <div className="flex justify-center p-12"><Spinner size="lg" /></div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            <StatCard title="Total Value" value={`₹${data?.summary?.totalValue || 0}`} />
            <StatCard title="Phones" value={data?.summary?.phones || 0} />
            <StatCard title="Attach" value={data?.summary?.attach || 0} />
            <StatCard title="RCP" value={data?.summary?.rcp || 0} />
            <StatCard title="GR" value={data?.summary?.gr || 0} />
            <StatCard title="Leads" value={data?.summary?.leads || 0} />
            <StatCard title="NOB" value={data?.summary?.nob || 0} />
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mt-6">
            <h2 className="text-xl font-semibold mb-4">Staff Performance</h2>
            <Tabs tabs={tabs} defaultTab="daily" />
          </div>
        </>
      )}
    </div>
  );
}
