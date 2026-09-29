'use client';

import React from 'react';
import { Table } from '../ui/Table';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

type StaffTableProps = {
  staff: any[];
  onEdit: (staff: any) => void;
  onResetPassword: (id: string) => void;
  loading?: boolean;
};

export const StaffTable: React.FC<StaffTableProps> = ({ staff, onEdit, onResetPassword, loading }) => {
  const columns = [
    { key: 'employeeId', label: 'Employee ID' },
    { key: 'name', label: 'Name' },
    { key: 'storeName', label: 'Store' },
    {
      key: 'role',
      label: 'Role',
      render: (item: any) => (
        <Badge variant={item.role === 'ADMIN' ? 'danger' : 'info'}>{item.role}</Badge>
      ),
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (item: any) => (
        <Badge variant={item.isActive ? 'success' : 'neutral'}>
          {item.isActive ? 'ACTIVE' : 'INACTIVE'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (item: any) => (
        <div className="flex space-x-2">
          <Button size="sm" variant="secondary" onClick={() => onEdit(item)}>Edit</Button>
          <Button size="sm" variant="danger" onClick={() => onResetPassword(item.id)}>Reset Pwd</Button>
        </div>
      ),
    },
  ];

  return <Table columns={columns} data={staff} loading={loading} />;
};
