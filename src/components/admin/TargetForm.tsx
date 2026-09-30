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
    userId: String(target?.userId ?? target?.user_id ?? ''),
    periodType: target?.periodType ?? target?.period_type ?? 'MONTHLY',
    targetType: target?.targetType ?? target?.target_type ?? 'VALUE',
    targetValue: target?.targetValue ?? target?.target_value ?? '',
    effectiveFrom: target?.effectiveFrom ?? target?.effective_from ?? '',
    effectiveTo: target?.effectiveTo ?? target?.effective_to ?? '',
  });

  const handleChange = (field: string, val: any) => {
    setValues((prev) => ({ ...prev, [field]: val }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isValueTarget = values.targetType === 'VALUE';
    onSubmit({
      ...values,
      userId: Number(values.userId),
      targetValue: isValueTarget ? parseFloat(values.targetValue) : parseInt(values.targetValue, 10),
      effectiveTo: values.effectiveTo || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Select
        label="Staff"
        options={staffList}
        value={values.userId}
        onChange={(e) => handleChange('userId', e.target.value)}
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
          { value: 'VALUE', label: 'Sales Value (₹)' },
          { value: 'PHONE', label: 'Phone Count' },
          { value: 'RCP', label: 'RCP Count' },
          { value: 'ATTACH', label: 'Attach Count' },
          { value: 'GR', label: 'GR Count' },
          { value: 'LEAD', label: 'Leads Count' },
          { value: 'NOB', label: 'NOB Count' },
        ]}
        value={values.targetType}
        onChange={(e) => handleChange('targetType', e.target.value)}
        required
      />
      <Input
        label={values.targetType === 'VALUE' ? 'Target Value (₹)' : 'Target Count'}
        type="number"
        min="0"
        step={values.targetType === 'VALUE' ? '0.01' : '1'}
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
        />
      </div>
      <div className="flex justify-end space-x-2 pt-4 border-t border-gray-100">
        <Button variant="secondary" onClick={onCancel} type="button">Cancel</Button>
        <Button variant="primary" type="submit">Save</Button>
      </div>
    </form>
  );
};
