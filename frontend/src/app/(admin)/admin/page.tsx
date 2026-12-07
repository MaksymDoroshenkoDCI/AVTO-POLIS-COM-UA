'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ClipboardList, FileText, Newspaper, Users } from 'lucide-react';
import { ApiRequestError, apiRequest, getAdminAccessToken } from '@/lib/admin-api';

interface RecentRequest {
  id: string;
  name: string;
  service: string | null;
  status: string;
  createdAt: string;
}

interface DashboardStats {
  requestsToday: number;
  clients: number;
  publishedNews: number;
  activePolicies: number;
  recentRequests: RecentRequest[];
}

const EMPTY_STATS: DashboardStats = {
  requestsToday: 0,
  clients: 0,
  publishedNews: 0,
  activePolicies: 0,
  recentRequests: [],
};

const statCards = [
  { key: 'requestsToday', name: 'Заявки сьогодні', icon: ClipboardList, color: 'text-blue-600', bg: 'bg-blue-100' },
  { key: 'clients', name: 'Клієнти в системі', icon: Users, color: 'text-orange-600', bg: 'bg-orange-100' },
  { key: 'publishedNews', name: 'Опубліковані статті', icon: Newspaper, color: 'text-emerald-600', bg: 'bg-emerald-100' },
  { key: 'activePolicies', name: 'Активні поліси', icon: FileText, color: 'text-purple-600', bg: 'bg-purple-100' },
] as const;

const statusLabels: Record<string, string> = {
  PENDING: 'Очікує',
  CONTACTED: 'В роботі',
  COMPLETED: 'Виконано',
  CANCELLED: 'Скасовано',
};

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState(EMPTY_STATS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const token = getAdminAccessToken();
    if (!token) {
      router.replace('/login');
      return;
    }

    apiRequest<DashboardStats>('/admin/dashboard', {}, token)
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        if (requestError instanceof ApiRequestError && requestError.status === 401) {
          window.sessionStorage.removeItem('access_token');
          router.replace('/login');
          return;
        }
        setError(requestError instanceof Error ? requestError.message : 'Не вдалося завантажити статистику.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold text-gray-900">Головна панель</h2>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <div key={card.key} className="flex items-start rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className={`mr-4 rounded-xl p-3 ${card.bg}`}>
              <card.icon className={`h-6 w-6 ${card.color}`} />
            </div>
            <div>
              <p className="mb-1 text-sm font-medium text-gray-500">{card.name}</p>
              <span className="text-2xl font-bold text-gray-900">
                {isLoading ? '…' : stats[card.key].toLocaleString('uk-UA')}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-900">Останні заявки</h3>
            <Link href="/admin/consultations" className="text-sm font-semibold text-blue-700 hover:text-blue-900">
              Всі заявки
            </Link>
          </div>
          {isLoading ? (
            <p className="p-6 text-sm text-gray-500">Завантаження...</p>
          ) : stats.recentRequests.length === 0 ? (
            <p className="p-6 text-sm text-gray-500">Заявок поки немає.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {stats.recentRequests.map((request) => (
                <li key={request.id} className="flex items-center justify-between gap-4 p-4">
                  <div>
                    <p className="font-medium text-gray-900">{request.name}</p>
                    <p className="text-xs text-gray-500">
                      {request.service || 'Послугу не вказано'} · {new Date(request.createdAt).toLocaleString('uk-UA')}
                    </p>
                  </div>
                  <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold text-yellow-700">
                    {statusLabels[request.status] || request.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-bold text-gray-900">Швидкі дії</h3>
          <div className="space-y-3">
            <Link href="/admin/news" className="block rounded-lg border border-gray-100 px-4 py-3 font-medium text-gray-700 hover:bg-slate-50">
              + Керувати статтями
            </Link>
            <Link href="/admin/products" className="block rounded-lg border border-gray-100 px-4 py-3 font-medium text-gray-700 hover:bg-slate-50">
              + Оновити продукти та ціни
            </Link>
            <Link href="/admin/reviews" className="block rounded-lg border border-gray-100 px-4 py-3 font-medium text-gray-700 hover:bg-slate-50">
              + Керувати відгуками
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
