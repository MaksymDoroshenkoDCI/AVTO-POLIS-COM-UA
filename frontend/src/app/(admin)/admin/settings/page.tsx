'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Save } from 'lucide-react';
import { ApiRequestError, apiRequest, getAdminAccessToken } from '@/lib/admin-api';

interface SiteSettings {
  phone: string;
  email: string;
  telegramUrl: string;
  instagramUrl: string;
}

const EMPTY_SETTINGS: SiteSettings = {
  phone: '',
  email: '',
  telegramUrl: '',
  instagramUrl: '',
};

export default function AdminSettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState<SiteSettings>(EMPTY_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    const token = getAdminAccessToken();
    if (!token) {
      router.replace('/login');
      setIsLoading(false);
      return;
    }

    apiRequest<SiteSettings>('/settings', {}, token)
      .then((data) => {
        if (active) setSettings(data);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        if (requestError instanceof ApiRequestError && requestError.status === 401) {
          window.sessionStorage.removeItem('access_token');
          router.replace('/login');
          return;
        }
        setError(requestError instanceof Error ? requestError.message : 'Не вдалося завантажити налаштування.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  const saveSettings = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const token = getAdminAccessToken();
    if (!token) {
      setError('Сесія завершилася. Увійдіть до адмін-панелі ще раз.');
      router.replace('/login');
      return;
    }

    setIsSaving(true);
    setError('');
    setNotice('');
    try {
      const saved = await apiRequest<SiteSettings>(
        '/settings',
        { method: 'PATCH', body: JSON.stringify(settings) },
        token,
      );
      setSettings(saved);
      setNotice('Налаштування збережено в базі даних.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Не вдалося зберегти налаштування.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h2 className="text-3xl font-bold text-gray-900">Налаштування системи</h2>
        <button
          type="submit"
          form="site-settings-form"
          disabled={isLoading || isSaving}
          className="flex items-center rounded-lg bg-blue-700 px-5 py-2.5 font-semibold text-white shadow-sm transition-colors hover:bg-blue-800 disabled:opacity-60"
        >
          <Save className="mr-2 h-4 w-4" />
          {isSaving ? 'Збереження...' : 'Зберегти зміни'}
        </button>
      </div>

      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">{notice}</p>}

      <form id="site-settings-form" onSubmit={saveSettings} className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
        <h3 className="mb-6 border-b border-gray-100 pb-4 text-lg font-bold text-gray-900">Загальні налаштування сайту</h3>
        {isLoading ? (
          <p className="text-gray-500">Завантаження налаштувань...</p>
        ) : (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <label className="block text-sm font-medium text-gray-700">
              Контактний номер телефону
              <input
                type="tel"
                required
                value={settings.phone}
                onChange={(event) => setSettings({ ...settings, phone: event.target.value })}
                className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>
            <label className="block text-sm font-medium text-gray-700">
              Email для отримання заявок
              <input
                type="email"
                required
                value={settings.email}
                onChange={(event) => setSettings({ ...settings, email: event.target.value })}
                className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>
            <label className="block text-sm font-medium text-gray-700">
              Посилання на Telegram канал
              <input
                type="url"
                required
                value={settings.telegramUrl}
                onChange={(event) => setSettings({ ...settings, telegramUrl: event.target.value })}
                className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>
            <label className="block text-sm font-medium text-gray-700">
              Посилання на Instagram
              <input
                type="url"
                required
                value={settings.instagramUrl}
                onChange={(event) => setSettings({ ...settings, instagramUrl: event.target.value })}
                className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>
          </div>
        )}
      </form>
    </div>
  );
}
