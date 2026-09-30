'use client';

import React from 'react';
import { ScannerInput } from './ScannerInput';
import { Input } from '../ui/Input';

type PhoneFormProps = {
  values: any;
  onChange: (field: string, value: any) => void;
  errors: any;
};

export const PhoneForm: React.FC<PhoneFormProps> = ({ values, onChange, errors }) => {
  return (
    <div className="space-y-4">
      <Input
        label="Model name"
        value={values.model || ''}
        onChange={(e) => onChange('model', e.target.value)}
        error={errors.model}
        placeholder="Type phone model"
        required
      />
      <ScannerInput
        label="EAN (Barcode)"
        value={values.ean || ''}
        onChange={(val) => onChange('ean', val)}
        onScanComplete={(val) => onChange('ean', val)}
        error={errors.ean}
        placeholder="Scan EAN..."
      />
      <ScannerInput
        label="IMEI (15 digits)"
        value={values.imei || ''}
        onChange={(val) => {
          onChange('imei', val);
          onChange('manualImei', true);
        }}
        onScanComplete={(val, isManual) => {
          onChange('imei', val);
          onChange('manualImei', isManual);
        }}
        error={errors.imei}
        placeholder="Scan IMEI..."
        validator={(val) => /^\d{15}$/.test(val)}
        validationMessage="IMEI must be exactly 15 digits"
        required
      />
      <Input
        label="Phone Amount (₹)"
        type="number"
        value={values.phoneAmount || ''}
        onChange={(e) => onChange('phoneAmount', parseFloat(e.target.value))}
        error={errors.phoneAmount}
        placeholder="0.00"
      />
    </div>
  );
};
