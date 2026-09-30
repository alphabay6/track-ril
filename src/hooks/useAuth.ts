'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

export type User = {
  id: string;
  name: string;
  employeeId: string;
  role: string;
  storeId?: string;
};

export const AUTH_USER_STORAGE_KEY = 'rd_tracker_user';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchUser = () => {
      try {
        const storedUser = localStorage.getItem(AUTH_USER_STORAGE_KEY) || localStorage.getItem('user');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
          localStorage.setItem(AUTH_USER_STORAGE_KEY, storedUser);
          localStorage.removeItem('user');
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Failed to parse user from local storage:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      console.error('Logout API failed', e);
    }
    localStorage.removeItem('rd_tracker_user');
    setUser(null);
    router.push('/login');
  }, [router]);

  return { user, loading, logout };
}
