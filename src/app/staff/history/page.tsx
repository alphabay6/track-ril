'use client';

import { useState, useEffect } from 'react';
import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { format } from 'date-fns';

export default function HistoryPage() {
  const [sales, setSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');

  const fetchSales = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/sales/mine?page=${page}&search=${search}`);
      const data = await res.json();
      if (res.ok) {
        setSales(data.entries || []);
        const total = data.total || 0;
        const pageSize = data.pageSize || 10;
        setTotalPages(Math.max(1, Math.ceil(total / pageSize)));
      }
    } catch (error) {
      console.error('Failed to fetch sales history', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, [page, search]);

  const columns = [
    { key: 'transactionId', label: 'Tx ID' },
    { key: 'date', label: 'Date', render: (row: any) => format(new Date(row.date), 'dd-MMM-yyyy') },
    { key: 'saleType', label: 'Type' },
    { key: 'posNo', label: 'POS' },
    { key: 'billNo', label: 'Bill No' },
    { key: 'details', label: 'Details', render: (row: any) => row.phoneModel || 'Accessory' },
    { key: 'totalAmount', label: 'Amount', render: (row: any) => `₹${Number(row.totalAmount || 0).toFixed(2)}` },
    { key: 'status', label: 'Status', render: (row: any) => (
      <Badge variant={row.status === 'ACTIVE' ? 'success' : 'danger'}>{row.status}</Badge>
    ) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">My Sales History</h1>
      </div>

      <div className="flex gap-4 mb-6">
        <Input 
          placeholder="Search Tx ID or POS..." 
          value={search} 
          onChange={(e) => setSearch(e.target.value)} 
          className="max-w-xs"
        />
        <Button onClick={() => setPage(1)}>Search</Button>
      </div>

      <div className="bg-white rounded-lg shadow">
        {loading ? (
          <div className="flex justify-center p-8"><Spinner /></div>
        ) : (
          <Table columns={columns} data={sales} />
        )}
      </div>

      {!loading && totalPages > 1 && (
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      )}
    </div>
  );
}
