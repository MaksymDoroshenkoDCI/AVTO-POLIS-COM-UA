'use client';

import React from 'react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LayoutDashboard, Newspaper, MessageSquare, Package, Settings, LogOut } from 'lucide-react';

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/$/, '');

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isCheckingAccess, setIsCheckingAccess] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    let active = true;

    const checkAccess = async () => {
      const token = sessionStorage.getItem('access_token');
      if (!token) {
        router.replace('/login');
        setIsCheckingAccess(false);
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/auth/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.status === 401) {
          sessionStorage.removeItem('access_token');
          router.replace('/login');
          return;
        }
        if (!response.ok) {
          throw new Error(`Не вдалося перевірити доступ (HTTP ${response.status}).`);
        }

        const profile = (await response.json()) as { role?: string };
        if (profile.role !== 'ADMIN' && profile.role !== 'SUB_ADMIN') {
          router.replace('/cabinet');
          return;
        }

        if (active) setIsAuthorized(true);
      } catch (error) {
        if (active) {
          setAuthError(error instanceof Error ? error.message : 'Не вдалося перевірити доступ.');
        }
      } finally {
        if (active) setIsCheckingAccess(false);
      }
    };

    void checkAccess();
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = () => {
    sessionStorage.removeItem('access_token');
    router.replace('/login');
  };

  if (isCheckingAccess) {
    return <p className="p-8 text-center text-gray-600">Перевірка доступу...</p>;
  }
  if (!isAuthorized) {
    return (
      <p role="alert" className="p-8 text-center text-red-700">
        {authError || 'Перенаправлення...'}
      </p>
    );
  }

  const menuItems = [
    { name: 'Дашборд', href: '/admin', icon: LayoutDashboard },
    { name: 'Заявки', href: '/admin/consultations', icon: MessageSquare },
    { name: 'Новини', href: '/admin/news', icon: Newspaper },
    { name: 'Відгуки', href: '/admin/reviews', icon: MessageSquare },
    { name: 'Продукти та Ціни', href: '/admin/products', icon: Package },
    { name: 'Налаштування', href: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white fixed h-full z-10 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-2xl font-bold tracking-tight">Avto-Polis <span className="text-orange-500">Admin</span></h1>
        </div>
        
        <nav className="flex-1 py-6">
          <ul className="space-y-1 px-3">
            {menuItems.map((item) => (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className="flex items-center px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                >
                  <item.icon className="h-5 w-5 mr-3 shrink-0" />
                  <span className="font-medium">{item.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center px-4 py-3 w-full rounded-lg text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="h-5 w-5 mr-3 shrink-0" />
            <span className="font-medium">Вийти</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
