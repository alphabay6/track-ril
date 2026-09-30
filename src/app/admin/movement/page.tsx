'use client';

import { useState, useEffect } from 'react';
import { MovementTable } from '@/components/admin/MovementTable';
import { ReportFilters } from '@/components/admin/ReportFilters';
import { DeleteModal } from '@/components/admin/DeleteModal';
import { Spinner } from '@/components/ui/Spinner';
import { Pagination } from '@/components/ui/Pagination';
import { useToast } from '@/hooks/useToast';
import { useAdminFilterOptions } from '@/hooks/useAdminFilterOptions';

export default function MovementRegisterPage() {
  const [sales, setSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<any>({});
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState<any>(null);
  const [actionLoading, setActionLoading] = useState(false);
  
  const { showToast } = useToast();
  const { staffList, stores } = useAdminFilterOptions();

  const fetchMovements = async () => {
    setLoading(true);
    try {
      const queryValues: Record<string, string> = { page: page.toString() };
      for (const [key, value] of Object.entries(filters)) {
        if (value) queryValues[key === 'staffId' ? 'userId' : key] = String(value);
      }
      const queryParams = new URLSearchParams(queryValues).toString();
      
      const res = await fetch(`/api/admin/movement?${queryParams}`);
      const data = await res.json();
      
      if (res.ok) {
        setSales(data.entries || []);
        const total = data.total || 0;
        const pageSize = data.pageSize || 10;
        setTotalPages(Math.max(1, Math.ceil(total / pageSize)));
      }
    } catch (err) {
      showToast('Failed to load movement register', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovements();
  }, [filters, page]);

  const handleDeleteClick = (id: string) => {
    const sale = sales.find((s) => s.id === id);
    if (sale) {
      setSelectedSale(sale);
      setIsDeleteModalOpen(true);
    }
  };

  const handleConfirmDelete = async (reason: string, releaseImei: boolean) => {
    setActionLoading(true);
    try {
      // 1. Delete transaction
      const res = await fetch(`/api/admin/transactions/${selectedSale.id}/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
      });
      
      if (!res.ok) throw new Error('Failed to delete transaction');
      
      // 2. Release IMEI if requested
      if (releaseImei && selectedSale.imei) {
        await fetch('/api/admin/imei/release', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imei: selectedSale.imei, reason })
        });
      }
      
      showToast('Transaction deleted successfully', 'success');
      setIsDeleteModalOpen(false);
      fetchMovements();
    } catch (err: any) {
      showToast(err.message || 'An error occurred', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters((prev: any) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Movement Register</h1>
      
      <ReportFilters 
        filters={filters}
        onChange={handleFilterChange} 
        staffList={staffList}
        stores={stores}
      />

      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
        {loading ? (
          <div className="flex justify-center p-8"><Spinner /></div>
        ) : (
          <>
            <MovementTable 
              entries={sales} 
              onDelete={handleDeleteClick} 
            />
            {totalPages > 1 && (
              <div className="mt-4">
                <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
              </div>
            )}
          </>
        )}
      </div>

      <DeleteModal 
        open={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        transaction={selectedSale}
        loading={actionLoading}
      />
    </div>
  );
}
