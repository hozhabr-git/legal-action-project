import { useCallback, useEffect, useState } from 'react';
import { api, PaginatedResponse } from '../lib/api';

export function usePaginatedList<T>(endpoint: string) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<PaginatedResponse<T>>(`${endpoint}?limit=100`);
      setItems(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در بارگذاری');
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    void load();
  }, [load]);

  return { items, loading, error, reload: load, setError };
}

export function useCrudMutations(endpoint: string, reload: () => Promise<void>) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async (body: unknown) => {
    setSaving(true);
    setError(null);
    try {
      await api.post(endpoint, body);
      await reload();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'خطا در ذخیره';
      setError(msg);
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const update = async (id: string, body: unknown) => {
    setSaving(true);
    setError(null);
    try {
      await api.put(`${endpoint}/${id}`, body);
      await reload();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'خطا در ویرایش';
      setError(msg);
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    setSaving(true);
    setError(null);
    try {
      await api.delete(`${endpoint}/${id}`);
      await reload();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'خطا در حذف';
      setError(msg);
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const postAction = async (path: string, body: unknown) => {
    setSaving(true);
    setError(null);
    try {
      await api.post(path, body);
      await reload();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'خطا';
      setError(msg);
      throw err;
    } finally {
      setSaving(false);
    }
  };

  return { create, update, remove, postAction, saving, error, setError };
}
