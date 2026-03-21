'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { salesApi, crmApi, recipesApi } from '@/lib/api';
import { Modal } from '@/components/ui/modal';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectItem } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import { Plus, Trash2, ShoppingCart, Eye, TruckIcon } from 'lucide-react';

// ─── Status Config ───────────────────────────────────────────────
const STATUS_CONFIG: Record<string, { label: string; color: string; nextStatus?: string; nextLabel?: string }> = {
  DRAFT: { label: 'Черновик', color: 'bg-gray-100 text-gray-600', nextStatus: 'CONFIRMED', nextLabel: 'Подтвердить' },
  CONFIRMED: { label: 'Подтверждён', color: 'bg-blue-100 text-blue-700', nextStatus: 'READY', nextLabel: 'Готов к отгрузке' },
  IN_PRODUCTION: { label: 'В производстве', color: 'bg-yellow-100 text-yellow-700' },
  READY: { label: 'Готов', color: 'bg-green-100 text-green-700', nextStatus: 'SHIPPED', nextLabel: 'Отгрузить' },
  SHIPPED: { label: 'Отгружен', color: 'bg-purple-100 text-purple-700', nextStatus: 'COMPLETED', nextLabel: 'Завершить' },
  COMPLETED: { label: 'Завершён', color: 'bg-green-100 text-green-700' },
  CANCELLED: { label: 'Отменён', color: 'bg-red-100 text-red-600' },
};

// ─── Schemas ────────────────────────────────────────────────────
const orderSchema = z.object({
  clientId: z.string().min(1, 'Выберите клиента'),
  deliveryDate: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(z.object({
    productId: z.string().min(1, 'Выберите продукт'),
    qty: z.coerce.number().positive('Количество > 0'),
    price: z.coerce.number().positive('Цена > 0'),
  })).min(1, 'Добавьте хотя бы одну позицию'),
});

type OrderForm = z.infer<typeof orderSchema>;

// ─── Component ──────────────────────────────────────────────────
export default function SalesPage() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [cancelConfirm, setCancelConfirm] = useState<string | null>(null);
  const [tab, setTab] = useState<'orders' | 'shipments'>('orders');

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['sales-orders'],
    queryFn: () => salesApi.getOrders().then((r) => r.data),
  });

  const { data: shipments = [], isLoading: shipmentsLoading } = useQuery({
    queryKey: ['shipments'],
    queryFn: () => salesApi.getShipments().then((r) => r.data),
    enabled: tab === 'shipments',
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['crm-clients'],
    queryFn: () => crmApi.getClients().then((r) => r.data),
  });

  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: () => recipesApi.getProducts().then((r) => r.data),
  });

  const form = useForm<OrderForm>({
    resolver: zodResolver(orderSchema),
    defaultValues: { clientId: '', items: [{ productId: '', qty: 1, price: 0 }] },
  });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'items' });

  const watchedItems = form.watch('items');
  const total = watchedItems.reduce((sum, item) => sum + (item.qty || 0) * (item.price || 0), 0);

  const createMut = useMutation({
    mutationFn: (data: OrderForm) => salesApi.createOrder(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sales-orders'] });
      toast({ type: 'success', title: 'Заказ создан' });
      setCreateOpen(false);
      form.reset({ clientId: '', items: [{ productId: '', qty: 1, price: 0 }] });
    },
    onError: () => toast({ type: 'error', title: 'Ошибка создания заказа' }),
  });

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      salesApi.updateOrderStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sales-orders'] });
      toast({ type: 'success', title: 'Статус обновлён' });
      if (selectedOrder) {
        const updated = orders.find((o: any) => o.id === selectedOrder.id);
        if (updated) setSelectedOrder(updated);
      }
    },
    onError: () => toast({ type: 'error', title: 'Ошибка обновления статуса' }),
  });

  const stats = {
    total: orders.length,
    active: orders.filter((o: any) => !['COMPLETED', 'CANCELLED'].includes(o.status)).length,
    revenue: orders
      .filter((o: any) => o.status === 'COMPLETED')
      .reduce((s: number, o: any) => s + (o.totalAmount || 0), 0),
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Продажи</h1>
          <p className="text-sm text-gray-500 mt-1">Заказы клиентов и отгрузки</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="flex items-center gap-2">
          <Plus size={16} /> Новый заказ
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-blue-50 rounded-xl p-4">
          <p className="text-sm text-gray-500">Всего заказов</p>
          <p className="text-3xl font-bold text-blue-700 mt-1">{stats.total}</p>
        </div>
        <div className="bg-yellow-50 rounded-xl p-4">
          <p className="text-sm text-gray-500">Активных</p>
          <p className="text-3xl font-bold text-yellow-700 mt-1">{stats.active}</p>
        </div>
        <div className="bg-green-50 rounded-xl p-4">
          <p className="text-sm text-gray-500">Выручка (завершённые)</p>
          <p className="text-2xl font-bold text-green-700 mt-1">{stats.revenue.toLocaleString('ru-RU')} ₸</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border-b border-gray-200">
        {[
          { key: 'orders', label: `Заказы (${orders.length})` },
          { key: 'shipments', label: 'Отгрузки' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as any)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === t.key ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Orders Table */}
      {tab === 'orders' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center h-48 text-gray-400">Загрузка...</div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-gray-400">
              <ShoppingCart size={40} className="mb-3 opacity-30" />
              <p>Заказов нет</p>
              <Button variant="outline" className="mt-3" onClick={() => setCreateOpen(true)}>
                Создать первый заказ
              </Button>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                <tr>
                  <th className="px-6 py-3 text-left">Номер</th>
                  <th className="px-6 py-3 text-left">Клиент</th>
                  <th className="px-6 py-3 text-right">Сумма</th>
                  <th className="px-6 py-3 text-left">Статус</th>
                  <th className="px-6 py-3 text-left">Дата</th>
                  <th className="px-6 py-3 text-right">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((order: any) => {
                  const status = STATUS_CONFIG[order.status] || { label: order.status, color: 'bg-gray-100 text-gray-600' };
                  return (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-mono text-xs text-gray-500">{order.orderNumber || `#${order.id.slice(0, 8)}`}</td>
                      <td className="px-6 py-4 font-medium text-gray-900">{order.client?.name || '—'}</td>
                      <td className="px-6 py-4 text-right font-semibold text-gray-900">
                        {(order.totalAmount || 0).toLocaleString('ru-RU')} ₸
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-xs">
                        {new Date(order.createdAt).toLocaleDateString('ru-RU')}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => { setSelectedOrder(order); setDetailOpen(true); }}
                            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500"
                          >
                            <Eye size={15} />
                          </button>
                          {status.nextStatus && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => statusMut.mutate({ id: order.id, status: status.nextStatus! })}
                              disabled={statusMut.isPending}
                            >
                              {status.nextLabel}
                            </Button>
                          )}
                          {!['COMPLETED', 'CANCELLED'].includes(order.status) && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setCancelConfirm(order.id)}
                              className="text-red-600 border-red-200 hover:bg-red-50"
                            >
                              Отменить
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Shipments Tab */}
      {tab === 'shipments' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {shipmentsLoading ? (
            <div className="flex items-center justify-center h-48 text-gray-400">Загрузка...</div>
          ) : shipments.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-gray-400">
              <TruckIcon size={40} className="mb-3 opacity-30" />
              <p>Отгрузок нет</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                <tr>
                  <th className="px-6 py-3 text-left">Номер отгрузки</th>
                  <th className="px-6 py-3 text-left">Заказ</th>
                  <th className="px-6 py-3 text-left">Клиент</th>
                  <th className="px-6 py-3 text-left">Дата отгрузки</th>
                  <th className="px-6 py-3 text-left">Статус</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {shipments.map((s: any) => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-mono text-xs">{s.shipmentNumber || `#${s.id.slice(0, 8)}`}</td>
                    <td className="px-6 py-4">{s.order?.orderNumber || '—'}</td>
                    <td className="px-6 py-4">{s.order?.client?.name || '—'}</td>
                    <td className="px-6 py-4 text-gray-500 text-xs">{s.shippedAt ? new Date(s.shippedAt).toLocaleDateString('ru-RU') : '—'}</td>
                    <td className="px-6 py-4">
                      <span className="bg-green-100 text-green-700 text-xs px-2.5 py-1 rounded-full">
                        {s.status || 'Отгружено'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Create Order Modal */}
      <Modal open={createOpen} onClose={() => { setCreateOpen(false); form.reset({ clientId: '', items: [{ productId: '', qty: 1, price: 0 }] }); }} title="Новый заказ клиента" size="lg">
        <form onSubmit={form.handleSubmit((d) => createMut.mutate(d))} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Клиент *</label>
              <Select value={form.watch('clientId')} onValueChange={(v) => form.setValue('clientId', v)} placeholder="Выберите клиента">
                {clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </Select>
              {form.formState.errors.clientId && <p className="text-red-500 text-xs mt-1">{form.formState.errors.clientId.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Дата доставки</label>
              <input type="date" {...form.register('deliveryDate')} className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          {/* Items */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">Позиции заказа *</label>
              <Button type="button" size="sm" variant="outline" onClick={() => append({ productId: '', qty: 1, price: 0 })}>
                <Plus size={13} className="mr-1" /> Добавить
              </Button>
            </div>
            <div className="space-y-2">
              <div className="grid grid-cols-12 gap-2 text-xs text-gray-400 uppercase px-1">
                <div className="col-span-5">Продукт</div>
                <div className="col-span-3 text-right">Кол-во (кг)</div>
                <div className="col-span-3 text-right">Цена (₸/кг)</div>
                <div className="col-span-1"></div>
              </div>
              {fields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-12 gap-2 items-center">
                  <div className="col-span-5">
                    <Select
                      value={form.watch(`items.${index}.productId`)}
                      onValueChange={(v) => form.setValue(`items.${index}.productId`, v)}
                      placeholder="Продукт"
                    >
                      {products.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                    </Select>
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      step="0.001"
                      {...form.register(`items.${index}.qty`)}
                      className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="0"
                    />
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      step="0.01"
                      {...form.register(`items.${index}.price`)}
                      className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="0"
                    />
                  </div>
                  <div className="col-span-1 flex justify-center">
                    <button type="button" onClick={() => remove(index)} disabled={fields.length === 1} className="text-red-400 hover:text-red-600 disabled:opacity-30">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className="bg-gray-50 rounded-lg px-4 py-3 flex items-center justify-between">
            <span className="text-sm text-gray-600">Итого:</span>
            <span className="text-lg font-bold text-gray-900">{total.toLocaleString('ru-RU')} ₸</span>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Примечания</label>
            <textarea {...form.register('notes')} rows={2} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" placeholder="Дополнительные пожелания..." />
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="outline" onClick={() => { setCreateOpen(false); form.reset({ clientId: '', items: [{ productId: '', qty: 1, price: 0 }] }); }}>Отмена</Button>
            <Button type="submit" disabled={createMut.isPending}>{createMut.isPending ? 'Создание...' : 'Создать заказ'}</Button>
          </div>
        </form>
      </Modal>

      {/* Order Detail Modal */}
      <Modal open={detailOpen} onClose={() => { setDetailOpen(false); setSelectedOrder(null); }} title="Детали заказа" size="lg">
        {selectedOrder && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Номер заказа</p>
                <p className="font-medium">{selectedOrder.orderNumber || `#${selectedOrder.id.slice(0, 8)}`}</p>
              </div>
              <div>
                <p className="text-gray-500">Клиент</p>
                <p className="font-medium">{selectedOrder.client?.name || '—'}</p>
              </div>
              <div>
                <p className="text-gray-500">Статус</p>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_CONFIG[selectedOrder.status]?.color}`}>
                  {STATUS_CONFIG[selectedOrder.status]?.label}
                </span>
              </div>
              <div>
                <p className="text-gray-500">Итого</p>
                <p className="font-bold text-lg">{(selectedOrder.totalAmount || 0).toLocaleString('ru-RU')} ₸</p>
              </div>
            </div>

            {selectedOrder.items?.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Позиции</h3>
                <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
                  <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                    <tr>
                      <th className="px-4 py-2 text-left">Продукт</th>
                      <th className="px-4 py-2 text-right">Кол-во</th>
                      <th className="px-4 py-2 text-right">Цена</th>
                      <th className="px-4 py-2 text-right">Сумма</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {selectedOrder.items.map((item: any) => (
                      <tr key={item.id}>
                        <td className="px-4 py-2">{item.product?.name || '—'}</td>
                        <td className="px-4 py-2 text-right">{item.qty} кг</td>
                        <td className="px-4 py-2 text-right">{(item.price || 0).toLocaleString('ru-RU')} ₸</td>
                        <td className="px-4 py-2 text-right font-medium">{((item.qty || 0) * (item.price || 0)).toLocaleString('ru-RU')} ₸</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Status actions */}
            {STATUS_CONFIG[selectedOrder.status]?.nextStatus && (
              <div className="flex justify-end pt-2">
                <Button
                  onClick={() => {
                    statusMut.mutate({ id: selectedOrder.id, status: STATUS_CONFIG[selectedOrder.status].nextStatus! });
                    setDetailOpen(false);
                    setSelectedOrder(null);
                  }}
                  disabled={statusMut.isPending}
                >
                  {STATUS_CONFIG[selectedOrder.status].nextLabel}
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Cancel Confirm */}
      <ConfirmDialog
        open={!!cancelConfirm}
        onClose={() => setCancelConfirm(null)}
        onConfirm={() => { if (cancelConfirm) statusMut.mutate({ id: cancelConfirm, status: 'CANCELLED' }); setCancelConfirm(null); }}
        title="Отменить заказ"
        message="Заказ будет отменён. Это действие нельзя отменить."
        confirmLabel="Отменить заказ"
        variant="destructive"
        loading={statusMut.isPending}
      />
    </div>
  );
}
