import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export type AdminAppointmentRow = {
  id: string;
  client_id: string;
  barber_id: string;
  service_id: string;
  start_time: string;
  end_time: string;
  status: string;
  internal_note: string | null;
  created_at: string;
  services?: { name: string }[] | { name: string } | null;
  barbers?: { display_name: string }[] | { display_name: string } | null;
  client?: { full_name: string | null }[] | { full_name: string | null } | null;
};

export type AdminDateRangeMode = 'all' | 'last30' | 'last90' | 'last365' | 'custom';

export function useAdminAppointments(
  mode: AdminDateRangeMode,
  fromStr: string | null,
  toStr: string | null,
  barberIdFilter: string | null,
  statusFilter: string | null
) {
  const [data, setData] = useState<AdminAppointmentRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = useCallback(async () => {
    let startIso: string | null = null;
    let endIso: string | null = null;

    const now = new Date();

    if (mode === 'custom') {
      if (fromStr && toStr) {
        // Use raw ISO date strings without constructing Date objects
        startIso = `${fromStr}T00:00:00.000Z`;
        endIso = `${toStr}T23:59:59.999Z`;
      } else {
        startIso = null;
        endIso = null;
      }
    } else if (mode === 'last30' || mode === 'last90' || mode === 'last365') {
      // Interpret as upcoming window (from now forward)
      const days =
        mode === 'last30' ? 30 :
        mode === 'last90' ? 90 :
        365;
      const ms = days * 24 * 60 * 60 * 1000;
      const end = new Date(now.getTime() + ms);
      startIso = now.toISOString();
      endIso = end.toISOString();
    } else {
      // 'all' – no explicit date filter
      startIso = null;
      endIso = null;
    }

    let query = supabase
      .from('appointments')
      .select(
        'id, client_id, barber_id, service_id, start_time, end_time, status, internal_note, created_at, ' +
          'services(name), barbers(display_name), client:profiles!client_id(full_name)'
      )
      .order('start_time', { ascending: true });

    if (startIso && endIso) {
      query = query.gte('start_time', startIso).lte('start_time', endIso);
    }

    if (barberIdFilter) {
      query = query.eq('barber_id', barberIdFilter);
    }
    if (statusFilter) {
      query = query.eq('status', statusFilter);
    }

    const { data: rows, error: e } = await query;
    setError(e ? new Error(e.message) : null);
    setData((rows ?? []) as AdminAppointmentRow[]);
    setLoading(false);
  }, [mode, fromStr, toStr, barberIdFilter, statusFilter]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    refetch().then(() => {
      if (mounted) setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [mode, fromStr, toStr, barberIdFilter, statusFilter, refetch]);

  return { data, loading, error, refetch };
}

export function adminServiceName(s: AdminAppointmentRow['services']): string {
  if (!s) return '—';
  return Array.isArray(s) ? s[0]?.name ?? '—' : s.name;
}
export function adminBarberName(b: AdminAppointmentRow['barbers']): string {
  if (!b) return '—';
  return Array.isArray(b) ? b[0]?.display_name ?? '—' : b.display_name;
}
export function adminClientName(c: AdminAppointmentRow['client']): string {
  if (!c) return '—';
  const name = Array.isArray(c) ? c[0]?.full_name : c.full_name;
  return name ?? '—';
}
