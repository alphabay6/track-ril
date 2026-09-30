'use client';

import React from 'react';
import { Input } from '../ui/Input';

type RcpFormProps = {
  values: any;
  onChange: (field: string, value: any) => void;
  errors: any;
};

export const RcpForm: React.FC<RcpFormProps> = ({ values, onChange, errors }) => {
  return (
    <div className="space-y-4">
      <Input
        label="RCP Amount (₹)"
        type="number"
        min="0"
        value={values.rcpAmount || ''}
        onChange={(e) => onChange('rcpAmount', parseFloat(e.target.value))}
        error={errors.rcpAmount}
        placeholder="0.00"
        required
      />
    </div>
  );
};
