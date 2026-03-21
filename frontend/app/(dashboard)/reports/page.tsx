'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { reportsApi } from '@/lib/api';
import { formatNumber, formatCurrency, formatDate } from '@/lib/utils';
import { BarChart3, Package, Factory, ShoppingCart, AlertTriangle, TrendingUp } from 'lucide-react';

type ReportType = 'stock' | 'production' | 'sales';

export default function ReportsPage() {
  const [activeReport, setActiveReport] = useState<ReportType>('stock');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const { data: stock = [], isLoading: stockLoading } = useQuery({
    queryKey: ['report-stock'],
    queryFn: () => reportsApi.getStock().then((r) => r.data),
    enabled: activeReport === 'stock',
  });

  const { data: production = [], isLoading: prodLoading } = useQuery({
    queryKey: ['report-production', dateFrom, dateTo],
    queryFn: () => reportsApi.getProduction(dateFrom || dateTo ? { from: dateFrom, to: dateTo } : undefined).then((r) => r.data),
    enabled: activeReport === 'production',
  });

  const { data: sales, isLoading: salesLoading } = useQuery({
    queryKey: ['report-sales', dateFrom, dateTo],
    queryFn: () => reportsApi.getSales(dateFrom || dateTo ? { from: dateFrom, to: dateTo } : undefined).then((r) => r.data),
    enabled: activeReport === 'sales',
  });

  const reportTabs = [
    { key: 'stock' as const, label: 'Остатки склада', icon: Package },
    { key: 'production' as const, label: 'Производство', icon: Factory },
    { key: 'sales' as const, label: 'Продажи', icon: ShoppingCart },
  ];

  const criticalCount = (stock as any[]).filter((s) => s.isCritical).length;
  const stockTotal = (stock as any[]).reduce((acc, s) => acc + (s.totalValue || 0), 0);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Отчёты</h1>
          <p className="text-sm text-gray-500 mt-1">Аналитика и отчётность по всем модулям</p>
        </div>
        {(activeReport === 'production' || activeReport === 'sales') && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Период:</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="h-9 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-gray-400">—</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="h-9 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-2">
        {reportTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveReport(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeReport === tab.key
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Stock Report */}
      {activeReport === 'stock' && (
        <div className="space-y-4">
          {/* Summary */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <p className="text-sm text-gray-500">Позиций на складе</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{(stock as any[]).length}</p>
            </div>
            <div className="bg-red-50 border border-red-100 rounded-xl p-4">
              <p className="text-sm text-gray-500">Критические остатки</p>
              <p className="text-3xl font-bold text-red-600 mt-1">{criticalCount}</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <p className="text-sm text-gray-500">Стоимость склада</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(stockTotal)}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Остатки материалов</h2>
            </div>
            {stockLoading ? (
              <div className="flex items-center justify-center h-40 text-gray-400">Загрузка...</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-3 text-left">Материал</th>
                    <th className="px-6 py-3 text-left">Категория</th>
                    <th className="px-6 py-3 text-right">Кол-во</th>
                    <th className="px-6 py-3 text-right">Доступно</th>
                    <th className="px-6 py-3 text-right">Стоимость</th>
                    <th className="px-6 py-3 text-center">Статус</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(stock as any[]).length === 0 ? (
                    <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-400">Нет данных</td></tr>
                  ) : (stock as any[]).map((item) => (
                    <tr key={item.material?.id || item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900">{item.material?.name}</p>
                        <p className="text-xs text-gray-400">{item.material?.code}</p>
                      </td>
                      <td className="px-6 py-4 text-gray-500">{item.material?.category}</td>
                      <td className="px-6 py-4 text-right">{formatNumber(item.totalQty)} {item.material?.unit}</td>
                      <td className="px-6 py-4 text-right font-medium">{formatNumber(item.totalAvailable)} {item.material?.unit}</td>
                      <td className="px-6 py-4 text-right">{formatCurrency(item.totalValue || 0)}</td>
                      <td className="px-6 py-4 text-center">
                        {item.isCritical ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs">
                            <AlertTriangle size={11} /> Критично
                          </span>
                        ) : (
                          <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">Норма</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Production Report */}
      {activeReport === 'production' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Производство (план-факт)</h2>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <TrendingUp size={16} />
              {(production as any[]).length} заданий
            </div>
          </div>
          {prodLoading ? (
            <div className="flex items-center justify-center h-40 text-gray-400">Загрузка...</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                <tr>
                  <th className="px-6 py-3 text-left">Задание</th>
                  <th className="px-6 py-3 text-left">Продукция</th>
                  <th className="px-6 py-3 text-right">План (кг)</th>
                  <th className="px-6 py-3 text-right">Факт (кг)</th>
                  <th className="px-6 py-3 text-right">Отклонение</th>
                  <th className="px-6 py-3 text-left">Статус</th>
                  <th className="px-6 py-3 text-left">Дата</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(production as any[]).length === 0 ? (
                  <tr><td colSpan={7} className="px-6 py-12 text-center text-gray-400">Нет данных за выбранный период</td></tr>
                ) : (production as any[]).map((order) => {
                  const variance = order.actualQty != null ? order.actualQty - order.plannedQty : null;
                  return (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-mono text-xs text-gray-500">#{order.id?.slice(0, 8)}</td>
                      <td className="px-6 py-4 font-medium">{order.recipe?.product?.name || order.product?.name || '—'}</td>
                      <td className="px-6 py-4 text-right">{formatNumber(order.plannedQty)}</td>
                      <td className="px-6 py-4 text-right">{order.actualQty != null ? formatNumber(order.actualQty) : '—'}</td>
                      <td className="px-6 py-4 text-right">
                        {variance != null ? (
                          <span className={variance >= 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                            {variance > 0 ? '+' : ''}{formatNumber(variance)}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          order.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                          order.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' :
                          order.status === 'CANCELLED' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-600'
                        }`}>{order.status}</span>
                      </td>
                      <td className="px-6 py-4 text-gray-400 text-xs">{formatDate(order.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Sales Report */}
      {activeReport === 'sales' && (
        <div className="space-y-4">
          {!salesLoading && sales && (
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white border border-gray-200 rounded-xl p-5">
                <p className="text-sm text-gray-500">Выручка</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(sales.totalAmount || 0)}</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-xl p-5">
                <p className="text-sm text-gray-500">Заказов</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{sales.orderCount || 0}</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-xl p-5">
                <p className="text-sm text-gray-500">Средний чек</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {sales.orderCount ? formatCurrency((sales.totalAmount || 0) / sales.orderCount) : '—'}
                </p>
              </div>
            </div>
          )}

          {salesLoading && (
            <div className="flex items-center justify-center h-40 text-gray-400">Загрузка...</div>
          )}

          {!salesLoading && sales?.orders?.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">Детализация по заказам</h2>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-3 text-left">Номер</th>
                    <th className="px-6 py-3 text-left">Клиент</th>
                    <th className="px-6 py-3 text-right">Сумма</th>
                    <th className="px-6 py-3 text-left">Статус</th>
                    <th className="px-6 py-3 text-left">Дата</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sales.orders.map((order: any) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-mono text-xs">{order.orderNumber}</td>
                      <td className="px-6 py-4">{order.client?.name}</td>
                      <td className="px-6 py-4 text-right font-medium">{formatCurrency(order.totalAmount || 0)}</td>
                      <td className="px-6 py-4">
                        <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">{order.status}</span>
                      </td>
                      <td className="px-6 py-4 text-gray-400 text-xs">{formatDate(order.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
