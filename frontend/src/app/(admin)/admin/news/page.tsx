'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  image: string | null;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

interface NewsForm {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image: string;
  published: boolean;
}

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/$/, '');
const EMPTY_FORM: NewsForm = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  image: '',
  published: false,
};

class NewsApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function newsApiRequest<T>(
  path: string,
  token: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (options.body) headers.set('Content-Type', 'application/json');

  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  const data = await response.json();

  if (!response.ok) {
    const message = (data as { message?: string | string[] }).message;
    throw new NewsApiError(
      Array.isArray(message) ? message.join(', ') : message || 'Не вдалося виконати запит.',
      response.status,
    );
  }

  return data as T;
}

export default function AdminNewsPage() {
  const router = useRouter();
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<NewsArticle | null>(null);
  const [form, setForm] = useState<NewsForm>(EMPTY_FORM);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const accessToken = sessionStorage.getItem('access_token');
    if (!accessToken) {
      setError('Сесія завершилася. Увійдіть до адмін-панелі ще раз.');
      setIsLoading(false);
      router.replace('/login');
      return;
    }

    setToken(accessToken);
    newsApiRequest<NewsArticle[]>('/news/admin', accessToken)
      .then(setArticles)
      .catch((requestError: unknown) => {
        if (requestError instanceof NewsApiError && requestError.status === 401) {
          sessionStorage.removeItem('access_token');
          router.replace('/login');
          return;
        }
        setError(requestError instanceof Error ? requestError.message : 'Не вдалося завантажити статті.');
      })
      .finally(() => setIsLoading(false));
  }, [router]);

  const openNewArticle = () => {
    setEditingArticle(null);
    setForm(EMPTY_FORM);
    setError('');
    setNotice('');
    setIsEditorOpen(true);
  };

  const openEditArticle = (article: NewsArticle) => {
    setEditingArticle(article);
    setForm({
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt ?? '',
      content: article.content,
      image: article.image ?? '',
      published: article.published,
    });
    setError('');
    setNotice('');
    setIsEditorOpen(true);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) {
      setError('Сесія завершилася. Увійдіть до адмін-панелі ще раз.');
      return;
    }

    setIsSaving(true);
    setError('');
    setNotice('');

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      excerpt: form.excerpt.trim() || null,
      content: form.content.trim(),
      image: form.image.trim() || null,
      published: form.published,
    };

    try {
      const savedArticle = await newsApiRequest<NewsArticle>(
        editingArticle ? `/news/${editingArticle.id}` : '/news',
        token,
        {
          method: editingArticle ? 'PATCH' : 'POST',
          body: JSON.stringify(payload),
        },
      );
      setArticles((current) => {
        const remaining = current.filter((article) => article.id !== savedArticle.id);
        return [savedArticle, ...remaining].sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        );
      });
      setIsEditorOpen(false);
      setNotice(editingArticle ? 'Статтю оновлено.' : 'Статтю створено.');
      setEditingArticle(null);
      setForm(EMPTY_FORM);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Не вдалося зберегти статтю.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (article: NewsArticle) => {
    if (!token) {
      setError('Сесія завершилася. Увійдіть до адмін-панелі ще раз.');
      return;
    }
    if (!window.confirm(`Видалити статтю «${article.title}»?`)) return;

    setError('');
    setNotice('');
    try {
      await newsApiRequest<NewsArticle>(`/news/${article.id}`, token, { method: 'DELETE' });
      setArticles((current) => current.filter((item) => item.id !== article.id));
      setNotice('Статтю видалено.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Не вдалося видалити статтю.');
    }
  };

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-3xl font-bold text-gray-900">Управління новинами</h2>
        <button
          type="button"
          onClick={openNewArticle}
          className="rounded-lg bg-blue-700 px-5 py-2.5 font-semibold text-white shadow-sm transition-colors hover:bg-blue-800"
        >
          + Створити статтю
        </button>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
          {notice}
        </p>
      )}

      {isEditorOpen && (
        <form onSubmit={handleSave} className="mb-8 space-y-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xl font-bold text-gray-900">
              {editingArticle ? 'Редагувати статтю' : 'Нова стаття'}
            </h3>
            <button
              type="button"
              onClick={() => setIsEditorOpen(false)}
              className="text-sm font-medium text-gray-500 hover:text-gray-800"
            >
              Закрити
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <label className="block text-sm font-medium text-gray-700">
              Заголовок *
              <input
                required
                maxLength={200}
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
              />
            </label>
            <label className="block text-sm font-medium text-gray-700">
              URL (slug) *
              <input
                required
                maxLength={200}
                pattern="\S+"
                value={form.slug}
                onChange={(event) => setForm({ ...form, slug: event.target.value })}
                placeholder="novi-taryfy-2026"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
              />
            </label>
          </div>

          <label className="block text-sm font-medium text-gray-700">
            Короткий опис
            <textarea
              rows={2}
              maxLength={500}
              value={form.excerpt}
              onChange={(event) => setForm({ ...form, excerpt: event.target.value })}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </label>

          <label className="block text-sm font-medium text-gray-700">
            Текст статті *
            <textarea
              required
              rows={10}
              value={form.content}
              onChange={(event) => setForm({ ...form, content: event.target.value })}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </label>

          <div className="flex flex-wrap items-center gap-6">
            <label className="min-w-64 flex-1 text-sm font-medium text-gray-700">
              URL зображення
              <input
                value={form.image}
                onChange={(event) => setForm({ ...form, image: event.target.value })}
                placeholder="/news-image.png або https://..."
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
              />
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(event) => setForm({ ...form, published: event.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-blue-700"
              />
              Опублікувати
            </label>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsEditorOpen(false)}
              className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-50"
            >
              Скасувати
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-blue-700 px-5 py-2 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? 'Збереження...' : 'Зберегти'}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {isLoading ? (
          <p className="p-8 text-center text-gray-500">Завантаження статей...</p>
        ) : articles.length === 0 ? (
          <p className="p-8 text-center text-gray-500">Статей ще немає. Створіть першу.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Заголовок</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Статус</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Оновлено</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">Дії</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {articles.map((article) => (
                  <tr key={article.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-gray-900">{article.title}</div>
                      <div className="mt-1 max-w-md truncate text-xs text-gray-500">
                        {article.excerpt || article.slug}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        article.published ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {article.published ? 'Опубліковано' : 'Чернетка'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {new Date(article.updatedAt).toLocaleDateString('uk-UA')}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                      <button
                        type="button"
                        onClick={() => openEditArticle(article)}
                        className="mr-3 text-blue-600 hover:text-blue-900"
                      >
                        Редагувати
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(article)}
                        className="text-red-600 hover:text-red-900"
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
