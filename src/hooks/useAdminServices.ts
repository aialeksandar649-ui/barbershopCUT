import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Service } from '../types/database';

export function useAdminServices() {
  const [data, setData] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = useCallback(async () => {
    const { data: rows, error: e } = await supabase
      .from('services')
      .select('id, name, duration_minutes, price, active')
      .order('price', { ascending: true });
    setError(e ? new Error(e.message) : null);
    setData((rows ?? []) as Service[]);
  }, []);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    refetch().then(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [refetch]);

  return { data, loading, error, refetch };
}

export async function createService(params: {
  name: string;
  duration_minutes: number;
  price: number;
}): Promise<{ data: Service | null; error: Error | null }> {
  const { data, error } = await supabase
    .from('services')
    .insert({ ...params, active: true })
    .select('id, name, duration_minutes, price, active')
    .single();
  return { data: data as Service | null, error: error ? new Error(error.message) : null };
}

export async function updateService(
  id: string,
  params: { name?: string; duration_minutes?: number; price?: number; active?: boolean }
): Promise<{ error: Error | null }> {
  const { error } = await supabase.from('services').update(params).eq('id', id);
  return { error: error ? new Error(error.message) : null };
}

export async function deleteService(id: string): Promise<{ error: Error | null }> {
  const { error } = await supabase.from('services').delete().eq('id', id);
  return { error: error ? new Error(error.message) : null };
}
