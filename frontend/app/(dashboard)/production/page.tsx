'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { productionApi, recipesApi, warehouseApi } from '@/lib/api';
import { Modal } from '@/components/ui/modal';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectItem } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import { Plus, Play, CheckCircle, XCircle, Eye, Package, Clock } from 'lucide-react';

const createOrderSchema = z.object({
  productId: z.string().min(1, 'Выберите продукт'),
  recipeId: z.string().min(1, 'Выберите рецептуру'),
  plannedQty: z.coerce.number().positive('Количество должно быть больше 0'),
  plannedStart: z.string().min(1, 'Укажите дату начала'),
  plannedEnd: z.string().min(1, 'Укажите дату окончания'),
});

const completeOrderSchema = z.object({
  actualQty: z.coerce.number().positive('Количество должно быть больше 0'),
  warehouseId: z.string().min(1, 'Выберите склад'),
});

type CreateOrderForm = z.infer<typeof createOrderSchema>;
type CompleteOrderForm = z.infer<typeof completeOrderSchema>;

const STATUS_CONFIG = {
  PLANNED: { label: 'Запланировано', color: 'bg-gray-100 text-gray-700', icon: Clock },
  IN_PROGRESS: { label: 'В работе', color: 'bg-blue-100 text-blue-700', icon: Play },
  COMPLETED: { label: 'Завершено', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  CANCELLED: { label: 'Отменено', color: 'bg-red-100 text-red-700', icon: XCircle },
};

export default function ProductionPage() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const [createOpen, setCreateOpen] = useState(false);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [startConfirm, setStartConfirm] = useState<string | null>(null);
  const [cancelConfirm, setCancelConfirm] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [selectedProductId, setSelectedProductId] = useState('');

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['production-orders'],
    queryFn: () => productionApi.getOrders().then((r) => r.data),
  });

  const { data: recipes = [] } = useQuery({
    queryKey: ['recipes'],
    queryFn: () => recipesApi.getRecipes().then((r) => r.data),
  });

  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: () => warehouseApi.getWarehouses().then((r) => r.data),
  });

  const filteredRecipes = selectedProductId
    ? recipes.filter((r: any) => r.productId === selectedProductId)
    : recipes;

  const uniqueProducts = Array.from(
    new Map(recipes.map((r: any) => [r.productId, { id: r.productId, name: r.productName || r.product?.name }])).values()
  );

  const createForm = useForm<CreateOrderForm>({ resolver: zodResolver(createOrderSchema) });
  const completeForm = useForm<CompleteOrderForm>({ resolver: zodResolver(completeOrderSchema) });

  const createMut = useMutation({
    mutationFn: (data: CreateOrderForm) => productionApi.createOrder(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['production-orders'] });
      toast({ type: 'success', title: 'Производственное задание создано' });
      setCreateOpen(false);
      createForm.reset();
      setSelectedProductId('');
    },
    onError: () => toast({ type: 'error', title: 'Ошибка создания задания' }),
  });

  const startMut = useMutation({
    mutationFn: (id: string) => productionApi.startOrder(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['production-orders'] });
      toast({ type: 'success', title: 'Задание запущено в производство' });
      setStartConfirm(null);
    },
    onError: () => toast({ type: 'error', title: 'Ошибка запуска задания' }),
  });

  const completeMut = useMutation({
    mutationFn: ({ id, data }: { id: string; data: CompleteOrderForm }) =>
      productionApi.completeOrder(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['production-orders'] });
      toast({ type: 'success', title: 'Задание завершено, продукция оприходована' });
      setCompleteOpen(false);
      setSelectedOrder(null);
      completeForm.reset();
    },
    onError: () => toast({ type: 'error', title: 'Ошибка завершения задания' }),
  });

  const cancelMut = useMutation({
    mutationFn: (id: string) => productionApi.cancelOrder(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['production-orders'] });
      toast({ type: 'warning', title: 'Задание отменено' });
      setCancelConfirm(null);
    },
    onError: () => toast({ type: 'error', title: 'Ошибка отмены задания' }),
  });

  const onCreateSubmit = createForm.handleSubmit((data) => createMut.mutate(data));
  const onCompleteSubmit = completeForm.handleSubmit((data) =>
    completeMut.mutate({ id: selectedOrder.id, data })
  );

  const stats = {
    planned: orders.filter((o: any) => o.status === 'PLANNED').length,
    inProgress: orders.filter((o: any) => o.status === 'IN_PROGRESS').length,
    completed: orders.filter((o: any) => o.status === 'COMPLETED').length,
    cancelled: orders.filter((o: any) => o.status === 'CANCELLED').length,
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Производство</h1>
          <p className="text-sm text-gray-500 mt-1">Управление производственными заданиями</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="flex items-center gap-2">
          <Plus size={16} />
          Новое задание
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Запланировано', value: stats.planned, color: 'text-gray-700', bg: 'bg-gray-50' },
          { label: 'В работе', value: stats.inProgress, color: 'text-blue-700', bg: 'bg-blue-50' },
          { label: 'Завершено', value: stats.completed, color: 'text-green-700', bg: 'bg-green-50' },
          { label: 'Отменено', value: stats.cancelled, color: 'text-red-700', bg: 'bg-red-50' },
        ].map((s) => (
          <div key={s.label} className={`${s.bg} rounded-xl p-4`}>
            <p className="text-sm text-gray-500">{s.label}</p>
            <p className={`text-3xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Производственные задания</h2>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center h-48 text-gray-400">Загрузка...</div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-gray-400">
            <Package size={40} className="mb-3 opacity-30" />
            <p>Нет производственных заданий</p>
            <Button variant="outline" className="mt-3" onClick={() => setCreateOpen(true)}>
              Создать первое задание
            </Button>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
              <tr>
                <th className="px-6 py-3 text-left">№ Задания</th>
                <th className="px-6 py-3 text-left">Продукт</th>
                <th className="px-6 py-3 text-left">Рецептура</th>
                <th className="px-6 py-3 text-right">Плановое кол-во</th>
                <th className="px-6 py-3 text-right">Фактическое</th>
                <th className="px-6 py-3 text-left">Дата начала</th>
                <th className="px-6 py-3 text-left">Статус</th>
                <th className="px-6 py-3 text-right">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((order: any) => {
                const status = STATUS_CONFIG[order.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.PLANNED;
                const StatusIcon = status.icon;
                return (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-mono text-xs text-gray-500">#{order.id.slice(0, 8)}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {order.recipe?.product?.name || '—'}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {order.recipe?.name || '—'} v{order.recipe?.version || '1'}
                    </td>
                    <td className="px-6 py-4 text-right text-gray-900">{order.plannedQty} кг</td>
                    <td className="px-6 py-4 text-right text-gray-600">
                      {order.actualQty ? `${order.actualQty} кг` : '—'}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {order.plannedStart ? new Date(order.plannedStart).toLocaleDateString('ru-RU') : '—'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                        <StatusIcon size={12} />
                        {status.label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => { setSelectedOrder(order); setDetailOpen(true); }}
                          className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500"
                          title="Детали"
                        >
                          <Eye size={15} />
                        </button>
                        {order.status === 'PLANNED' && (
                          <>
                            <Button size="sm" variant="outline" onClick={() => setStartConfirm(order.id)} className="text-blue-600 border-blue-200 hover:bg-blue-50">
                              <Play size={13} className="mr-1" />
                              Запустить
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => setCancelConfirm(order.id)} className="text-red-600 border-red-200 hover:bg-red-50">
                              Отменить
                            </Button>
                          </>
                        )}
                        {order.status === 'IN_PROGRESS' && (
                          <>
                            <Button size="sm" onClick={() => { setSelectedOrder(order); setCompleteOpen(true); }} className="bg-green-600 hover:bg-green-700 text-white">
                              <CheckCircle size={13} className="mr-1" />
                              Завершить
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => setCancelConfirm(order.id)} className="text-red-600 border-red-200 hover:bg-red-50">
                              Отменить
                            </Button>
                          </>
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

      {/* Create Order Modal */}
      <Modal open={createOpen} onClose={() => { setCreateOpen(false); createForm.reset(); setSelectedProductId(''); }} title="Новое производственное задание" size="md">
        <form onSubmit={onCreateSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Продукт</label>
            <Select
              value={selectedProductId}
              onValueChange={(v) => {
                setSelectedProductId(v);
                createForm.setValue('productId', v);
                createForm.setValue('recipeId', '');
              }}
              placeholder="Выберите продукт"
            >
              {uniqueProducts.map((p: any) => (
                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
              ))}
            </Select>
            {createForm.formState.errors.productId && (
              <p className="text-red-500 text-xs mt-1">{createForm.formState.errors.productId.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Рецептура</label>
            <Select
              value={createForm.watch('recipeId')}
              onValueChange={(v) => createForm.setValue('recipeId', v)}
              placeholder="Выберите рецептуру"
              disabled={!selectedProductId}
            >
              {filteredRecipes.map((r: any) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.name} v{r.version} {r.isActive ? '(активная)' : ''}
                </SelectItem>
              ))}
            </Select>
            {createForm.formState.errors.recipeId && (
              <p className="text-red-500 text-xs mt-1">{createForm.formState.errors.recipeId.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Плановое количество (кг)</label>
            <input
              type="number"
              step="0.001"
              {...createForm.register('plannedQty')}
              className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
            {createForm.formState.errors.plannedQty && (
              <p className="text-red-500 text-xs mt-1">{createForm.formState.errors.plannedQty.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Дата начала</label>
              <input type="date" {...createForm.register('plannedStart')} className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {createForm.formState.errors.plannedStart && (
                <p className="text-red-500 text-xs mt-1">{createForm.formState.errors.plannedStart.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Дата окончания</label>
              <input type="date" {...createForm.register('plannedEnd')} className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {createForm.formState.errors.plannedEnd && (
                <p className="text-red-500 text-xs mt-1">{createForm.formState.errors.plannedEnd.message}</p>
              )}
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="outline" onClick={() => { setCreateOpen(false); createForm.reset(); setSelectedProductId(''); }}>
              Отмена
            </Button>
            <Button type="submit" disabled={createMut.isPending}>
              {createMut.isPending ? 'Создание...' : 'Создать задание'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Complete Order Modal */}
      <Modal open={completeOpen} onClose={() => { setCompleteOpen(false); setSelectedOrder(null); completeForm.reset(); }} title="Завершить производственное задание" size="md">
        {selectedOrder && (
          <form onSubmit={onCompleteSubmit} className="space-y-4">
            <div className="bg-blue-50 rounded-lg p-4 text-sm">
              <p className="font-medium text-blue-900">{selectedOrder.recipe?.product?.name}</p>
              <p className="text-blue-700 mt-1">Плановое кол-во: <span className="font-semibold">{selectedOrder.plannedQty} кг</span></p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Фактически произведено (кг)</label>
              <input
                type="number"
                step="0.001"
                {...completeForm.register('actualQty')}
                defaultValue={selectedOrder.plannedQty}
                className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {completeForm.formState.errors.actualQty && (
                <p className="text-red-500 text-xs mt-1">{completeForm.formState.errors.actualQty.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Склад готовой продукции</label>
              <Select
                value={completeForm.watch('warehouseId')}
                onValueChange={(v) => completeForm.setValue('warehouseId', v)}
                placeholder="Выберите склад"
              >
                {warehouses.map((w: any) => (
                  <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
                ))}
              </Select>
              {completeForm.formState.errors.warehouseId && (
                <p className="text-red-500 text-xs mt-1">{completeForm.formState.errors.warehouseId.message}</p>
              )}
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <Button type="button" variant="outline" onClick={() => { setCompleteOpen(false); setSelectedOrder(null); completeForm.reset(); }}>
                Отмена
              </Button>
              <Button type="submit" disabled={completeMut.isPending} className="bg-green-600 hover:bg-green-700">
                {completeMut.isPending ? 'Завершение...' : 'Завершить и оприходовать'}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Detail Modal */}
      <Modal open={detailOpen} onClose={() => { setDetailOpen(false); setSelectedOrder(null); }} title="Детали задания" size="lg">
        {selectedOrder && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Продукт</p>
                <p className="font-medium">{selectedOrder.recipe?.product?.name || '—'}</p>
              </div>
              <div>
                <p className="text-gray-500">Рецептура</p>
                <p className="font-medium">{selectedOrder.recipe?.name} v{selectedOrder.recipe?.version}</p>
              </div>
              <div>
                <p className="text-gray-500">Плановое кол-во</p>
                <p className="font-medium">{selectedOrder.plannedQty} кг</p>
              </div>
              <div>
                <p className="text-gray-500">Фактическое кол-во</p>
                <p className="font-medium">{selectedOrder.actualQty ? `${selectedOrder.actualQty} кг` : '—'}</p>
              </div>
            </div>

            {selectedOrder.reservations?.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Резервирование материалов</h3>
                <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
                  <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                    <tr>
                      <th className="px-4 py-2 text-left">Материал</th>
                      <th className="px-4 py-2 text-right">Зарезервировано</th>
                      <th className="px-4 py-2 text-right">Использовано</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {selectedOrder.reservations.map((res: any) => (
                      <tr key={res.id}>
                        <td className="px-4 py-2">{res.batch?.material?.name || '—'}</td>
                        <td className="px-4 py-2 text-right">{res.reservedQty} кг</td>
                        <td className="px-4 py-2 text-right">{res.usedQty ? `${res.usedQty} кг` : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Confirm Dialogs */}
      <ConfirmDialog
        open={!!startConfirm}
        onClose={() => setStartConfirm(null)}
        onConfirm={() => startConfirm && startMut.mutate(startConfirm)}
        title="Запустить задание"
        message="Будут зарезервированы материалы по рецептуре (FIFO). Продолжить?"
        confirmLabel="Запустить"
        loading={startMut.isPending}
      />
      <ConfirmDialog
        open={!!cancelConfirm}
        onClose={() => setCancelConfirm(null)}
        onConfirm={() => cancelConfirm && cancelMut.mutate(cancelConfirm)}
        title="Отменить задание"
        message="Задание будет отменено, резервирование материалов будет снято. Продолжить?"
        confirmLabel="Отменить задание"
        variant="destructive"
        loading={cancelMut.isPending}
      />
    </div>
  );
}
