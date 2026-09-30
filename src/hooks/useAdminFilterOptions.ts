'use client';

import { useEffect, useState } from 'react';

export type AdminFilterOption = { label: string; value: string; storeId?: string };

export function useAdminFilterOptions() {
  const [staffList, setStaffList] = useState<AdminFilterOption[]>([]);
  const [stores, setStores] = useState<AdminFilterOption[]>([]);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [staffResponse, storesResponse] = await Promise.all([
          fetch('/api/admin/staff?limit=500'),
          fetch('/api/admin/settings/stores'),
        ]);
        const [staffData, storesData] = await Promise.all([
          staffResponse.ok ? staffResponse.json() : Promise.resolve({ entries: [] }),
          storesResponse.ok ? storesResponse.json() : Promise.resolve({ stores: [] }),
        ]);

        const staff = Array.isArray(staffData?.entries) ? staffData.entries : [];
        const storeRows = Array.isArray(storesData?.stores) ? storesData.stores : [];

        setStaffList(staff
          .filter((user: any) => user.role === 'STAFF' && Boolean(user.isActive))
          .map((user: any) => ({
            label: `${user.name} (${user.employeeId})`,
            value: String(user.id),
            storeId: user.storeId ? String(user.storeId) : '',
          })));
        setStores(storeRows
          .filter((store: any) => store.status === 'ACTIVE')
          .map((store: any) => ({
            label: `${store.cluster_name ? `${store.cluster_name} / ` : ''}${store.code} - ${store.name}`,
            value: String(store.id),
          })));
      } catch (error) {
        console.error('Failed to load admin filter options:', error);
      }
    };

    loadOptions();
  }, []);

  return { staffList, stores };
}