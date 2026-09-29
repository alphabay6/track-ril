'use client';

import React from 'react';
import Link from 'next/link';

type StaffNavProps = {
  activePath: string;
};

export const StaffNav: React.FC<StaffNavProps> = ({ activePath }) => {
  const navItems = [
    { name: 'Dashboard', path: '/staff', icon: '🏠' },
    { name: 'Add Sale', path: '/staff/sales/new', icon: '➕' },
    { name: 'History', path: '/staff/history', icon: '⏱️' },
    { name: 'Export', path: '/staff/export', icon: '📥' },
  ];

  return (
    <nav className="space-y-1 p-4">
      {navItems.map((item) => {
        const isActive = activePath === item.path;
        return (
          <Link
            key={item.name}
            href={item.path}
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
