import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { BarberBreak } from '../types/database';
import { areIntervalsOverlapping, parseISO } from 'date-fns';

export function useBarberBreaks(barberId: string | undefined) {
  const [data, setData] = useState<BarberBreak[]>([]);
  const [loading, setLoading] = useState(!!barberId);
  const [error, setError] = useState<Error | null>(null);

  const refetch = useCallback(async () => {
    if (!barberId) return;
    const { data: rows, error: e } = await supabase
      .from('barber_breaks')
      .select('id, barber_id, break_start, break_end, created_at')
      .eq('barber_id', barberId)
      .order('break_start', { ascending: true });
    setError(e ? new Error(e.message) : null);
    setData((rows ?? []) as BarberBreak[]);
  }, [barberId]);

  useEffect(() => {
    if (!barberId) {
      setData([]);
      setLoading(false);
      return;
    }
    let mounted = true;
    setLoading(true);
    refetch().then(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [barberId, refetch]);

  return { data, loading, error, refetch };
}

export async function createBarberBreak(params: {
  barber_id: string;
  break_start: string;
  break_end: string;
}): Promise<{ data: BarberBreak | null; error: Error | null }> {
  const { data, error } = await supabase
    .from('barber_breaks')
    .insert(params)
    .select('id, barber_id, break_start, break_end, created_at')
    .single();
  return { data: data as BarberBreak | null, error: error ? new Error(error.message) : null };
}

export async function updateBarberBreak(
  id: string,
  params: { break_start: string; break_end: string }
): Promise<{ error: Error | null }> {
  const { error } = await supabase.from('barber_breaks').update(params).eq('id', id);
  return { error: error ? new Error(error.message) : null };
}

export async function deleteBarberBreak(id: string): Promise<{ error: Error | null }> {
  const { error } = await supabase.from('barber_breaks').delete().eq('id', id);
  return { error: error ? new Error(error.message) : null };
}

/** Returns true if [breakStart, breakEnd] overlaps any of the given appointments. */
export function breakOverlapsAppointments(
  breakStart: Date,
  breakEnd: Date,
  appointments: { start_time: string; end_time: string }[]
): boolean {
  const interval = { start: breakStart, end: breakEnd };
  return appointments.some((a) =>
    areIntervalsOverlapping(interval, { start: parseISO(a.start_time), end: parseISO(a.end_time) }, { inclusive: false })
  );
}
