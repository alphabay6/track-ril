'use client';

import React from 'react';
import { Badge } from '../ui/Badge';

type HeaderProps = {
  user: {
    name: string;
    employeeId: string;
    role: string;
  };
  onLogout: () => void;
  onMenuClick?: () => void;
};

export const Header: React.FC<HeaderProps> = ({ user, onLogout, onMenuClick }) => {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center">
          {onMenuClick && (
            <button
              onClick={onMenuClick}
              className="mr-4 p-2 text-gray-400 hover:text-gray-500 md:hidden"
            >
              <span className="sr-only">Open menu</span>
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}
          <h1 className="text-base sm:text-lg font-bold text-blue-700">Reliance Digital Tracker</h1>
        </div>
        <div className="flex items-center space-x-4">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-sm font-medium text-gray-900">{user.name}</span>
            <span className="text-xs text-gray-500">{user.employeeId}</span>
          </div>
          <Badge variant={user.role === 'ADMIN' ? 'danger' : 'info'}>{user.role}</Badge>
          <button
            onClick={onLogout}
            className="text-sm font-medium text-gray-500 hover:text-gray-700 ml-4 border-l pl-4 border-gray-200"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};
