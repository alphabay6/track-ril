'use client';

import React from 'react';

type Tab = {
  key: string;
  label: string;
  content?: React.ReactNode;
};

type TabsProps = {
  tabs: Tab[];
  activeTab?: string;
  defaultTab?: string;
  onChange?: (key: string) => void;
};

export const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, defaultTab, onChange }) => {
  const [selectedTab, setSelectedTab] = React.useState(defaultTab ?? tabs[0]?.key ?? '');
  const currentTab = activeTab ?? selectedTab;

  return (
    <div>
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {tabs.map((tab) => {
            const isActive = currentTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => {
                  if (activeTab === undefined) setSelectedTab(tab.key);
                  onChange?.(tab.key);
                }}
                className={`
                  whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm
                  ${isActive
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}
                `}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
      {tabs.find((tab) => tab.key === currentTab)?.content}
    </div>
  );
};
