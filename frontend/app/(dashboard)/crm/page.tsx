'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { crmApi } from '@/lib/api';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Select, SelectItem } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import { Plus, Phone, Mail, Building2, Search, ArrowRight, DollarSign } from 'lucide-react';

// ─── Kanban Config ─────────────────────────────────────────────
const STAGES = [
  { key: 'NEW', label: 'Новые', color: 'bg-gray-100 border-gray-300', dot: 'bg-gray-400' },
  { key: 'NEGOTIATION', label: 'Переговоры', color: 'bg-blue-50 border-blue-300', dot: 'bg-blue-500' },
  { key: 'PROPOSAL', label: 'Предложение', color: 'bg-yellow-50 border-yellow-300', dot: 'bg-yellow-500' },
  { key: 'WON', label: 'Выиграно', color: 'bg-green-50 border-green-300', dot: 'bg-green-500' },
  { key: 'LOST', label: 'Проиграно', color: 'bg-red-50 border-red-300', dot: 'bg-red-400' },
];

const CATEGORIES = ['RETAIL', 'WHOLESALE', 'BUILDER', 'GOVERNMENT', 'PARTNER'];
const CATEGORY_LABELS: Record<string, string> = {
  RETAIL: 'Розница', WHOLESALE: 'Опт', BUILDER: 'Застройщик', GOVERNMENT: 'Гос. орг.', PARTNER: 'Партнёр',
};

// ─── Schemas ────────────────────────────────────────────────────
const clientSchema = z.object({
  name: z.string().min(2, 'Минимум 2 символа'),
  category: z.string().min(1, 'Выберите категорию'),
  bin: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Неверный email').optional().or(z.literal('')),
  address: z.string().optional(),
  contactPerson: z.string().optional(),
});

const dealSchema = z.object({
  title: z.string().min(2, 'Укажите название сделки'),
  clientId: z.string().min(1, 'Выберите клиента'),
  amount: z.coerce.number().min(0, 'Сумма не может быть отрицательной'),
  stage: z.string().min(1, 'Выберите стадию'),
  notes: z.string().optional(),
});

type ClientForm = z.infer<typeof clientSchema>;
type DealForm = z.infer<typeof dealSchema>;

// ─── Component ──────────────────────────────────────────────────
export default function CrmPage() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [tab, setTab] = useState<'clients' | 'deals'>('clients');
  const [search, setSearch] = useState('');
  const [clientOpen, setClientOpen] = useState(false);
  const [dealOpen, setDealOpen] = useState(false);
  const [movingDeal, setMovingDeal] = useState<any>(null);

  const { data: clients = [], isLoading: clientsLoading } = useQuery({
    queryKey: ['crm-clients'],
    queryFn: () => crmApi.getClients().then((r) => r.data),
  });

  const { data: kanbanRaw = {}, isLoading: dealsLoading } = useQuery({
    queryKey: ['crm-kanban'],
    queryFn: () => crmApi.getDealsByStage().then((r) => r.data),
    enabled: tab === 'deals',
  });

  const clientForm = useForm<ClientForm>({ resolver: zodResolver(clientSchema) });
  const dealForm = useForm<DealForm>({ resolver: zodResolver(dealSchema), defaultValues: { stage: 'NEW', amount: 0 } });

  const createClientMut = useMutation({
    mutationFn: (data: ClientForm) => crmApi.createClient(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['crm-clients'] });
      toast({ type: 'success', title: 'Клиент добавлен' });
      setClientOpen(false);
      clientForm.reset();
    },
    onError: () => toast({ type: 'error', title: 'Ошибка создания клиента' }),
  });

  const createDealMut = useMutation({
    mutationFn: (data: DealForm) => crmApi.createDeal(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['crm-kanban'] });
      toast({ type: 'success', title: 'Сделка создана' });
      setDealOpen(false);
      dealForm.reset({ stage: 'NEW', amount: 0 });
    },
    onError: () => toast({ type: 'error', title: 'Ошибка создания сделки' }),
  });

  const moveStageMut = useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: string }) =>
      crmApi.updateDealStage(id, { stage }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['crm-kanban'] });
      toast({ type: 'success', title: 'Стадия сделки обновлена' });
      setMovingDeal(null);
    },
    onError: () => toast({ type: 'error', title: 'Ошибка обновления стадии' }),
  });

  const filteredClients = clients.filter((c: any) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.phone || '').includes(search)
  );

  const totalDeals = STAGES.reduce((acc, s) => acc + ((kanbanRaw as any)[s.key]?.length || 0), 0);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">CRM</h1>
          <p className="text-sm text-gray-500 mt-1">Клиенты и воронка продаж</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setDealOpen(true)}>
            <Plus size={15} className="mr-1" /> Новая сделка
          </Button>
          <Button onClick={() => setClientOpen(true)}>
            <Plus size={15} className="mr-1" /> Новый клиент
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border-b border-gray-200">
        {[
          { key: 'clients', label: `Клиенты (${clients.length})` },
          { key: 'deals', label: `Сделки (${totalDeals})` },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as any)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === t.key
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Clients Tab */}
      {tab === 'clients' && (
        <div className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по имени или телефону..."
              className="w-full h-10 pl-9 pr-3 rounded-md border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {clientsLoading ? (
            <div className="text-center py-16 text-gray-400">Загрузка...</div>
          ) : filteredClients.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <Building2 size={40} className="mx-auto mb-3 opacity-30" />
              <p>Клиентов нет</p>
              <Button variant="outline" className="mt-3" onClick={() => setClientOpen(true)}>
                Добавить первого клиента
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {filteredClients.map((client: any) => (
                <div key={client.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 text-sm">{client.name}</h3>
                      {client.bin && <p className="text-xs text-gray-400 mt-0.5">БИН: {client.bin}</p>}
                    </div>
                    <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                      {CATEGORY_LABELS[client.category] || client.category}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {client.phone && (
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Phone size={11} className="text-gray-400" />
                        {client.phone}
                      </div>
                    )}
                    {client.email && (
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Mail size={11} className="text-gray-400" />
                        {client.email}
                      </div>
                    )}
                    {client.contactPerson && (
                      <div className="text-xs text-gray-500">Контакт: {client.contactPerson}</div>
                    )}
                  </div>
                  <div className="flex gap-3 mt-3 pt-3 border-t border-gray-100 text-xs text-gray-400">
                    <span>{client._count?.deals || 0} сделок</span>
                    <span>{client._count?.orders || 0} заказов</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Deals / Kanban Tab */}
      {tab === 'deals' && (
        <div className="space-y-4">
          {dealsLoading ? (
            <div className="text-center py-16 text-gray-400">Загрузка...</div>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-4">
              {STAGES.map((stage) => {
                const stageDeals: any[] = (kanbanRaw as any)[stage.key] || [];
                const stageTotal = stageDeals.reduce((s: number, d: any) => s + (d.amount || 0), 0);
                return (
                  <div key={stage.key} className="flex-shrink-0 w-64">
                    <div className={`rounded-t-lg border-t-2 px-3 py-2.5 flex items-center justify-between ${stage.color}`}>
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${stage.dot}`} />
                        <span className="text-sm font-medium text-gray-700">{stage.label}</span>
                        <span className="text-xs bg-white px-1.5 py-0.5 rounded-full text-gray-500">{stageDeals.length}</span>
                      </div>
                    </div>
                    {stageTotal > 0 && (
                      <div className="bg-white border-x border-gray-200 px-3 py-1.5 text-xs text-gray-500 flex items-center gap-1">
                        <DollarSign size={11} />
                        {stageTotal.toLocaleString('ru-RU')} ₸
                      </div>
                    )}
                    <div className="bg-gray-50 border border-gray-200 rounded-b-lg min-h-40 p-2 space-y-2">
                      {stageDeals.map((deal: any) => (
                        <div key={deal.id} className="bg-white border border-gray-200 rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow">
                          <p className="text-sm font-medium text-gray-900 leading-tight">{deal.title}</p>
                          <p className="text-xs text-gray-500 mt-1">{deal.client?.name}</p>
                          {deal.amount > 0 && (
                            <p className="text-xs font-semibold text-blue-600 mt-1.5">
                              {deal.amount.toLocaleString('ru-RU')} ₸
                            </p>
                          )}
                          {/* Move to next stage button */}
                          {stage.key !== 'WON' && stage.key !== 'LOST' && (
                            <button
                              onClick={() => setMovingDeal(deal)}
                              className="mt-2 w-full flex items-center justify-center gap-1 text-xs text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded py-1 transition-colors"
                            >
                              Переместить <ArrowRight size={11} />
                            </button>
                          )}
                        </div>
                      ))}
                      {stageDeals.length === 0 && (
                        <div className="text-center py-6 text-xs text-gray-300">Пусто</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Create Client Modal */}
      <Modal open={clientOpen} onClose={() => { setClientOpen(false); clientForm.reset(); }} title="Новый клиент" size="md">
        <form onSubmit={clientForm.handleSubmit((d) => createClientMut.mutate(d))} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Наименование *</label>
              <input {...clientForm.register('name')} className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="ТОО «Название»" />
              {clientForm.formState.errors.name && <p className="text-red-500 text-xs mt-1">{clientForm.formState.errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Категория *</label>
              <Select value={clientForm.watch('category')} onValueChange={(v) => clientForm.setValue('category', v)} placeholder="Выберите">
                {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{CATEGORY_LABELS[c]}</SelectItem>)}
              </Select>
              {clientForm.formState.errors.category && <p className="text-red-500 text-xs mt-1">{clientForm.formState.errors.category.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">БИН/ИИН</label>
              <input {...clientForm.register('bin')} className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="123456789012" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Телефон</label>
              <input {...clientForm.register('phone')} className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="+7 700 000 00 00" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input {...clientForm.register('email')} type="email" className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="email@company.kz" />
              {clientForm.formState.errors.email && <p className="text-red-500 text-xs mt-1">{clientForm.formState.errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Контактное лицо</label>
              <input {...clientForm.register('contactPerson')} className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Иванов Иван" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Адрес</label>
              <input {...clientForm.register('address')} className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="г. Актобе, ул. ..." />
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="outline" onClick={() => { setClientOpen(false); clientForm.reset(); }}>Отмена</Button>
            <Button type="submit" disabled={createClientMut.isPending}>{createClientMut.isPending ? 'Сохранение...' : 'Добавить клиента'}</Button>
          </div>
        </form>
      </Modal>

      {/* Create Deal Modal */}
      <Modal open={dealOpen} onClose={() => { setDealOpen(false); dealForm.reset({ stage: 'NEW', amount: 0 }); }} title="Новая сделка" size="md">
        <form onSubmit={dealForm.handleSubmit((d) => createDealMut.mutate(d))} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Название сделки *</label>
            <input {...dealForm.register('title')} className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Поставка штукатурки, 10 тонн" />
            {dealForm.formState.errors.title && <p className="text-red-500 text-xs mt-1">{dealForm.formState.errors.title.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Клиент *</label>
            <Select value={dealForm.watch('clientId')} onValueChange={(v) => dealForm.setValue('clientId', v)} placeholder="Выберите клиента">
              {clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </Select>
            {dealForm.formState.errors.clientId && <p className="text-red-500 text-xs mt-1">{dealForm.formState.errors.clientId.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Сумма (₸)</label>
              <input type="number" {...dealForm.register('amount')} className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="0" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Стадия *</label>
              <Select value={dealForm.watch('stage')} onValueChange={(v) => dealForm.setValue('stage', v)} placeholder="Выберите стадию">
                {STAGES.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
              </Select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Заметки</label>
            <textarea {...dealForm.register('notes')} rows={2} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" placeholder="Дополнительная информация..." />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="outline" onClick={() => { setDealOpen(false); dealForm.reset({ stage: 'NEW', amount: 0 }); }}>Отмена</Button>
            <Button type="submit" disabled={createDealMut.isPending}>{createDealMut.isPending ? 'Создание...' : 'Создать сделку'}</Button>
          </div>
        </form>
      </Modal>

      {/* Move Stage Modal */}
      <Modal open={!!movingDeal} onClose={() => setMovingDeal(null)} title="Переместить сделку" size="sm">
        {movingDeal && (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">Выберите новую стадию для: <span className="font-medium">{movingDeal.title}</span></p>
            <div className="space-y-2">
              {STAGES.map((s) => (
                <button
                  key={s.key}
                  disabled={s.key === movingDeal.stage || moveStageMut.isPending}
                  onClick={() => moveStageMut.mutate({ id: movingDeal.id, stage: s.key })}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border text-sm transition-colors ${
                    s.key === movingDeal.stage
                      ? 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed'
                      : 'bg-white border-gray-200 hover:border-blue-400 hover:bg-blue-50 text-gray-700'
                  }`}
                >
                  <div className={`w-2.5 h-2.5 rounded-full ${s.dot}`} />
                  {s.label}
                  {s.key === movingDeal.stage && <span className="ml-auto text-xs text-gray-400">текущая</span>}
                </button>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
