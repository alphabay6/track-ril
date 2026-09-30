'use client';

import { useAdminFilterOptions } from '@/hooks/useAdminFilterOptions';
import { ExportForm } from '@/components/export/ExportForm';

export default function AdminExportPage() {
  const { staffList, stores } = useAdminFilterOptions();

  const handleExport = (config: { dateFrom: string; dateTo: string; staffId: string; storeId: string }) => {
    const params = new URLSearchParams({
      dateFrom: config.dateFrom,
      dateTo: config.dateTo,
    });
    if (config.staffId) params.set('userId', config.staffId);
    if (config.storeId) params.set('storeId', config.storeId);

    window.location.assign(`/api/admin/export?${params.toString()}`);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900">Export Data</h1>
      <p className="text-gray-600">Download system data and comprehensive reports.</p>
      
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <ExportForm isAdmin={true} staffList={staffList} stores={stores} onExport={handleExport} />
      </div>
    </div>
  );
}
