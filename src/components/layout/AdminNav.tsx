'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

type AdminNavProps = {
  onClose?: () => void;
};

export const AdminNav: React.FC<AdminNavProps> = ({ onClose }) => {
  const activePath = usePathname();
  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: '📊' },
    { name: 'Staff', path: '/admin/staff', icon: '👥' },
    { name: 'Targets', path: '/admin/targets', icon: '🎯' },
    { name: 'Movement', path: '/admin/movement', icon: '📋' },
    { name: 'Reports', path: '/admin/reports', icon: '📈' },
    { name: 'Export', path: '/admin/export', icon: '📥' },
    { name: 'Settings', path: '/admin/settings', icon: '⚙️' },
  ];

  return (
    <nav className="space-y-1 p-4">
      {navItems.map((item) => {
        const isActive = activePath === item.path || activePath.startsWith(item.path + '/');
        return (
          <Link
            key={item.name}
            href={item.path}
            onClick={onClose}
            className={`
              group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors
              ${isActive
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
              }
            `}
          >
            <span className="mr-3 text-lg">{item.icon}</span>
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
};
