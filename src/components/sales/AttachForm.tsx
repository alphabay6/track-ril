'use client';

import React from 'react';
import { Select } from '../ui/Select';
import { Input } from '../ui/Input';
import { ScannerInput } from './ScannerInput';

type AttachFormProps = {
  values: any;
  onChange: (field: string, value: any) => void;
  errors: any;
};

export const AttachForm: React.FC<AttachFormProps> = ({ values, onChange, errors }) => {
  const attachTypes = [
    { value: 'SPK', label: 'Speaker' },
    { value: 'BUDS', label: 'Earbuds' },
    { value: 'WATCH', label: 'Smart Watch' },
    { value: 'OTHER', label: 'Other Accessories' },
  ];

  return (
    <div className="space-y-4">
      <Select
        label="Attach Type"
        options={attachTypes}
        value={values.attachType || ''}
        onChange={(e) => onChange('attachType', e.target.value)}
        error={errors.attachType}
        placeholder="Select Type..."
      />
      <Input
        label="Attach Amount (₹)"
        type="number"
        value={values.attachAmount || ''}
        onChange={(e) => onChange('attachAmount', parseFloat(e.target.value))}
        error={errors.attachAmount}
        placeholder="0.00"
      />
      <ScannerInput
        label="EAN (Optional)"
        value={values.attachEan || ''}
        onChange={(val) => onChange('attachEan', val)}
        onScanComplete={(val) => onChange('attachEan', val)}
        error={errors.attachEan}
        placeholder="Scan EAN..."
      />
    </div>
  );
};
