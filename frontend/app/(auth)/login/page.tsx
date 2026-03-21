'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const loginSchema = z.object({
  email: z.string().email('Введите корректный email'),
  password: z.string().min(6, 'Минимум 6 символов'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const DEMO_USERS: Record<string, { password: string; user: any }> = {
    'admin@easymix.kz': {
      password: 'Admin123!',
      user: { id: 'demo-1', name: 'Администратор', email: 'admin@easymix.kz', role: 'ADMIN' },
    },
    'manager@easymix.kz': {
      password: 'Manager123!',
      user: { id: 'demo-2', name: 'Менеджер производства', email: 'manager@easymix.kz', role: 'PRODUCTION_MANAGER' },
    },
  };

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    setError('');
    try {
      // Сначала пробуем реальный бэкенд
      const res = await authApi.login(data.email, data.password);
      const { user, accessToken } = res.data;
      setAuth(user, accessToken);
      router.push('/dashboard');
    } catch (err: any) {
      // Если бэкенд недоступен — демо-режим
      const demo = DEMO_USERS[data.email];
      if (demo && demo.password === data.password) {
        setAuth(demo.user, 'demo-token-' + Date.now());
        router.push('/dashboard');
        return;
      }
      if (err.code === 'ERR_NETWORK' || err.code === 'ECONNREFUSED') {
        setError('Сервер недоступен. Используйте demo: admin@easymix.kz / Admin123!');
      } else {
        setError(err.response?.data?.message || 'Ошибка входа. Проверьте данные.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-blue-900">
      <div className="w-full max-w-md px-4">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-1">EasyMix</h1>
          <p className="text-blue-300 text-sm">Система управления производством</p>
        </div>

        <Card className="shadow-2xl">
          <CardHeader>
            <CardTitle className="text-center text-gray-700">Вход в систему</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@easymix.kz"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="text-xs text-red-500">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Пароль</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  {...register('password')}
                />
                {errors.password && (
                  <p className="text-xs text-red-500">{errors.password.message}</p>
                )}
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-md px-3 py-2 text-sm">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Вход...' : 'Войти'}
              </Button>
            </form>

            <div className="mt-4 p-3 bg-blue-50 rounded-md text-xs text-blue-700">
              <strong>Demo:</strong> admin@easymix.kz / Admin123!<br/>
              <span className="text-blue-500">(работает без бэкенда)</span>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-blue-400 text-xs mt-4">
          ТОО «ЭкоМикс» © 2026
        </p>
      </div>
    </div>
  );
}
