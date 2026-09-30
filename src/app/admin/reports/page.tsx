'use client';

import { useState, useEffect, useCallback } from 'react';
import { ReportFilters } from '@/components/admin/ReportFilters';
import { Spinner } from '@/components/ui/Spinner';
import { Table } from '@/components/ui/Table';
import { StatCard } from '@/components/ui/StatCard';
import { Tabs } from '@/components/ui/Tabs';
import { useAdminFilterOptions } from '@/hooks/useAdminFilterOptions';

export default function ReportsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Record<string, any>>({});
  const { staffList, stores } = useAdminFilterOptions();

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams(
          Object.entries(filters).reduce<Record<string, string>>((params, [key, value]) => {
            if (value) params[key] = String(value);
            return params;
          }, {})
        ).toString();
        const res = await fetch(`/api/admin/reports/summary?${queryParams}`);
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

  const handleFilterChange = useCallback((key: string, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const tabs = [
    { key: 'staff', label: 'Staff Performance', content: (
      <Table columns={[
        { key: 'name', label: 'Staff' },
        { key: 'employeeId', label: 'Employee ID' },
        { key: 'storeName', label: 'Store' },
        { key: 'revenue', label: 'Value (₹)' },
        { key: 'phones', label: 'Phones' },
        { key: 'attach', label: 'Attach' },
        { key: 'rcp', label: 'RCP' },
        { key: 'grCount', label: 'GR Count' },
        { key: 'leads', label: 'Leads' },
        { key: 'nob', label: 'NOB' },
      ]} data={data?.entries || []} />
    ) }
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
      
      <ReportFilters
        filters={filters}
        onChange={handleFilterChange}
        staffList={staffList}
        stores={stores}
      />

      {loading ? (
        <div className="flex justify-center p-12"><Spinner size="lg" /></div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard title="Value" value={`₹${data?.summary?.revenue || 0}`} />
            <StatCard title="Phones" value={data?.summary?.phones || 0} />
            <StatCard title="GR Count" value={data?.summary?.grCount || 0} />
            <StatCard title="Leads" value={data?.summary?.leads || 0} />
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="overflow-x-auto"><Tabs tabs={tabs} defaultTab="staff" /></div>
          </div>
        </>
      )}
    </div>
  );
}
