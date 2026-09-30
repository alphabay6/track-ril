'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AttachForm } from '@/components/sales/AttachForm';
import { RcpForm } from '@/components/sales/RcpForm';
import { CounterFields } from '@/components/sales/CounterFields';
import { PhoneForm } from '@/components/sales/PhoneForm';
import { SaleWizard } from '@/components/sales/SaleWizard';
import { useToast } from '@/hooks/useToast';

export default function AddSalePage() {
  const router = useRouter();
  const { showToast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [saleType, setSaleType] = useState<'PHONE' | 'ATTACH' | null>(null);

  const [values, setValues] = useState<any>({
    posNo: '',
    billNo: '',
    model: '',
    ean: '',
    imei: '',
    manualImei: false,
    phoneAmount: '',
    attachType: '',
    attachAmount: '',
    attachEan: '',
    rcpPlan: '',
    rcpAmount: '',
    rcpTenure: '',
    grValue: '',
    leadsCount: '',
    totalBillAmount: '',
    notes: '',
  });

  const [attachSelection, setAttachSelection] = useState<'NONE' | 'ATTACH' | 'RCP' | 'BOTH'>('NONE');

  const [errors, setErrors] = useState<any>({});

  const onChange = (field: string, value: any) => {
    setValues((prev: any) => ({ ...prev, [field]: value }));
    setErrors((prev: any) => ({ ...prev, [field]: undefined }));
  };

  const resetForm = () => {
    setSaleType(null);
    setValues({
      posNo: '',
      billNo: '',
      model: '',
      ean: '',
      imei: '',
      manualImei: false,
      phoneAmount: '',
      attachType: '',
      attachAmount: '',
      attachEan: '',
      rcpPlan: '',
      rcpAmount: '',
      rcpTenure: '',
      grValue: '',
      leadsCount: '',
      totalBillAmount: '',
      notes: '',
    });
    setAttachSelection('NONE');
    setErrors({});
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const hasPhone = saleType === 'PHONE';
      const hasAttach = attachSelection === 'ATTACH' || attachSelection === 'BOTH' || saleType === 'ATTACH';
      const hasRcp = attachSelection === 'RCP' || attachSelection === 'BOTH';

      const payload = {
        primaryType: saleType,
        posNo: values.posNo,
        billNo: values.billNo,
        hasPhone,
        phoneModel: hasPhone ? values.model : undefined,
        ean: hasPhone ? values.ean : undefined,
        imei: hasPhone ? values.imei : undefined,
        manualImei: hasPhone ? values.manualImei : undefined,
        phoneAmount: hasPhone ? parseFloat(values.phoneAmount) || 0 : undefined,
        hasAttach,
        attachType: hasAttach ? values.attachType : undefined,
        attachAmount: hasAttach ? parseFloat(values.attachAmount) || 0 : undefined,
        hasRcp,
        rcpPlan: hasRcp ? values.rcpPlan : undefined,
        rcpAmount: hasRcp ? parseFloat(values.rcpAmount) || 0 : undefined,
        rcpTenure: hasRcp ? String(values.rcpTenure || '') : undefined,
        totalAmount: parseFloat(values.totalBillAmount) || 0,
        grValue: parseFloat(values.grValue) || 0,
        leadsCount: parseInt(values.leadsCount, 10) || 0,
        notes: values.notes,
      };

      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        if (Array.isArray(data.issues)) {
          const fieldLabels: Record<string, string> = {
            posNo: 'POS No',
            billNo: 'Bill No',
            phoneModel: 'Model name',
            imei: 'IMEI',
            phoneAmount: 'Phone amount',
            attachType: 'Attach type',
            attachAmount: 'Attach amount',
            rcpPlan: 'RCP plan',
            rcpAmount: 'RCP amount',
            rcpTenure: 'RCP tenure',
            totalAmount: 'Total bill amount',
            grValue: 'GR value',
            leadsCount: 'Leads count',
          };
          const fieldErrors: Record<string, string> = {};
          const messages = data.issues.map((issue: { field: string; message: string }) => {
            const field = issue.field === 'phoneModel'
              ? 'model'
              : issue.field === 'totalAmount'
                ? 'totalBillAmount'
                : issue.field;
            fieldErrors[field] = issue.message;
            return `${fieldLabels[issue.field] || issue.field}: ${issue.message}`;
          });
          setErrors(fieldErrors);
          throw new Error(messages.join(' '));
        }
        throw new Error(data.error || 'Failed to submit sale');
      }

      showToast(`Sale added successfully! Tx ID: ${data.transactionId}`, 'success');
      resetForm();
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!saleType) {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <h1 className="text-2xl font-bold mb-6">Add New Sale</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4">
          <button
            type="button"
            className="card p-8 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:shadow-lg transition-all"
            onClick={() => setSaleType('PHONE')}
          >
            <div className="text-4xl mb-4">📱</div>
            <h2 className="text-xl font-bold">Phone Sale</h2>
          </button>
          <button
            type="button"
            className="card p-8 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:shadow-lg transition-all"
            onClick={() => setSaleType('ATTACH')}
          >
            <div className="text-4xl mb-4">🎧</div>
            <h2 className="text-xl font-bold">Attach/Accessory Sale</h2>
          </button>
        </div>
      </div>
    );
  }

  const phoneSteps = [
    {
      title: 'POS Details',
      isValid: !!(values.posNo.trim() && values.billNo.trim()),
      component: (
        <div className="space-y-4">
          <Input label="POS No" value={values.posNo} onChange={(e) => onChange('posNo', e.target.value)} error={errors.posNo} required />
          <Input label="Bill No" value={values.billNo} onChange={(e) => onChange('billNo', e.target.value)} error={errors.billNo} required />
        </div>
      ),
    },
    {
      title: 'Phone Details',
      isValid: !!(values.model.trim() && /^\d{15}$/.test(values.imei)),
      component: (
        <PhoneForm 
          values={values}
          onChange={onChange}
          errors={errors}
        />
      ),
    },
    {
      title: 'Attach / RCP',
      isValid: true,
      component: (
        <div className="space-y-4">
          <p>Do you want to add Attach or RCP with this phone?</p>
          <div className="grid grid-cols-2 gap-4">
            <Button variant={attachSelection === 'ATTACH' ? 'primary' : 'secondary'} onClick={() => setAttachSelection('ATTACH')}>Attach Accessory</Button>
            <Button variant={attachSelection === 'RCP' ? 'primary' : 'secondary'} onClick={() => setAttachSelection('RCP')}>RCP</Button>
            <Button variant={attachSelection === 'BOTH' ? 'primary' : 'secondary'} onClick={() => setAttachSelection('BOTH')}>Both</Button>
            <Button variant={attachSelection === 'NONE' ? 'primary' : 'secondary'} onClick={() => setAttachSelection('NONE')}>Nothing</Button>
          </div>
          
          {['ATTACH', 'BOTH'].includes(attachSelection) && (
            <div className="mt-4 p-4 border rounded">
              <h3 className="font-bold mb-2">Attach Details</h3>
              <AttachForm values={values} onChange={onChange} errors={errors} />
            </div>
          )}

          {['RCP', 'BOTH'].includes(attachSelection) && (
            <div className="mt-4 p-4 border rounded">
              <h3 className="font-bold mb-2">RCP Details</h3>
              <RcpForm values={values} onChange={onChange} errors={errors} rcpPlans={[{ label: 'Plan A', value: 'Plan A' }]} />
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Additional Counters',
      isValid: true,
      component: <CounterFields values={values} onChange={onChange} errors={errors} />,
    },
  ];

  const attachSteps = [
    {
      title: 'POS Details',
      isValid: !!(values.posNo.trim() && values.billNo.trim()),
      component: (
        <div className="space-y-4">
          <Input label="POS No" value={values.posNo} onChange={(e) => onChange('posNo', e.target.value)} error={errors.posNo} required />
          <Input label="Bill No" value={values.billNo} onChange={(e) => onChange('billNo', e.target.value)} error={errors.billNo} required />
        </div>
      ),
    },
    {
      title: 'Attach Details',
      isValid: !!(values.attachType),
      component: <AttachForm values={values} onChange={onChange} errors={errors} />,
    },
    {
      title: 'Optional RCP',
      isValid: true,
      component: (
        <div className="space-y-4">
          <p>Add RCP with this accessory sale?</p>
          <div className="flex gap-4">
            <Button variant={attachSelection === 'RCP' ? 'primary' : 'secondary'} onClick={() => setAttachSelection('RCP')}>Yes</Button>
            <Button variant={attachSelection === 'NONE' ? 'primary' : 'secondary'} onClick={() => setAttachSelection('NONE')}>No</Button>
          </div>
          {attachSelection === 'RCP' && (
            <div className="mt-4 p-4 border rounded">
              <RcpForm values={values} onChange={onChange} errors={errors} rcpPlans={[{ label: 'Plan A', value: 'Plan A' }]} />
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Counters & Review',
      isValid: true,
      component: <CounterFields values={values} onChange={onChange} errors={errors} />,
    },
  ];

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Add New Sale</h1>
        <Button variant="secondary" onClick={resetForm}>Cancel</Button>
      </div>
      <SaleWizard 
        steps={saleType === 'PHONE' ? phoneSteps : attachSteps}
        onComplete={handleSubmit}
        loading={loading}
      />
    </div>
  );
}
