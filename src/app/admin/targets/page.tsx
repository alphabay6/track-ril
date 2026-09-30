'use client';

import { useState, useEffect } from 'react';
import { TargetForm } from '@/components/admin/TargetForm';
import { Table } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { useToast } from '@/hooks/useToast';
import { format } from 'date-fns';

export default function TargetsPage() {
  const [targets, setTargets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTarget, setSelectedTarget] = useState<any>(null);
  const { showToast } = useToast();

  const fetchTargets = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/targets');
      const data = await res.json();
      if (res.ok) setTargets(data.targets || []);
    } catch (err) {
      showToast('Failed to load targets', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTargets();
  }, []);

  const handleAdd = () => {
    setSelectedTarget(null);
    setIsModalOpen(true);
  };

  const handleEdit = (target: any) => {
    setSelectedTarget(target);
    setIsModalOpen(true);
  };

  const handleSave = async (data: any) => {
    try {
      const url = selectedTarget ? `/api/admin/targets/${selectedTarget.id}` : '/api/admin/targets';
      const method = selectedTarget ? 'PATCH' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to save target');
      }
      
      showToast(`Target ${selectedTarget ? 'updated' : 'added'} successfully`, 'success');
      setIsModalOpen(false);
      fetchTargets();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const columns = [
    { key: 'staffName', label: 'Staff' },
    { key: 'periodType', label: 'Period' },
    { key: 'periodValue', label: 'Period Value' },
    { key: 'targetValue', label: 'Total Value' },
    { key: 'targetPhones', label: 'Phones' },
    { key: 'targetAttach', label: 'Attach' },
    { key: 'targetRcp', label: 'RCP' },
    { key: 'effectiveFrom', label: 'Effective From', render: (row: any) => row.effectiveFrom ? format(new Date(row.effectiveFrom), 'dd-MMM-yyyy') : '-' },
    { key: 'actions', label: 'Actions', render: (row: any) => (
      <Button variant="secondary" size="sm" onClick={() => handleEdit(row)}>Edit</Button>
    )}
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Target Management</h1>
        <Button onClick={handleAdd}>Set Targets</Button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        {loading ? (
          <div className="flex justify-center p-8"><Spinner /></div>
        ) : (
          <Table columns={columns} data={targets} />
        )}
      </div>

      <Modal 
        open={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title={selectedTarget ? 'Edit Targets' : 'Set New Targets'}
      >
        {isModalOpen && (
          <TargetForm 
            target={selectedTarget} 
            staffList={[]}
            onSubmit={handleSave} 
            onCancel={() => setIsModalOpen(false)} 
          />
        )}
      </Modal>
    </div>
  );
}
