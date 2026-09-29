'use client';

import React from 'react';
import { Select } from '../ui/Select';
import { DatePicker } from '../ui/DatePicker';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

type ReportFiltersProps = {
  filters: any;
  onChange: (key: string, value: any) => void;
  staffList: { label: string; value: string }[];
  stores: { label: string; value: string }[];
};

export const ReportFilters: React.FC<ReportFiltersProps> = ({
  filters,
  onChange,
  staffList,
  stores,
}) => {
  const setQuickDate = (type: 'today' | 'week' | 'month') => {
    const today = new Date();
    let from = new Date();
    let to = new Date();

    if (type === 'week') {
      const day = today.getDay();
      const diff = today.getDate() - day + (day === 0 ? -6 : 1); 
      from = new Date(today.setDate(diff));
    } else if (type === 'month') {
      from = new Date(today.getFullYear(), today.getMonth(), 1);
    }

    const fmt = (d: Date) => d.toISOString().split('T')[0];
    onChange('dateFrom', fmt(from));
    onChange('dateTo', fmt(to));
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Input
          label="Employee ID Search"
          value={filters.search || ''}
          onChange={(e) => onChange('search', e.target.value)}
          placeholder="Search ID..."
        />
        <Select
          label="Staff"
          options={staffList}
          value={filters.staffId || ''}
          onChange={(e) => onChange('staffId', e.target.value)}
          placeholder="All Staff"
        />
        <Select
          label="Store"
          options={stores}
          value={filters.storeId || ''}
          onChange={(e) => onChange('storeId', e.target.value)}
          placeholder="All Stores"
        />
        <div className="flex items-end space-x-2">
          <DatePicker
            label="From"
            value={filters.dateFrom || ''}
            onChange={(val) => onChange('dateFrom', val)}
          />
          <DatePicker
            label="To"
            value={filters.dateTo || ''}
            onChange={(val) => onChange('dateTo', val)}
          />
        </div>
      </div>
      <div className="flex space-x-2">
        <span className="text-sm text-gray-500 self-center mr-2">Quick Dates:</span>
        <Button size="sm" variant="secondary" onClick={() => setQuickDate('today')}>Today</Button>
        <Button size="sm" variant="secondary" onClick={() => setQuickDate('week')}>This Week</Button>
        <Button size="sm" variant="secondary" onClick={() => setQuickDate('month')}>This Month</Button>
      </div>
    </div>
  );
};
