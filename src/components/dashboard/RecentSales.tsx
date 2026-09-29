'use client';

import React from 'react';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';

export type SaleEntry = {
  id: string;
  transactionId: string;
  date: string;
  category: string;
  pos: string;
  billNo: string;
  modelType: string;
  status: 'ACTIVE' | 'DELETED';
};

type RecentSalesProps = {
  sales: SaleEntry[];
  loading?: boolean;
};

export const RecentSales: React.FC<RecentSalesProps> = ({ sales, loading }) => {
  const columns = [
    { key: 'transactionId', label: 'Transaction ID' },
    { key: 'date', label: 'Date' },
    { key: 'category', label: 'Category' },
    { key: 'pos', label: 'POS' },
    { key: 'billNo', label: 'Bill No' },
    { key: 'modelType', label: 'Model/Type' },
    {
      key: 'status',
      label: 'Status',
      render: (sale: SaleEntry) => (
        <Badge variant={sale.status === 'ACTIVE' ? 'success' : 'danger'}>
          {sale.status}
        </Badge>
      ),
    },
  ];

  const decoratedSales = sales.map((sale) => ({
    ...sale,
    transactionId: sale.status === 'DELETED' ? <span className="line-through text-red-500">{sale.transactionId}</span> : sale.transactionId,
  }));

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800">Recent Sales</h3>
      </div>
      <Table columns={columns as any} data={decoratedSales} loading={loading} />
    </div>
  );
};
