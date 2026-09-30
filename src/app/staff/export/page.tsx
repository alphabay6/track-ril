'use client';

import { ExportForm } from '@/components/export/ExportForm';

export default function StaffExportPage() {
  const handleExport = (config: { dateFrom: string; dateTo: string }) => {
    const params = new URLSearchParams({
      dateFrom: config.dateFrom,
      dateTo: config.dateTo,
    });

    window.location.assign(`/api/staff/export?${params.toString()}`);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900">Export My Data</h1>
      <p className="text-gray-600">Download your personal sales data and reports.</p>
      
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <ExportForm isAdmin={false} onExport={handleExport} />
      </div>
    </div>
  );
}
