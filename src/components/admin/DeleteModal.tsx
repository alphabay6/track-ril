'use client';

import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

type DeleteModalProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string, releaseImei: boolean) => void;
  transaction: any;
  loading?: boolean;
};

export const DeleteModal: React.FC<DeleteModalProps> = ({
  open,
  onClose,
  onConfirm,
  transaction,
  loading,
}) => {
  const [reason, setReason] = useState('');
  const [releaseImei, setReleaseImei] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    onConfirm(reason, releaseImei);
  };

  if (!transaction) return null;

  return (
    <Modal open={open} onClose={onClose} title="Delete Transaction">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
          <p className="text-sm"><strong>ID:</strong> {transaction.transactionId}</p>
          <p className="text-sm"><strong>Type:</strong> {transaction.type}</p>
        </div>
        
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1">Reason for deletion <span className="text-red-500">*</span></label>
          <textarea
            className="input-field min-h-[100px]"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter reason..."
          />
        </div>

        {transaction.hasImei && (
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="releaseImei"
              checked={releaseImei}
              onChange={(e) => setReleaseImei(e.target.checked)}
              className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="releaseImei" className="text-sm text-gray-700">Release IMEI for future use</label>
          </div>
        )}

        <div className="flex justify-end space-x-2 pt-4">
          <Button variant="secondary" onClick={onClose} type="button" disabled={loading}>Cancel</Button>
          <Button variant="danger" type="submit" loading={loading} disabled={!reason.trim()}>Confirm Delete</Button>
        </div>
      </form>
    </Modal>
  );
};
