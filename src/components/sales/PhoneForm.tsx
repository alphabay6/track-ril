'use client';

import React from 'react';
import { SearchableSelect } from '../ui/SearchableSelect';
import { ScannerInput } from './ScannerInput';
import { Input } from '../ui/Input';

type PhoneFormProps = {
  values: any;
  onChange: (field: string, value: any) => void;
  errors: any;
  brands: { label: string; value: string }[];
  models: { label: string; value: string }[];
};

export const PhoneForm: React.FC<PhoneFormProps> = ({ values, onChange, errors, brands, models }) => {
  return (
    <div className="space-y-4">
      <SearchableSelect
        label="Brand"
        options={brands}
        value={values.brand || ''}
        onChange={(val) => onChange('brand', val)}
        error={errors.brand}
        placeholder="Select Brand..."
      />
      <SearchableSelect
        label="Model"
        options={models}
        value={values.model || ''}
        onChange={(val) => onChange('model', val)}
        error={errors.model}
        placeholder="Select Model..."
        allowCustom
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
        onChange={(val) => onChange('imei', val)}
        onScanComplete={(val) => onChange('imei', val)}
        error={errors.imei}
        placeholder="Scan IMEI..."
        validator={(val) => /^\d{15}$/.test(val)}
        validationMessage="IMEI must be exactly 15 digits"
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
