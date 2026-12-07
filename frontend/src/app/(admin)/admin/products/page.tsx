'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ApiRequestError, apiRequest, getAdminAccessToken } from '@/lib/admin-api';

interface Product {
  id: string;
  title: string;
  description: string | null;
  basePrice: number;
  icon: string | null;
  isActive: boolean;
  updatedAt: string;
}

interface ProductForm {
  title: string;
  description: string;
  basePrice: string;
  icon: string;
  isActive: boolean;
}

const EMPTY_FORM: ProductForm = {
  title: '',
  description: '',
  basePrice: '',
  icon: '',
  isActive: true,
};

export default function AdminProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadProducts = useCallback(async () => {
    const token = getAdminAccessToken();
    if (!token) {
      router.replace('/login');
      setIsLoading(false);
      return;
    }

    try {
      setProducts(await apiRequest<Product[]>('/products/admin', {}, token));
      setError('');
    } catch (requestError) {
      if (requestError instanceof ApiRequestError && requestError.status === 401) {
        window.sessionStorage.removeItem('access_token');
        router.replace('/login');
      } else {
        setError(requestError instanceof Error ? requestError.message : 'Не вдалося завантажити продукти.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const openNewProduct = () => {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setError('');
    setNotice('');
    setIsEditorOpen(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct(product);
    setForm({
      title: product.title,
      description: product.description ?? '',
      basePrice: String(product.basePrice),
      icon: product.icon ?? '',
      isActive: product.isActive,
    });
    setError('');
    setNotice('');
    setIsEditorOpen(true);
  };

  const saveProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const token = getAdminAccessToken();
    if (!token) {
      setError('Сесія завершилася. Увійдіть до адмін-панелі ще раз.');
      router.replace('/login');
      return;
    }

    const basePrice = Number(form.basePrice);
    if (!Number.isFinite(basePrice) || basePrice < 0) {
      setError('Вкажіть коректну ціну, не меншу за нуль.');
      return;
    }

    setIsSaving(true);
    setError('');
    setNotice('');
    try {
      const saved = await apiRequest<Product>(
        editingProduct ? `/products/${editingProduct.id}` : '/products',
        {
          method: editingProduct ? 'PATCH' : 'POST',
          body: JSON.stringify({
            title: form.title.trim(),
            description: form.description.trim() || null,
            basePrice,
            icon: form.icon.trim() || null,
            isActive: form.isActive,
          }),
        },
        token,
      );
      setProducts((current) => [saved, ...current.filter((product) => product.id !== saved.id)]);
      setIsEditorOpen(false);
      setEditingProduct(null);
      setForm(EMPTY_FORM);
      setNotice(editingProduct ? 'Продукт оновлено.' : 'Продукт створено.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Не вдалося зберегти продукт.');
    } finally {
      setIsSaving(false);
    }
  };

  const deleteProduct = async (product: Product) => {
    if (!window.confirm(`Видалити продукт «${product.title}»?`)) return;
    const token = getAdminAccessToken();
    if (!token) {
      setError('Сесія завершилася. Увійдіть до адмін-панелі ще раз.');
      router.replace('/login');
      return;
    }

    setError('');
    setNotice('');
    try {
      await apiRequest(`/products/${product.id}`, { method: 'DELETE' }, token);
      setProducts((current) => current.filter((item) => item.id !== product.id));
      setNotice('Продукт видалено.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Не вдалося видалити продукт.');
    }
  };

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-3xl font-bold text-gray-900">Продукти та Ціни</h2>
        <button
          type="button"
          onClick={openNewProduct}
          className="rounded-lg bg-blue-700 px-5 py-2.5 font-semibold text-white shadow-sm hover:bg-blue-800"
        >
          + Створити страховий продукт
        </button>
      </div>

      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">{notice}</p>}

      {isEditorOpen && (
        <form onSubmit={saveProduct} className="mb-8 space-y-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold">{editingProduct ? 'Редагувати продукт' : 'Новий продукт'}</h3>
            <button type="button" onClick={() => setIsEditorOpen(false)} className="text-sm text-gray-500 hover:text-gray-800">
              Закрити
            </button>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <label className="text-sm font-medium text-gray-700">
              Назва *
              <input required maxLength={150} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2" />
            </label>
            <label className="text-sm font-medium text-gray-700">
              Базова ціна (₴) *
              <input required type="number" min="0" step="0.01" value={form.basePrice} onChange={(event) => setForm({ ...form, basePrice: event.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2" />
            </label>
          </div>
          <label className="block text-sm font-medium text-gray-700">
            Опис
            <textarea rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2" />
          </label>
          <div className="flex flex-wrap items-center gap-6">
            <label className="min-w-64 flex-1 text-sm font-medium text-gray-700">
              Іконка (назва або шлях)
              <input value={form.icon} onChange={(event) => setForm({ ...form, icon: event.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2" />
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} className="h-4 w-4 rounded" />
              Активний
            </label>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setIsEditorOpen(false)} className="rounded-lg border px-4 py-2 text-gray-700 hover:bg-gray-50">Скасувати</button>
            <button type="submit" disabled={isSaving} className="rounded-lg bg-blue-700 px-5 py-2 font-semibold text-white disabled:opacity-60">
              {isSaving ? 'Збереження...' : 'Зберегти'}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <p className="rounded-2xl bg-white p-8 text-center text-gray-500">Завантаження продуктів...</p>
      ) : products.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center text-gray-500">Продуктів поки немає.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <article key={product.id} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-start justify-between gap-4">
                <h3 className="text-xl font-bold text-gray-900">{product.title}</h3>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${product.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                  {product.isActive ? 'Активний' : 'Неактивний'}
                </span>
              </div>
              <p className="mb-6 min-h-12 border-b border-gray-100 pb-4 text-sm text-gray-500">{product.description || 'Опис відсутній'}</p>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-gray-400">Базова ціна від</p>
                  <p className="text-xl font-bold text-blue-700">{product.basePrice.toLocaleString('uk-UA')} ₴</p>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => openEditProduct(product)} className="text-sm font-semibold text-blue-600 hover:text-blue-900">Редагувати</button>
                  <button type="button" onClick={() => deleteProduct(product)} className="text-sm font-semibold text-red-600 hover:text-red-900">Видалити</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
