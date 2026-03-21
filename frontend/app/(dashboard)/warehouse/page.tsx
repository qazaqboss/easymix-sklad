'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { warehouseApi } from '@/lib/api';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Modal } from '@/components/ui/modal';
import { Select, SelectItem } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import { useForm } from 'react-hook-form';
import { formatNumber, formatCurrency, formatDate } from '@/lib/utils';
import {
  Search, AlertTriangle, Plus, ArrowDownToLine, ArrowUpFromLine,
  Package, BarChart3, ScrollText, Warehouse,
} from 'lucide-react';

type TabType = 'stock' | 'receipt' | 'writeoff' | 'materials' | 'movements';

export default function WarehousePage() {
  const [tab, setTab] = useState<TabType>('stock');
  const [search, setSearch] = useState('');
  const [showMaterialModal, setShowMaterialModal] = useState(false);
  const qc = useQueryClient();
  const { success, error: toastError } = useToast();

  const { data: stock = [], isLoading: stockLoading } = useQuery({
    queryKey: ['stock'],
    queryFn: () => warehouseApi.getStock().then((r) => r.data),
    enabled: tab === 'stock',
  });

  const { data: materials = [], isLoading: materialsLoading } = useQuery({
    queryKey: ['materials'],
    queryFn: () => warehouseApi.getMaterials({}).then((r) => r.data),
    enabled: tab === 'materials' || tab === 'receipt' || tab === 'writeoff',
  });

  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: () => warehouseApi.getWarehouses().then((r) => r.data),
  });

  const { data: batches = [] } = useQuery({
    queryKey: ['batches'],
    queryFn: () => warehouseApi.getBatches().then((r) => r.data),
    enabled: tab === 'writeoff',
  });

  const { data: movements = [], isLoading: movementsLoading } = useQuery({
    queryKey: ['movements'],
    queryFn: () => warehouseApi.getMovements({}).then((r) => r.data),
    enabled: tab === 'movements',
  });

  // Material form
  const matForm = useForm({ defaultValues: { code: '', name: '', unit: 'кг', category: '', minStock: '' } });
  const receiptForm = useForm({ defaultValues: { materialId: '', warehouseId: '', quantity: '', purchasePrice: '', supplierBatch: '', expiryDate: '' } });
  const writeoffForm = useForm({ defaultValues: { batchId: '', quantity: '', reason: '' } });

  const createMaterialMut = useMutation({
    mutationFn: (data: any) => warehouseApi.createMaterial({ ...data, minStock: data.minStock ? +data.minStock : undefined }),
    onSuccess: () => { success('Материал создан'); qc.invalidateQueries({ queryKey: ['materials'] }); setShowMaterialModal(false); matForm.reset(); },
    onError: (e: any) => toastError('Ошибка', e.response?.data?.message),
  });

  const receiptMut = useMutation({
    mutationFn: (data: any) => warehouseApi.receipt({ ...data, quantity: +data.quantity, purchasePrice: +data.purchasePrice }),
    onSuccess: () => { success('Сырьё оприходовано', 'Партия создана'); qc.invalidateQueries({ queryKey: ['stock'] }); qc.invalidateQueries({ queryKey: ['batches'] }); receiptForm.reset(); setTab('stock'); },
    onError: (e: any) => toastError('Ошибка прихода', e.response?.data?.message),
  });

  const writeoffMut = useMutation({
    mutationFn: (data: any) => warehouseApi.writeoff({ ...data, quantity: +data.quantity }),
    onSuccess: () => { success('Списание выполнено'); qc.invalidateQueries({ queryKey: ['stock'] }); qc.invalidateQueries({ queryKey: ['batches'] }); writeoffForm.reset(); setTab('stock'); },
    onError: (e: any) => toastError('Ошибка списания', e.response?.data?.message),
  });

  const filtered = (stock as any[]).filter((item) =>
    item.material.name.toLowerCase().includes(search.toLowerCase()) ||
    item.material.code.toLowerCase().includes(search.toLowerCase()),
  );

  const tabs: { key: TabType; label: string; icon: React.ReactNode }[] = [
    { key: 'stock', label: 'Остатки', icon: <Package size={15} /> },
    { key: 'receipt', label: 'Приход', icon: <ArrowDownToLine size={15} /> },
    { key: 'writeoff', label: 'Списание', icon: <ArrowUpFromLine size={15} /> },
    { key: 'materials', label: 'Материалы', icon: <BarChart3 size={15} /> },
    { key: 'movements', label: 'Движения', icon: <ScrollText size={15} /> },
  ];

  const movementLabels: Record<string, string> = {
    RECEIPT: 'Приход', PRODUCTION: 'Производство', WRITEOFF: 'Списание',
    TRANSFER: 'Перемещение', ADJUSTMENT: 'Корректировка', RETURN: 'Возврат',
  };

  return (
    <div className="flex flex-col h-full">
      <Header title="Складской учёт" />
      <div className="p-6 space-y-4">

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-all ${tab === t.key ? 'bg-white shadow text-blue-700' : 'text-gray-600 hover:text-gray-900'}`}
            >
              {t.icon}{t.label}
            </button>
          ))}
        </div>

        {/* ===== STOCK ===== */}
        {tab === 'stock' && (
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Остатки на складе</CardTitle>
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                <Input placeholder="Поиск..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
              </div>
            </CardHeader>
            <CardContent>
              {stockLoading ? <div className="py-12 text-center text-gray-400">Загрузка...</div> : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-gray-50 text-gray-600">
                      {['Код', 'Материал', 'Категория', 'Кол-во', 'Резерв', 'Доступно', 'Ед.', 'Мешков (шт)', 'Статус'].map(h => (
                        <th key={h} className={`px-4 py-3 font-medium ${['Кол-во','Резерв','Доступно','Мешков (шт)'].includes(h) ? 'text-right' : 'text-left'}`}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filtered.length === 0 ? (
                      <tr><td colSpan={9} className="py-12 text-center text-gray-400">Нет данных</td></tr>
                    ) : filtered.map((item: any) => {
                      const bagsAvailable = item.material.unit === 'кг' ? Math.floor(item.totalAvailable / 25) : null;
                      return (
                        <tr key={item.material.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-mono text-xs text-gray-500">{item.material.code}</td>
                          <td className="px-4 py-3 font-semibold text-gray-900">{item.material.name}</td>
                          <td className="px-4 py-3 text-gray-700">{item.material.category}</td>
                          <td className="px-4 py-3 text-right text-gray-900">{formatNumber(item.totalQty, 1)}</td>
                          <td className="px-4 py-3 text-right text-orange-600 font-medium">{formatNumber(item.totalReserved, 1)}</td>
                          <td className="px-4 py-3 text-right font-bold text-gray-900">{formatNumber(item.totalAvailable, 1)}</td>
                          <td className="px-4 py-3 text-right text-gray-500">{item.material.unit}</td>
                          <td className="px-4 py-3 text-right">
                            {bagsAvailable !== null
                              ? <span className="font-semibold text-blue-700">{formatNumber(bagsAvailable, 0)} шт</span>
                              : <span className="text-gray-400">—</span>}
                          </td>
                          <td className="px-4 py-3">
                            {item.isCritical
                              ? <Badge variant="destructive" className="gap-1"><AlertTriangle size={10} />Критично</Badge>
                              : <Badge variant="success">Норма</Badge>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  {filtered.length > 0 && (
                    <tfoot>
                      <tr className="border-t bg-gray-50 font-semibold">
                        <td colSpan={3} className="px-4 py-2 text-gray-600">Итого</td>
                        <td className="px-4 py-2 text-right text-gray-900">{formatNumber(filtered.reduce((s: number, i: any) => s + i.totalQty, 0), 1)}</td>
                        <td className="px-4 py-2 text-right text-orange-600">{formatNumber(filtered.reduce((s: number, i: any) => s + i.totalReserved, 0), 1)}</td>
                        <td className="px-4 py-2 text-right text-gray-900">{formatNumber(filtered.reduce((s: number, i: any) => s + i.totalAvailable, 0), 1)}</td>
                        <td></td>
                        <td className="px-4 py-2 text-right text-blue-700">
                          {formatNumber(filtered.filter((i: any) => i.material.unit === 'кг').reduce((s: number, i: any) => s + Math.floor(i.totalAvailable / 25), 0), 0)} шт
                        </td>
                        <td></td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              )}
            </CardContent>
          </Card>
        )}

        {/* ===== RECEIPT ===== */}
        {tab === 'receipt' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><ArrowDownToLine size={18} />Оприходовать сырьё</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={receiptForm.handleSubmit((d) => receiptMut.mutate(d))} className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
                <div className="space-y-1.5">
                  <Label>Материал *</Label>
                  <Select value={receiptForm.watch('materialId')} onValueChange={(v) => receiptForm.setValue('materialId', v)} placeholder="Выберите материал">
                    {materials.map((m: any) => <SelectItem key={m.id} value={m.id}>{m.name} ({m.code})</SelectItem>)}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Склад *</Label>
                  <Select value={receiptForm.watch('warehouseId')} onValueChange={(v) => receiptForm.setValue('warehouseId', v)} placeholder="Выберите склад">
                    {warehouses.map((w: any) => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Количество *</Label>
                  <Input type="number" step="0.01" placeholder="0.00" {...receiptForm.register('quantity', { required: true })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Цена закупки за ед. (₸) *</Label>
                  <Input type="number" step="0.01" placeholder="0.00" {...receiptForm.register('purchasePrice', { required: true })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Партия поставщика</Label>
                  <Input placeholder="Номер партии" {...receiptForm.register('supplierBatch')} />
                </div>
                <div className="space-y-1.5">
                  <Label>Срок годности</Label>
                  <Input type="date" {...receiptForm.register('expiryDate')} />
                </div>

                {receiptForm.watch('materialId') && receiptForm.watch('quantity') && receiptForm.watch('purchasePrice') && (
                  <div className="col-span-2 p-3 bg-blue-50 rounded-lg text-sm">
                    <span className="text-blue-700 font-medium">Стоимость партии: </span>
                    <span className="text-blue-900 font-bold">
                      {formatCurrency(+receiptForm.watch('quantity') * +receiptForm.watch('purchasePrice'))}
                    </span>
                  </div>
                )}

                <div className="col-span-2 flex gap-3">
                  <Button type="submit" disabled={receiptMut.isPending}>
                    {receiptMut.isPending ? 'Сохранение...' : 'Оприходовать'}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => receiptForm.reset()}>Очистить</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* ===== WRITEOFF ===== */}
        {tab === 'writeoff' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><ArrowUpFromLine size={18} />Списание сырья</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={writeoffForm.handleSubmit((d) => writeoffMut.mutate(d))} className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
                <div className="space-y-1.5 col-span-2">
                  <Label>Партия *</Label>
                  <Select value={writeoffForm.watch('batchId')} onValueChange={(v) => writeoffForm.setValue('batchId', v)} placeholder="Выберите партию">
                    {batches.map((b: any) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.material?.name} — {b.batchNumber} (доступно: {formatNumber(b.available, 1)} {b.material?.unit})
                      </SelectItem>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Количество *</Label>
                  <Input type="number" step="0.01" placeholder="0.00" {...writeoffForm.register('quantity', { required: true })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Причина *</Label>
                  <Select value={writeoffForm.watch('reason')} onValueChange={(v) => writeoffForm.setValue('reason', v)} placeholder="Выберите причину">
                    {['Брак', 'Истечение срока годности', 'Недостача', 'Пересортица', 'Порча'].map(r => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </Select>
                </div>
                <div className="col-span-2 flex gap-3">
                  <Button type="submit" variant="destructive" disabled={writeoffMut.isPending}>
                    {writeoffMut.isPending ? 'Списание...' : 'Списать'}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => writeoffForm.reset()}>Очистить</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* ===== MATERIALS ===== */}
        {tab === 'materials' && (
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Справочник материалов</CardTitle>
              <Button onClick={() => setShowMaterialModal(true)}>
                <Plus size={16} />Новый материал
              </Button>
            </CardHeader>
            <CardContent>
              {materialsLoading ? <div className="py-12 text-center text-gray-400">Загрузка...</div> : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-gray-50 text-gray-600">
                      {['Код', 'Наименование', 'Категория', 'Ед.', 'Мин. остаток', 'Партий'].map(h => (
                        <th key={h} className="px-4 py-3 font-medium text-left">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {materials.map((m: any) => (
                      <tr key={m.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-mono text-xs text-gray-500">{m.code}</td>
                        <td className="px-4 py-3 font-medium">{m.name}</td>
                        <td className="px-4 py-3 text-gray-500">{m.category}</td>
                        <td className="px-4 py-3">{m.unit}</td>
                        <td className="px-4 py-3">{m.minStock ? formatNumber(m.minStock, 0) : '—'}</td>
                        <td className="px-4 py-3">{m._count?.batches ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        )}

        {/* ===== MOVEMENTS ===== */}
        {tab === 'movements' && (
          <Card>
            <CardHeader><CardTitle>Журнал движений</CardTitle></CardHeader>
            <CardContent>
              {movementsLoading ? <div className="py-12 text-center text-gray-400">Загрузка...</div> : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-gray-50 text-gray-600">
                      {['Дата', 'Тип', 'Материал', 'Партия', 'Количество', 'Причина'].map(h => (
                        <th key={h} className="px-4 py-3 font-medium text-left">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {movements.length === 0 ? (
                      <tr><td colSpan={6} className="py-12 text-center text-gray-400">Движений нет</td></tr>
                    ) : movements.map((mv: any) => (
                      <tr key={mv.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-500 text-xs">{formatDate(mv.createdAt)}</td>
                        <td className="px-4 py-3">
                          <Badge variant={mv.type === 'RECEIPT' ? 'success' : mv.type === 'WRITEOFF' ? 'destructive' : 'secondary'}>
                            {movementLabels[mv.type] || mv.type}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">{mv.batch?.material?.name}</td>
                        <td className="px-4 py-3 font-mono text-xs text-gray-500">{mv.batch?.batchNumber}</td>
                        <td className="px-4 py-3 font-medium">{formatNumber(mv.quantity, 1)} {mv.batch?.material?.unit}</td>
                        <td className="px-4 py-3 text-gray-500">{mv.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Создание материала */}
      <Modal open={showMaterialModal} onClose={() => setShowMaterialModal(false)} title="Новый материал">
        <form onSubmit={matForm.handleSubmit((d) => createMaterialMut.mutate(d))} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Код *</Label>
              <Input placeholder="CEM-001" {...matForm.register('code', { required: true })} />
            </div>
            <div className="space-y-1.5">
              <Label>Наименование *</Label>
              <Input placeholder="Цемент ПЦ 400" {...matForm.register('name', { required: true })} />
            </div>
            <div className="space-y-1.5">
              <Label>Единица измерения</Label>
              <Select value={matForm.watch('unit')} onValueChange={(v) => matForm.setValue('unit', v)}>
                {['кг', 'т', 'л', 'м3', 'шт'].map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Категория *</Label>
              <Select value={matForm.watch('category')} onValueChange={(v) => matForm.setValue('category', v)} placeholder="Выберите">
                {['Вяжущие', 'Заполнители', 'Добавки', 'Наполнители', 'Упаковка'].map(c => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5 col-span-2">
              <Label>Минимальный остаток (для уведомлений)</Label>
              <Input type="number" placeholder="0" {...matForm.register('minStock')} />
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="outline" onClick={() => setShowMaterialModal(false)}>Отмена</Button>
            <Button type="submit" disabled={createMaterialMut.isPending}>
              {createMaterialMut.isPending ? 'Создание...' : 'Создать'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
