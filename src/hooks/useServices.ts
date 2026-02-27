import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Service } from '../types/database';

export function useServices() {
  const [data, setData] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      const { data: rows, error: e } = await supabase
        .from('services')
        .select('id, name, duration_minutes, price, active')
        .eq('active', true)
        .order('price', { ascending: true });
      if (!mounted) return;
      setError(e ? new Error(e.message) : null);
      setData((rows ?? []) as Service[]);
      setLoading(false);
    })();

    return () => { mounted = false; };
  }, []);

  return { data, loading, error };
}
