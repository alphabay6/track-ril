'use client';

import React, { useState } from 'react';
import { Select } from '../ui/Select';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { DatePicker } from '../ui/DatePicker';

type TargetFormProps = {
  target?: any;
  staffList: { label: string; value: string }[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
};

export const TargetForm: React.FC<TargetFormProps> = ({ target, staffList, onSubmit, onCancel }) => {
  const [values, setValues] = useState({
    staffId: target?.staffId || '',
    periodType: target?.periodType || 'MONTHLY',
    targetType: target?.targetType || 'VALUE',
    targetValue: target?.targetValue || '',
    effectiveFrom: target?.effectiveFrom || '',
    effectiveTo: target?.effectiveTo || '',
  });

  const handleChange = (field: string, val: any) => {
    setValues((prev) => ({ ...prev, [field]: val }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...values,
      targetValue: parseFloat(values.targetValue),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Select
        label="Staff"
        options={staffList}
        value={values.staffId}
        onChange={(e) => handleChange('staffId', e.target.value)}
        required
      />
      <Select
        label="Period Type"
        options={[
          { value: 'DAILY', label: 'Daily' },
          { value: 'WEEKLY', label: 'Weekly' },
          { value: 'MONTHLY', label: 'Monthly' },
        ]}
        value={values.periodType}
        onChange={(e) => handleChange('periodType', e.target.value)}
        required
      />
      <Select
        label="Target Type"
        options={[
          { value: 'VALUE', label: 'Value (₹)' },
          { value: 'PHONE_COUNT', label: 'Phone Count' },
          { value: 'RCP_COUNT', label: 'RCP Count' },
          { value: 'ATTACH_VALUE', label: 'Attach Value (₹)' },
          { value: 'GR_VALUE', label: 'GR Value (₹)' },
          { value: 'LEAD_COUNT', label: 'Lead Count' },
        ]}
        value={values.targetType}
        onChange={(e) => handleChange('targetType', e.target.value)}
        required
      />
      <Input
        label="Target Value"
        type="number"
        required
        value={values.targetValue}
        onChange={(e) => handleChange('targetValue', e.target.value)}
      />
      <div className="grid grid-cols-2 gap-4">
        <DatePicker
          label="Effective From"
          value={values.effectiveFrom}
          onChange={(val) => handleChange('effectiveFrom', val)}
          required
        />
        <DatePicker
          label="Effective To"
          value={values.effectiveTo}
          onChange={(val) => handleChange('effectiveTo', val)}
          required
        />
      </div>
      <div className="flex justify-end space-x-2 pt-4 border-t border-gray-100">
        <Button variant="secondary" onClick={onCancel} type="button">Cancel</Button>
        <Button variant="primary" type="submit">Save</Button>
      </div>
    </form>
  );
};
