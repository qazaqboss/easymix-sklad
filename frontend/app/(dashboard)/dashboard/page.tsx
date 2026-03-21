'use client';

import { useQuery } from '@tanstack/react-query';
import { reportsApi } from '@/lib/api';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Users, ShoppingCart, Factory, AlertTriangle, TrendingUp, Package
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

const orderStatusColors: Record<string, 'default' | 'success' | 'warning' | 'destructive' | 'secondary'> = {
  DRAFT: 'secondary',
  CONFIRMED: 'default',
  IN_PRODUCTION: 'warning',
  READY: 'success',
  SHIPPED: 'default',
  COMPLETED: 'success',
  CANCELLED: 'destructive',
};

const orderStatusLabels: Record<string, string> = {
  DRAFT: 'Черновик',
  CONFIRMED: 'Подтверждён',
  IN_PRODUCTION: 'В производстве',
  READY: 'Готов',
  SHIPPED: 'Отгружен',
  COMPLETED: 'Завершён',
  CANCELLED: 'Отменён',
};

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => reportsApi.getDashboard().then((r) => r.data),
    refetchInterval: 60000,
  });

  const stats = data?.stats;

  return (
    <div className="flex flex-col h-full">
      <Header title="Главная" />
      <div className="flex-1 p-6 space-y-6">

        {/* Stats cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard
            title="Клиентов"
            value={stats?.totalClients ?? '—'}
            icon={<Users className="text-blue-500" size={24} />}
            color="blue"
          />
          <StatCard
            title="Активных сделок"
            value={stats?.activeDeals ?? '—'}
            icon={<TrendingUp className="text-purple-500" size={24} />}
            color="purple"
          />
          <StatCard
            title="Заказов в работе"
            value={stats?.pendingOrders ?? '—'}
            icon={<ShoppingCart className="text-orange-500" size={24} />}
            color="orange"
          />
          <StatCard
            title="В производстве"
            value={stats?.productionInProgress ?? '—'}
            icon={<Factory className="text-green-500" size={24} />}
            color="green"
          />
          <StatCard
            title="Критич. остатков"
            value={stats?.lowStockMaterials ?? '—'}
            icon={<AlertTriangle className="text-red-500" size={24} />}
            color="red"
            alert={stats?.lowStockMaterials > 0}
          />
        </div>

        {/* Recent orders */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart size={18} />
              Последние заказы
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="py-8 text-center text-gray-400">Загрузка...</div>
            ) : data?.recentOrders?.length === 0 ? (
              <div className="py-8 text-center text-gray-400">Заказов нет</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 text-gray-500 font-medium">Номер</th>
                      <th className="text-left py-2 text-gray-500 font-medium">Клиент</th>
                      <th className="text-left py-2 text-gray-500 font-medium">Сумма</th>
                      <th className="text-left py-2 text-gray-500 font-medium">Статус</th>
                      <th className="text-left py-2 text-gray-500 font-medium">Дата</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.recentOrders?.map((order: any) => (
                      <tr key={order.id} className="border-b hover:bg-gray-50">
                        <td className="py-2.5 font-mono text-xs">{order.orderNumber}</td>
                        <td className="py-2.5">{order.client?.name}</td>
                        <td className="py-2.5">{formatCurrency(order.totalAmount)}</td>
                        <td className="py-2.5">
                          <Badge variant={orderStatusColors[order.status] || 'secondary'}>
                            {orderStatusLabels[order.status] || order.status}
                          </Badge>
                        </td>
                        <td className="py-2.5 text-gray-500">{formatDate(order.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  alert = false,
}: {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  alert?: boolean;
}) {
  return (
    <Card className={alert ? 'border-red-200 bg-red-50' : ''}>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
          </div>
          <div className="p-3 rounded-lg bg-gray-100">{icon}</div>
        </div>
      </CardContent>
    </Card>
  );
}
