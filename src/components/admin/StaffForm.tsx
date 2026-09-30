'use client';

import React, { useState } from 'react';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';

type StaffFormProps = {
  staff?: any;
  stores: { label: string; value: string }[];
  onSubmit: (data: any) => Promise<void>;
  onCancel: () => void;
};

export const StaffForm: React.FC<StaffFormProps> = ({ staff, stores, onSubmit, onCancel }) => {
  const [values, setValues] = useState({
    name: staff?.name || '',
    employeeId: staff?.employeeId || '',
    password: '',
    role: staff?.role || 'STAFF',
    storeId: staff?.storeId || '',
    isActive: staff ? staff.isActive : true,
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (field: string, val: any) => {
    setValues((prev) => ({ ...prev, [field]: val }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSubmit(values);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Name"
        required
        value={values.name}
        onChange={(e) => handleChange('name', e.target.value)}
      />
      <Input
        label="Employee ID"
        required
        disabled={!!staff}
        value={values.employeeId}
        onChange={(e) => handleChange('employeeId', e.target.value)}
      />
      {!staff && (
        <Input
          label="Password"
          type="password"
          required
          value={values.password}
          onChange={(e) => handleChange('password', e.target.value)}
        />
      )}
      <Select
        label="Role"
        options={[
          { value: 'STAFF', label: 'Staff' },
          { value: 'ADMIN', label: 'Admin' },
        ]}
        value={values.role}
        onChange={(e) => handleChange('role', e.target.value)}
      />
      <Select
        label="Store"
        options={stores}
        value={values.storeId}
        onChange={(e) => handleChange('storeId', e.target.value)}
        placeholder="Select a store..."
        required={values.role === 'STAFF'}
      />
      <div className="flex items-center space-x-2 mt-4">
        <input
          type="checkbox"
          id="isActive"
          checked={values.isActive}
          onChange={(e) => handleChange('isActive', e.target.checked)}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label htmlFor="isActive" className="text-sm font-medium text-gray-700">Active Account</label>
      </div>
      <div className="flex justify-end space-x-2 pt-4 border-t border-gray-100">
        <Button variant="secondary" onClick={onCancel} type="button">Cancel</Button>
        <Button variant="primary" type="submit" loading={saving} disabled={saving}>Save</Button>
      </div>
    </form>
  );
};
