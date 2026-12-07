'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Phone } from 'lucide-react';
import { ApiRequestError, apiRequest, getAdminAccessToken } from '@/lib/admin-api';

type ConsultationStatus = 'PENDING' | 'CONTACTED' | 'COMPLETED' | 'CANCELLED';

interface ConsultationRequest {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  service: string | null;
  message: string | null;
  status: ConsultationStatus;
  createdAt: string;
}

const statusLabels: Record<ConsultationStatus, string> = {
  PENDING: 'Нова',
  CONTACTED: 'В роботі',
  COMPLETED: 'Виконано',
  CANCELLED: 'Скасовано',
};

export default function AdminConsultationsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<ConsultationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    const token = getAdminAccessToken();

    if (!token) {
      router.replace('/login');
      return;
    }

    apiRequest<ConsultationRequest[]>('/consultations', {}, token)
      .then((data) => {
        if (active) setRequests(data);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        if (requestError instanceof ApiRequestError && requestError.status === 401) {
          window.sessionStorage.removeItem('access_token');
          router.replace('/login');
          return;
        }
        setError(requestError instanceof Error ? requestError.message : 'Не вдалося завантажити заявки.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  const updateStatus = async (request: ConsultationRequest, status: ConsultationStatus) => {
    const token = getAdminAccessToken();
    if (!token) {
      setError('Сесія завершилася. Увійдіть до адмін-панелі ще раз.');
      router.replace('/login');
      return;
    }

    setError('');
    setNotice('');
    try {
      const updated = await apiRequest<ConsultationRequest>(
        `/consultations/${request.id}/status`,
        { method: 'PATCH', body: JSON.stringify({ status }) },
        token,
      );
      setRequests((current) => current.map((item) => item.id === updated.id ? updated : item));
      setNotice('Статус заявки збережено.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Не вдалося змінити статус.');
    }
  };

  const deleteRequest = async (request: ConsultationRequest) => {
    if (!window.confirm(`Видалити заявку від ${request.name}?`)) return;
    const token = getAdminAccessToken();
    if (!token) {
      setError('Сесія завершилася. Увійдіть до адмін-панелі ще раз.');
      router.replace('/login');
      return;
    }

    setError('');
    setNotice('');
    try {
      await apiRequest<ConsultationRequest>(`/consultations/${request.id}`, { method: 'DELETE' }, token);
      setRequests((current) => current.filter((item) => item.id !== request.id));
      setNotice('Заявку видалено.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Не вдалося видалити заявку.');
    }
  };

  return (
    <div>
      <h2 className="mb-8 text-3xl font-bold text-gray-900">Заявки від клієнтів</h2>
      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">{notice}</p>}

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {isLoading ? (
          <p className="p-8 text-center text-gray-500">Завантаження заявок...</p>
        ) : requests.length === 0 ? (
          <p className="p-8 text-center text-gray-500">Заявок поки немає.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">Клієнт</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">Контакти</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">Послуга / повідомлення</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">Статус</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">Дата</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase text-gray-500">Дії</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {requests.map((request) => (
                  <tr key={request.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">{request.name}</td>
                    <td className="space-y-1 px-6 py-4 text-sm text-gray-700">
                      <a className="flex items-center gap-2 hover:text-blue-700" href={`tel:${request.phone}`}>
                        <Phone className="h-3 w-3" />{request.phone}
                      </a>
                      {request.email && (
                        <a className="flex items-center gap-2 hover:text-blue-700" href={`mailto:${request.email}`}>
                          <Mail className="h-3 w-3" />{request.email}
                        </a>
                      )}
                    </td>
                    <td className="max-w-xs px-6 py-4 text-sm text-gray-700">
                      <p className="font-medium">{request.service || '—'}</p>
                      {request.message && <p className="mt-1 whitespace-pre-wrap text-xs text-gray-500">{request.message}</p>}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        aria-label={`Статус заявки ${request.name}`}
                        value={request.status}
                        onChange={(event) => updateStatus(request, event.target.value as ConsultationStatus)}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
                      >
                        {Object.entries(statusLabels).map(([value, label]) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {new Date(request.createdAt).toLocaleString('uk-UA')}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => deleteRequest(request)}
                        className="text-sm font-medium text-red-600 hover:text-red-900"
                      >
                        Видалити
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
