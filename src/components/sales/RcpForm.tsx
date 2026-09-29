'use client';

import React from 'react';
import { SearchableSelect } from '../ui/SearchableSelect';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';

type RcpFormProps = {
  values: any;
  onChange: (field: string, value: any) => void;
  errors: any;
  rcpPlans: { label: string; value: string }[];
};

export const RcpForm: React.FC<RcpFormProps> = ({ values, onChange, errors, rcpPlans }) => {
  const tenureOptions = [
    { value: 6, label: '6 Months' },
    { value: 12, label: '12 Months' },
    { value: 24, label: '24 Months' },
  ];

  return (
    <div className="space-y-4">
      <SearchableSelect
        label="RCP Plan"
        options={rcpPlans}
        value={values.rcpPlan || ''}
        onChange={(val) => onChange('rcpPlan', val)}
        error={errors.rcpPlan}
        placeholder="Select Plan..."
        allowCustom
      />
      <Input
        label="RCP Amount (₹)"
        type="number"
        value={values.rcpAmount || ''}
        onChange={(e) => onChange('rcpAmount', parseFloat(e.target.value))}
        error={errors.rcpAmount}
        placeholder="0.00"
      />
      <Select
        label="RCP Tenure"
        options={tenureOptions}
        value={values.rcpTenure || ''}
        onChange={(e) => onChange('rcpTenure', parseInt(e.target.value, 10))}
        error={errors.rcpTenure}
        placeholder="Select Tenure..."
      />
    </div>
  );
};
