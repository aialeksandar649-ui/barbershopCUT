import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Barber } from '../types/database';

export function useBarbers() {
  const [data, setData] = useState<Barber[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      const { data: rows, error: e } = await supabase
        .from('barbers')
        .select('id, display_name, active, profession')
        .eq('active', true)
        .order('display_name', { ascending: true });
      if (!mounted) return;
      setError(e ? new Error(e.message) : null);
      setData((rows ?? []) as Barber[]);
      setLoading(false);
    })();

    return () => { mounted = false; };
  }, []);

  return { data, loading, error };
}
