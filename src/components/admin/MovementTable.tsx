'use client';

import React from 'react';
import { Table } from '../ui/Table';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

type MovementTableProps = {
  entries: any[];
  loading?: boolean;
  onDelete?: (id: string) => void;
  onRestore?: (id: string) => void;
  showDeleted?: boolean;
};

export const MovementTable: React.FC<MovementTableProps> = ({
  entries,
  loading,
  onDelete,
  onRestore,
  showDeleted,
}) => {
  const columns = [
    { key: 'transactionId', label: 'Transaction ID' },
    { key: 'date', label: 'Date' },
    { key: 'staffName', label: 'Staff' },
    { key: 'store', label: 'Store' },
    { key: 'type', label: 'Type' },
    { key: 'brand', label: 'Brand/Model' },
    { key: 'amount', label: 'Amount' },
    {
      key: 'status',
      label: 'Status',
      render: (item: any) => (
        <Badge variant={item.status === 'ACTIVE' ? 'success' : 'danger'}>
          {item.status}
        </Badge>
      ),
    },
  ];

  if (onDelete || onRestore) {
    columns.push({
      key: 'actions',
      label: 'Actions',
      render: (item: any) => (
        <div className="flex space-x-2">
          {item.status === 'ACTIVE' && onDelete && (
            <Button size="sm" variant="danger" onClick={() => onDelete(item.id)}>Delete</Button>
          )}
          {item.status === 'DELETED' && showDeleted && onRestore && (
            <Button size="sm" variant="secondary" onClick={() => onRestore(item.id)}>Restore</Button>
          )}
        </div>
      ),
    });
  }

  const decoratedEntries = entries.map((e) => ({
    ...e,
    transactionId: e.status === 'DELETED' ? <span className="line-through text-red-500">{e.transactionId}</span> : e.transactionId,
  }));

  return <Table columns={columns} data={decoratedEntries} loading={loading} />;
};
