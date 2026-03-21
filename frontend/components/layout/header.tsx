'use client';

import { Bell, LogOut, User } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

export function Header({ title }: { title?: string }) {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const roleLabels: Record<string, string> = {
    ADMIN: 'Администратор',
    PRODUCTION_MANAGER: 'Менеджер производства',
    WAREHOUSE: 'Кладовщик',
    SALES_MANAGER: 'Менеджер продаж',
    ACCOUNTANT: 'Бухгалтер',
    DIRECTOR: 'Директор',
    USER: 'Пользователь',
  };

  return (
    <header className="h-16 bg-white border-b flex items-center justify-between px-6 shrink-0">
      <div>
        {title && <h1 className="text-xl font-semibold text-gray-800">{title}</h1>}
      </div>

      <div className="flex items-center gap-3">
        <button className="relative p-2 rounded-md hover:bg-gray-100">
          <Bell size={20} className="text-gray-600" />
        </button>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-gray-100">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
            <User size={14} className="text-white" />
          </div>
          <div className="text-sm">
            <div className="font-medium text-gray-700">{user?.name}</div>
            <div className="text-xs text-gray-500">{roleLabels[user?.role || ''] || user?.role}</div>
          </div>
        </div>

        <Button variant="ghost" size="icon" onClick={handleLogout} title="Выйти">
          <LogOut size={18} className="text-gray-600" />
        </Button>
      </div>
    </header>
  );
}
