'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/hooks/useToast';
import { format } from 'date-fns';

export default function SettingsPage() {
  // Simple layout for Settings with Stores, Phone Models, RCP Plans
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>
      
      <StoreSettings />
      <PhoneModelSettings />
      <RcpPlanSettings />
      <AuditLogSettings />
    </div>
  );
}

function StoreSettings() {
  const [stores, setStores] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [clusterName, setClusterName] = useState('');
  const [editingStore, setEditingStore] = useState<any>(null);
  const [editingClusterName, setEditingClusterName] = useState('');
  const [isClusterModalOpen, setIsClusterModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const fetchStores = async () => {
    try {
      const res = await fetch('/api/admin/settings/stores');
      const data = await res.json();
      if(res.ok) setStores(data.stores || []);
    } catch (e) {}
  };

  useEffect(() => { fetchStores(); }, []);

  const handleSave = async () => {
    if (!code.trim() || !name.trim()) {
      showToast('Store code and name are required', 'error');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings/stores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim(), name: name.trim(), clusterName: clusterName.trim() })
      });
      if(res.ok) {
        showToast('Store added', 'success');
        setCode('');
        setName('');
        setClusterName('');
        setIsOpen(false);
        fetchStores();
      } else {
        const data = await res.json();
        showToast(data.error || 'Error adding store', 'error');
      }
    } catch(e) {
      showToast('Failed to add store', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCluster = async () => {
    if (!editingStore) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/settings/stores/${editingStore.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clusterName: editingClusterName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update cluster');
      showToast('Store cluster updated', 'success');
      setIsClusterModalOpen(false);
      setEditingStore(null);
      await fetchStores();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update cluster', 'error');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'Name' },
    { key: 'cluster_name', label: 'Cluster', render: (row: any) => row.cluster_name || 'Unassigned' },
    { key: 'status', label: 'Status', render: (row: any) => <Badge variant={row.status === 'ACTIVE' ? 'success' : 'danger'}>{row.status}</Badge> },
    { key: 'actions', label: 'Actions', render: (row: any) => (
      <Button size="sm" variant="secondary" onClick={() => {
        setEditingStore(row);
        setEditingClusterName(row.cluster_name || '');
        setIsClusterModalOpen(true);
      }}>Edit Cluster</Button>
    ) }
  ];

  return (
    <Card className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Stores Master</h2>
        <Button onClick={() => setIsOpen(true)}>Add Store</Button>
      </div>
      <Table columns={columns} data={stores} />
      <Modal open={isOpen} onClose={() => setIsOpen(false)} title="Add Store">
        <div className="space-y-4 mt-4">
          <Input label="Store Code" value={code} onChange={e => setCode(e.target.value)} />
          <Input label="Store Name" value={name} onChange={e => setName(e.target.value)} />
          <Input label="Cluster (Optional)" value={clusterName} onChange={e => setClusterName(e.target.value)} placeholder="e.g. North Mumbai" />
          <Button onClick={handleSave} loading={saving} disabled={saving}>Save</Button>
        </div>
      </Modal>
      <Modal open={isClusterModalOpen} onClose={() => setIsClusterModalOpen(false)} title="Edit Store Cluster">
        <div className="space-y-4 mt-4">
          <p className="text-sm text-gray-600">{editingStore?.code} - {editingStore?.name}</p>
          <Input label="Cluster Name" value={editingClusterName} onChange={e => setEditingClusterName(e.target.value)} placeholder="Leave blank for unassigned" />
          <Button onClick={handleSaveCluster} loading={saving} disabled={saving}>Save Cluster</Button>
        </div>
      </Modal>
    </Card>
  );
}

function PhoneModelSettings() {
  const [models, setModels] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [brand, setBrand] = useState('');
  const [name, setName] = useState('');
  const { showToast } = useToast();

  const fetchModels = async () => {
    try {
      const res = await fetch('/api/admin/settings/phone-models');
      const data = await res.json();
      if(res.ok) setModels(data.models || []);
    } catch (e) {}
  };

  useEffect(() => { fetchModels(); }, []);

  const handleSave = async () => {
    try {
      const res = await fetch('/api/admin/settings/phone-models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brand, name })
      });
      if(res.ok) {
        showToast('Model added', 'success');
        setIsOpen(false);
        fetchModels();
      } else {
        const data = await res.json();
        showToast(data.error || 'Error adding model', 'error');
      }
    } catch(e) {}
  };

  const columns = [
    { key: 'brand', label: 'Brand' },
    { key: 'name', label: 'Model Name' },
    { key: 'status', label: 'Status', render: (row: any) => <Badge variant={row.status === 'ACTIVE' ? 'success' : 'danger'}>{row.status}</Badge> }
  ];

  return (
    <Card className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Phone Models Master</h2>
        <Button onClick={() => setIsOpen(true)}>Add Model</Button>
      </div>
      <Table columns={columns} data={models} />
      <Modal open={isOpen} onClose={() => setIsOpen(false)} title="Add Phone Model">
        <div className="space-y-4 mt-4">
          <Input label="Brand" value={brand} onChange={e => setBrand(e.target.value)} />
          <Input label="Model Name" value={name} onChange={e => setName(e.target.value)} />
          <Button onClick={handleSave}>Save</Button>
        </div>
      </Modal>
    </Card>
  );
}

function RcpPlanSettings() {
  const [plans, setPlans] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [tenure, setTenure] = useState('');
  const { showToast } = useToast();

  const fetchPlans = async () => {
    try {
      const res = await fetch('/api/admin/settings/rcp-plans');
      const data = await res.json();
      if(res.ok) setPlans(data.plans || []);
    } catch (e) {}
  };

  useEffect(() => { fetchPlans(); }, []);

  const handleSave = async () => {
    try {
      const res = await fetch('/api/admin/settings/rcp-plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, amount: Number(amount), tenureMonths: Number(tenure) })
      });
      if(res.ok) {
        showToast('Plan added', 'success');
        setIsOpen(false);
        fetchPlans();
      } else {
        const data = await res.json();
        showToast(data.error || 'Error adding plan', 'error');
      }
    } catch(e) {}
  };

  const columns = [
    { key: 'name', label: 'Plan Name' },
    { key: 'amount', label: 'Amount (₹)', render: (row: any) => Number(row.amount || 0).toFixed(2) },
    { key: 'tenureMonths', label: 'Tenure (Months)' },
    { key: 'status', label: 'Status', render: (row: any) => <Badge variant={row.status === 'ACTIVE' ? 'success' : 'danger'}>{row.status}</Badge> }
  ];

  return (
    <Card className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">RCP Plans Master</h2>
        <Button onClick={() => setIsOpen(true)}>Add Plan</Button>
      </div>
      <Table columns={columns} data={plans} />
      <Modal open={isOpen} onClose={() => setIsOpen(false)} title="Add RCP Plan">
        <div className="space-y-4 mt-4">
          <Input label="Plan Name" value={name} onChange={e => setName(e.target.value)} />
          <Input label="Amount" type="number" value={amount} onChange={e => setAmount(e.target.value)} />
          <Input label="Tenure (Months)" type="number" value={tenure} onChange={e => setTenure(e.target.value)} />
          <Button onClick={handleSave}>Save</Button>
        </div>
      </Modal>
    </Card>
  );
}

function AuditLogSettings() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    // In a real implementation, fetch from /api/admin/audit
    setLogs([]);
  }, []);

  const columns = [
    { key: 'timestamp', label: 'Time', render: (row: any) => row.timestamp ? format(new Date(row.timestamp), 'dd-MMM-yyyy HH:mm') : '-' },
    { key: 'userId', label: 'User ID' },
    { key: 'action', label: 'Action' },
    { key: 'details', label: 'Details' }
  ];

  return (
    <Card className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Audit Logs</h2>
      </div>
      <Table columns={columns} data={logs} />
    </Card>
  );
}
