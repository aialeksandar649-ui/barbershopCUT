import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { cancelAppointmentReminders } from '../notifications/scheduler';
import type { Appointment, AppointmentStatus } from '../types/database';

export type BarberAppointmentRow = Appointment & {
  services?: { name: string }[] | { name: string } | null;
  client?: { full_name: string | null }[] | { full_name: string | null } | null;
};

export function useBarberAppointments(barberId: string | undefined) {
  const [data, setData] = useState<BarberAppointmentRow[]>([]);
  const [loading, setLoading] = useState(!!barberId);
  const [error, setError] = useState<Error | null>(null);

  const refetch = useCallback(async () => {
    if (!barberId) return;
    const { data: rows, error: e } = await supabase
      .from('appointments')
      .select('id, client_id, barber_id, service_id, start_time, end_time, status, internal_note, notification_ids, created_at, services(name), client:profiles!client_id(full_name)')
      .eq('barber_id', barberId)
      .order('start_time', { ascending: false });
    setError(e ? new Error(e.message) : null);
    setData((rows ?? []) as BarberAppointmentRow[]);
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

export function clientDisplayName(c: BarberAppointmentRow['client']): string {
  if (!c) return '—';
  const name = Array.isArray(c) ? c[0]?.full_name : c.full_name;
  return name ?? '—';
}

export function serviceDisplayName(s: BarberAppointmentRow['services']): string {
  if (!s) return '—';
  return Array.isArray(s) ? s[0]?.name ?? '—' : s.name;
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus,
  notificationIds?: Record<string, unknown> | null
): Promise<{ error: Error | null }> {
  if (status === 'canceled' && notificationIds) {
    await cancelAppointmentReminders(notificationIds as Record<string, string>);
  }
  const payload = status === 'canceled' ? { status, notification_ids: null } : { status };
  const { error } = await supabase.from('appointments').update(payload).eq('id', id);
  return { error: error ? new Error(error.message) : null };
}

export async function updateAppointmentNote(
  id: string,
  internal_note: string | null
): Promise<{ error: Error | null }> {
  const { error } = await supabase.from('appointments').update({ internal_note }).eq('id', id);
  return { error: error ? new Error(error.message) : null };
}
