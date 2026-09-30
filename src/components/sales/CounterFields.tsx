'use client';

import React from 'react';
import { Input } from '../ui/Input';

type CounterFieldsProps = {
  values: any;
  onChange: (field: string, value: any) => void;
  errors?: any;
};

export const CounterFields: React.FC<CounterFieldsProps> = ({ values, onChange, errors = {} }) => {
  return (
    <div className="space-y-4">
      <Input
        label="GR Count"
        type="number"
        min="0"
        step="1"
        value={values.grValue || ''}
        onChange={(e) => onChange('grValue', parseInt(e.target.value, 10))}
        error={errors.grValue}
        placeholder="0"
      />
      <Input
        label="Leads Count"
        type="number"
        value={values.leadsCount || ''}
        onChange={(e) => onChange('leadsCount', parseInt(e.target.value, 10))}
        error={errors.leadsCount}
        placeholder="0"
      />
      <Input
        label="Total Bill Amount (₹)"
        type="number"
        value={values.totalBillAmount || ''}
        onChange={(e) => onChange('totalBillAmount', parseFloat(e.target.value))}
        error={errors.totalAmount || errors.totalBillAmount}
        placeholder="0.00"
      />
      <div className="w-full mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
        <textarea
          className="input-field min-h-[100px]"
          value={values.notes || ''}
          onChange={(e) => onChange('notes', e.target.value)}
          placeholder="Add any extra information here..."
        />
      </div>
    </div>
  );
};
