'use client';

import React, { useState } from 'react';
import { Select } from '../ui/Select';
import { DatePicker } from '../ui/DatePicker';
import { Button } from '../ui/Button';

type ExportFormProps = {
  isAdmin: boolean;
  staffList?: { label: string; value: string }[];
  stores?: { label: string; value: string }[];
  onExport: (config: any) => void;
  loading?: boolean;
};

export const ExportForm: React.FC<ExportFormProps> = ({
  isAdmin,
  staffList = [],
  stores = [],
  onExport,
  loading,
}) => {
  const [config, setConfig] = useState({
    dateFrom: new Date().toISOString().split('T')[0],
    dateTo: new Date().toISOString().split('T')[0],
    reportType: 'daily',
    staffId: '',
    storeId: '',
    includeDeleted: false,
  });

  const handleChange = (field: string, value: any) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onExport(config);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
      <div className="grid grid-cols-2 gap-4">
        <DatePicker
          label="From Date"
          value={config.dateFrom}
          onChange={(val) => handleChange('dateFrom', val)}
          required
        />
        <DatePicker
          label="To Date"
          value={config.dateTo}
          onChange={(val) => handleChange('dateTo', val)}
          required
        />
      </div>

      <Select
        label="Report Type"
        options={[
          { value: 'daily', label: 'Daily Summary' },
          { value: 'weekly', label: 'Weekly Summary' },
          { value: 'monthly', label: 'Monthly Summary' },
          { value: 'movement', label: 'Detailed Movement Report' },
        ]}
        value={config.reportType}
        onChange={(e) => handleChange('reportType', e.target.value)}
        required
      />

      {isAdmin && (
        <>
          <Select
            label="Staff (Optional)"
            options={[{ value: '', label: 'All Staff' }, ...staffList]}
            value={config.staffId}
            onChange={(e) => handleChange('staffId', e.target.value)}
          />
          <Select
            label="Store (Optional)"
            options={[{ value: '', label: 'All Stores' }, ...stores]}
            value={config.storeId}
            onChange={(e) => handleChange('storeId', e.target.value)}
          />
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="includeDeleted"
              checked={config.includeDeleted}
              onChange={(e) => handleChange('includeDeleted', e.target.checked)}
              className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="includeDeleted" className="text-sm font-medium text-gray-700">
              Include Deleted Records
            </label>
          </div>
        </>
      )}

      <div className="pt-4 border-t border-gray-200">
        <Button variant="primary" type="submit" loading={loading} fullWidth>
          Generate Export
        </Button>
      </div>
    </form>
  );
};
