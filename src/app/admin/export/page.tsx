'use client';

import { ExportForm } from '@/components/export/ExportForm';

export default function AdminExportPage() {
  const handleExport = (config: { dateFrom: string; dateTo: string; staffId: string }) => {
    const params = new URLSearchParams({
      dateFrom: config.dateFrom,
      dateTo: config.dateTo,
    });
    if (config.staffId) params.set('userId', config.staffId);

    window.location.assign(`/api/admin/export?${params.toString()}`);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900">Export Data</h1>
      <p className="text-gray-600">Download system data and comprehensive reports.</p>
      
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <ExportForm isAdmin={true} onExport={handleExport} />
      </div>
    </div>
  );
}
