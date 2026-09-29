'use client';

import { ExportForm } from '@/components/export/ExportForm';

export default function AdminExportPage() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900">Export Data</h1>
      <p className="text-gray-600">Download system data and comprehensive reports.</p>
      
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <ExportForm isAdmin={true} />
      </div>
    </div>
  );
}
