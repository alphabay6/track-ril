'use client';

import { useState, useEffect } from 'react';
import { ReportFilters } from '@/components/admin/ReportFilters';
import { StatCard } from '@/components/ui/StatCard';
import { Table } from '@/components/ui/Table';
import { Spinner } from '@/components/ui/Spinner';
import { useAdminFilterOptions } from '@/hooks/useAdminFilterOptions';

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [clusters, setClusters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<any>({});
  const { staffList, stores } = useAdminFilterOptions();

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams(filters as any).toString();
        const [dashboardResponse, clusterResponse] = await Promise.all([
          fetch(`/api/admin/dashboard?${queryParams}`),
          fetch(`/api/admin/clusters?${queryParams}`),
        ]);
        if (dashboardResponse.ok) setData(await dashboardResponse.json());
        if (clusterResponse.ok) {
          const clusterData = await clusterResponse.json();
          setClusters(Array.isArray(clusterData.clusters) ? clusterData.clusters : []);
        }
      } catch (error) {
        console.error('Failed to fetch admin dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [filters]);

  const handleFilterChange = (key: string, value: any) => {
    setFilters((prev: any) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
      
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
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            <StatCard title="Total Value" value={`₹${data?.summary?.totalValue || 0}`} />
            <StatCard title="Phones" value={data?.summary?.phones || 0} />
            <StatCard title="Attach" value={data?.summary?.attach || 0} />
            <StatCard title="RCP" value={data?.summary?.rcp || 0} />
            <StatCard title="GR Count" value={data?.summary?.grCount || 0} />
            <StatCard title="Leads" value={data?.summary?.leads || 0} />
            <StatCard title="NOB" value={data?.summary?.nob || 0} />
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mt-6">
            <h2 className="text-xl font-semibold mb-4">Staff Performance</h2>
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
            ]} data={data?.staffPerformance || []} />
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mt-6">
            <h2 className="text-xl font-semibold mb-4">Cluster Performance</h2>
            <Table columns={[
              { key: 'clusterName', label: 'Cluster' },
              { key: 'stores', label: 'Stores' },
              { key: 'transactions', label: 'Transactions' },
              { key: 'nob', label: 'NOB' },
              { key: 'phones', label: 'Phones' },
              { key: 'attach', label: 'Attach' },
              { key: 'rcp', label: 'RCP' },
              { key: 'grCount', label: 'GR Count' },
              { key: 'leads', label: 'Leads' },
              { key: 'totalValue', label: 'Total Value (₹)' },
            ]} data={clusters} emptyMessage="No stores or cluster data found for these filters." />
          </div>
        </>
      )}
    </div>
  );
}
