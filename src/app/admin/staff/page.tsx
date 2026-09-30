'use client';

import { useState, useEffect } from 'react';
import { StaffTable } from '@/components/admin/StaffTable';
import { StaffForm } from '@/components/admin/StaffForm';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { Pagination } from '@/components/ui/Pagination';
import { useToast } from '@/hooks/useToast';

export default function StaffManagementPage() {
  const [staffList, setStaffList] = useState([]);
  const [stores, setStores] = useState<{ label: string; value: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [storeId, setStoreId] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);
  const { showToast } = useToast();

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams({ search, page: String(page) });
      if (storeId) query.set('storeId', storeId);
      const res = await fetch(`/api/admin/staff?${query}`);
      const data = await res.json();
      if (res.ok) {
        const entries = Array.isArray(data)
          ? data
          : Array.isArray(data?.entries)
            ? data.entries
            : Array.isArray(data?.staff)
              ? data.staff
              : [];
        setStaffList(entries);
        const total = Array.isArray(data) ? entries.length : Number(data?.total || 0);
        const pageSize = Number(data?.pageSize) || 10;
        setTotalPages(Math.max(1, Math.ceil(total / pageSize)));
      }
    } catch (err) {
      showToast('Failed to load staff', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [search, page, storeId]);

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const response = await fetch('/api/admin/settings/stores');
        if (!response.ok) return;
        const data = await response.json();
        const entries = Array.isArray(data?.stores) ? data.stores : [];
        setStores(entries
          .filter((store: any) => store.status === 'ACTIVE')
          .map((store: any) => ({ label: `${store.code} - ${store.name}`, value: String(store.id) })));
      } catch {
        showToast('Failed to load stores', 'error');
      }
    };
    fetchStores();
  }, [showToast]);

  const handleAdd = () => {
    setSelectedStaff(null);
    setIsModalOpen(true);
  };

  const handleEdit = (user: any) => {
    setSelectedStaff(user);
    setIsModalOpen(true);
  };

  const handleResetPassword = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/staff/${id}/reset-password`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to reset password');
      showToast('Password reset successfully', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleSave = async (data: any) => {
    try {
      const url = selectedStaff ? `/api/admin/staff/${selectedStaff.id}` : '/api/admin/staff';
      const method = selectedStaff ? 'PATCH' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to save staff');
      }
      
      showToast(`Staff ${selectedStaff ? 'updated' : 'added'} successfully`, 'success');
      setIsModalOpen(false);
      fetchStaff();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Staff Management</h1>
        <Button onClick={handleAdd}>Add New Staff</Button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="mb-4">
          <Input 
            placeholder="Search by ID or Name..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md"
          />
        </div>
        <div className="mb-4 max-w-sm">
          <Select
            label="Filter by store"
            options={stores}
            value={storeId}
            onChange={(event) => { setStoreId(event.target.value); setPage(1); }}
            placeholder="All Stores"
          />
        </div>

        {loading ? (
          <div className="flex justify-center p-8"><Spinner /></div>
        ) : (
          <StaffTable 
            staff={staffList} 
            onEdit={handleEdit} 
            onResetPassword={handleResetPassword}
          />
        )}

        {!loading && totalPages > 1 && (
          <div className="mt-4">
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        )}
      </div>

      <Modal 
        open={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title={selectedStaff ? 'Edit Staff' : 'Add New Staff'}
      >
        {isModalOpen && (
          <StaffForm 
            staff={selectedStaff} 
            stores={stores}
            onSubmit={handleSave} 
            onCancel={() => setIsModalOpen(false)} 
          />
        )}
      </Modal>
    </div>
  );
}
