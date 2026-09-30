'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { TargetProgress } from '@/components/dashboard/TargetProgress';
import { RecentSales } from '@/components/dashboard/RecentSales';
import { Tabs } from '@/components/ui/Tabs';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';

export default function StaffDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await fetch('/api/staff/dashboard');
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="flex justify-center p-8"><Spinner size="lg" /></div>;
  }

  const getMetricsArray = (metricsObj: any = {}) => {
    return Object.entries(metricsObj).map(([key, value]: [string, any]) => ({
      title: key === 'grCount' ? 'GR Count' : key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1').trim(),
      target: value.target || 0,
      achieved: value.achieved || 0,
      percentage: value.percentage !== undefined ? value.percentage : null,
    }));
  };

  const tabs = [
    {
      key: 'today',
      label: 'Today',
      content: data?.today ? (
        <div className="mt-4">
          <TargetProgress metrics={getMetricsArray(data.today.metrics)} />
        </div>
      ) : <p className="p-4 text-gray-500">No data available for today.</p>
    },
    {
      key: 'thisWeek',
      label: 'This Week',
      content: data?.thisWeek ? (
        <div className="mt-4">
          <TargetProgress metrics={getMetricsArray(data.thisWeek.metrics)} />
        </div>
      ) : <p className="p-4 text-gray-500">No data available for this week.</p>
    },
    {
      key: 'thisMonth',
      label: 'This Month',
      content: data?.thisMonth ? (
        <div className="mt-4">
          <TargetProgress metrics={getMetricsArray(data.thisMonth.metrics)} />
        </div>
      ) : <p className="p-4 text-gray-500">No data available for this month.</p>
    }
  ];

  const currentDate = new Date();
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome, {user?.name}</h1>
          <p className="text-gray-600">
            {format(currentDate, 'dd-MMM-yyyy')} | {format(currentDate, 'EEEE')} | Store: {user?.storeId} | ID: {user?.employeeId}
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => router.push('/staff/add-sale')}>Add Sale</Button>
          <Button variant="secondary" onClick={() => router.push('/staff/export')}>Export</Button>
        </div>
      </div>

      <Card className="p-4">
        <Tabs tabs={tabs} defaultTab="today" />
      </Card>

      <div className="mt-8">
        <RecentSales sales={data?.recentSales || []} />
      </div>
    </div>
  );
}
