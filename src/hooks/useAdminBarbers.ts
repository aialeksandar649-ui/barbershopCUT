import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Barber, BarberProfession } from '../types/database';
export type { BarberProfession } from '../types/database';

export function useAdminBarbers() {
  const [data, setData] = useState<Barber[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = useCallback(async () => {
    const { data: rows, error: e } = await supabase
      .from('barbers')
      .select('id, display_name, active, profession')
      .order('display_name', { ascending: true });
    setError(e ? new Error(e.message) : null);
    setData((rows ?? []) as Barber[]);
  }, []);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    refetch().then(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [refetch]);

  return { data, loading, error, refetch };
}

export async function updateBarberActive(id: string, active: boolean): Promise<{ error: Error | null }> {
  const { error } = await supabase.from('barbers').update({ active }).eq('id', id);
  return { error: error ? new Error(error.message) : null };
}

export async function updateBarberProfession(id: string, profession: BarberProfession): Promise<{ error: Error | null }> {
  const { error } = await supabase.from('barbers').update({ profession }).eq('id', id);
  return { error: error ? new Error(error.message) : null };
}

/**
 * Assigns barber role to a registered user by email (admin only). Calls Edge Function
 * which updates profiles.role and inserts/updates barbers row. Uses direct fetch (like
 * delete-account) to correctly parse error messages from non-2xx responses.
 */
export async function assignBarberByEmail(email: string): Promise<{ error: Error | null }> {
  const {
    data: { session },
    error: sessionErr,
  } = await supabase.auth.getSession();
  if (sessionErr || !session?.access_token) {
    return { error: new Error('Nije moguće učitati sesiju.') };
  }

  const fnUrl = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/assign-barber-by-email`;
  const resp = await fetch(fnUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: String(process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ''),
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ email: email.trim() }),
  });

  let data: { ok?: boolean; error?: string } | null = null;
  try {
    data = await resp.json();
  } catch {
    data = null;
  }

  const errFromBody = data && typeof data === 'object' && 'error' in data ? (data as { error: unknown }).error : null;
  const errMsg = (typeof errFromBody === 'string' ? errFromBody : null) || `HTTP ${resp.status}`;

  if (!resp.ok) {
    return { error: new Error(errMsg) };
  }
  if (!data?.ok) {
    return { error: new Error(errMsg || 'Dodavanje frizera nije uspelo.') };
  }
  return { error: null };
}
