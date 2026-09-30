'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { useToast } from '@/hooks/useToast';
import { AUTH_USER_STORAGE_KEY, useAuth } from '@/hooks/useAuth';

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();

  const requirements = {
    length: newPassword.length >= 8,
    uppercase: /[A-Z]/.test(newPassword),
    lowercase: /[a-z]/.test(newPassword),
    number: /[0-9]/.test(newPassword),
    special: /[\W_]/.test(newPassword),
  };

  const allRequirementsMet = Object.values(requirements).every(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allRequirementsMet) {
      showToast('Please meet all password requirements', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to change password');

      showToast('Password changed successfully', 'success');
      
      // Update local storage
      if (user) {
        const updatedUser = { ...user, mustChangePassword: false };
        localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(updatedUser));
        router.push(updatedUser.role === 'ADMIN' ? '/admin/dashboard' : '/staff/dashboard');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return <div>Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Change Password
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          You must change your password before continuing.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <Card className="py-8 px-4 sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <Input
              label="Current Password"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            
            <Input
              label="New Password"
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            
            <div className="text-sm">
              <p className="font-medium text-gray-700 mb-1">Requirements:</p>
              <ul className="space-y-1">
                <li className={`flex items-center ${requirements.length ? 'text-green-600' : 'text-gray-500'}`}>
                  <span className="mr-2">{requirements.length ? '✓' : '○'}</span> Min 8 characters
                </li>
                <li className={`flex items-center ${requirements.uppercase ? 'text-green-600' : 'text-gray-500'}`}>
                  <span className="mr-2">{requirements.uppercase ? '✓' : '○'}</span> One uppercase letter
                </li>
                <li className={`flex items-center ${requirements.lowercase ? 'text-green-600' : 'text-gray-500'}`}>
                  <span className="mr-2">{requirements.lowercase ? '✓' : '○'}</span> One lowercase letter
                </li>
                <li className={`flex items-center ${requirements.number ? 'text-green-600' : 'text-gray-500'}`}>
                  <span className="mr-2">{requirements.number ? '✓' : '○'}</span> One number
                </li>
                <li className={`flex items-center ${requirements.special ? 'text-green-600' : 'text-gray-500'}`}>
                  <span className="mr-2">{requirements.special ? '✓' : '○'}</span> One special character
                </li>
              </ul>
            </div>

            <Input
              label="Confirm New Password"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <div>
              <Button type="submit" className="w-full" disabled={loading || !allRequirementsMet}>
                {loading ? 'Changing...' : 'Change Password'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
