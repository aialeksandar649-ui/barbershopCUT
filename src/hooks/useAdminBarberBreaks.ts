import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export type AdminBarberBreakRow = {
  id: string;
  barber_id: string;
  break_start: string;
  break_end: string;
  created_at: string;
  barbers?: { display_name: string }[] | { display_name: string } | null;
};

export function useAdminBarberBreaks(
  fromIso: string | null,
  toIso: string | null,
  barberIdFilter: string | null
) {
  const [data, setData] = useState<AdminBarberBreakRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = useCallback(async () => {
    let query = supabase
      .from('barber_breaks')
      .select('id, barber_id, break_start, break_end, created_at, barbers(display_name)')
      .order('break_start', { ascending: true });

    if (fromIso && toIso) {
      query = query.gte('break_start', fromIso).lte('break_start', toIso);
    }
    if (barberIdFilter) {
      query = query.eq('barber_id', barberIdFilter);
    }

    const { data: rows, error: e } = await query;
    setError(e ? new Error(e.message) : null);
    setData((rows ?? []) as AdminBarberBreakRow[]);
    setLoading(false);
  }, [fromIso, toIso, barberIdFilter]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    refetch().then(() => {
      if (mounted) setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [refetch]);

  return { data, loading, error, refetch };
}

