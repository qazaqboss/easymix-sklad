'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { usersApi, authApi } from '@/lib/api';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Select, SelectItem } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import { useAuthStore } from '@/store/auth.store';
import { Plus, User, Shield } from 'lucide-react';

const ROLES = [
  { value: 'ADMIN', label: 'Администратор' },
  { value: 'PRODUCTION_MANAGER', label: 'Менеджер производства' },
  { value: 'WAREHOUSE', label: 'Кладовщик' },
  { value: 'SALES_MANAGER', label: 'Менеджер продаж' },
  { value: 'ACCOUNTANT', label: 'Бухгалтер' },
  { value: 'DIRECTOR', label: 'Директор' },
  { value: 'USER', label: 'Пользователь' },
];

const ROLE_COLORS: Record<string, string> = {
  ADMIN: 'bg-red-100 text-red-700',
  PRODUCTION_MANAGER: 'bg-blue-100 text-blue-700',
  WAREHOUSE: 'bg-yellow-100 text-yellow-700',
  SALES_MANAGER: 'bg-green-100 text-green-700',
  ACCOUNTANT: 'bg-purple-100 text-purple-700',
  DIRECTOR: 'bg-gray-100 text-gray-700',
  USER: 'bg-gray-100 text-gray-500',
};

const createUserSchema = z.object({
  name: z.string().min(2, 'Минимум 2 символа'),
  email: z.string().email('Неверный email'),
  password: z.string().min(6, 'Минимум 6 символов'),
  role: z.string().min(1, 'Выберите роль'),
});

type CreateUserForm = z.infer<typeof createUserSchema>;

export default function UsersPage() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { user: currentUser } = useAuthStore();
  const [createOpen, setCreateOpen] = useState(false);

  const isAdmin = currentUser?.role === 'ADMIN';

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => usersApi.getAll().then((r) => r.data),
  });

  const form = useForm<CreateUserForm>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { role: 'USER' },
  });

  const createMut = useMutation({
    mutationFn: (data: CreateUserForm) => authApi.register(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      toast({ type: 'success', title: 'Пользователь создан' });
      setCreateOpen(false);
      form.reset({ role: 'USER' });
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || 'Ошибка создания пользователя';
      toast({ type: 'error', title: msg });
    },
  });

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Пользователи</h1>
          <p className="text-sm text-gray-500 mt-1">Управление доступом и ролями</p>
        </div>
        {isAdmin && (
          <Button onClick={() => setCreateOpen(true)} className="flex items-center gap-2">
            <Plus size={16} /> Новый пользователь
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {ROLES.slice(0, 4).map((role) => {
          const count = users.filter((u: any) => u.role === role.value).length;
          return (
            <div key={role.value} className="bg-white border border-gray-200 rounded-xl p-4">
              <p className="text-xs text-gray-500 uppercase font-medium">{role.label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{count}</p>
            </div>
          );
        })}
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Список пользователей</h2>
          <span className="text-sm text-gray-400">{users.length} пользователей</span>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center h-48 text-gray-400">Загрузка...</div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-gray-400">
            <User size={40} className="mb-3 opacity-30" />
            <p>Пользователей нет</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
              <tr>
                <th className="px-6 py-3 text-left">Пользователь</th>
                <th className="px-6 py-3 text-left">Email</th>
                <th className="px-6 py-3 text-left">Роль</th>
                <th className="px-6 py-3 text-left">Статус</th>
                <th className="px-6 py-3 text-left">Создан</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((u: any) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-medium">
                          {u.name?.charAt(0)?.toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{u.name}</p>
                        {u.id === currentUser?.id && (
                          <p className="text-xs text-blue-600">Это вы</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${ROLE_COLORS[u.role] || 'bg-gray-100 text-gray-600'}`}>
                      <Shield size={11} />
                      {ROLES.find((r) => r.value === u.role)?.label || u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${u.isActive !== false ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {u.isActive !== false ? 'Активен' : 'Неактивен'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-xs">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString('ru-RU') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create User Modal */}
      <Modal open={createOpen} onClose={() => { setCreateOpen(false); form.reset({ role: 'USER' }); }} title="Новый пользователь" size="sm">
        <form onSubmit={form.handleSubmit((d) => createMut.mutate(d))} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Имя *</label>
            <input {...form.register('name')} className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Иванов Иван" />
            {form.formState.errors.name && <p className="text-red-500 text-xs mt-1">{form.formState.errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input type="email" {...form.register('email')} className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="user@easymix.kz" />
            {form.formState.errors.email && <p className="text-red-500 text-xs mt-1">{form.formState.errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Пароль *</label>
            <input type="password" {...form.register('password')} className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Минимум 6 символов" />
            {form.formState.errors.password && <p className="text-red-500 text-xs mt-1">{form.formState.errors.password.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Роль *</label>
            <Select value={form.watch('role')} onValueChange={(v) => form.setValue('role', v)} placeholder="Выберите роль">
              {ROLES.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
            </Select>
            {form.formState.errors.role && <p className="text-red-500 text-xs mt-1">{form.formState.errors.role.message}</p>}
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="outline" onClick={() => { setCreateOpen(false); form.reset({ role: 'USER' }); }}>Отмена</Button>
            <Button type="submit" disabled={createMut.isPending}>{createMut.isPending ? 'Создание...' : 'Создать'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
