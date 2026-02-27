import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { TZ_SARAJEVO } from '../lib/slots';
import { fromZonedTime } from 'date-fns-tz';

export type UseBarberAvailabilityOptions = {
  /** When rescheduling, exclude this appointment so its current slot can be selected. */
  excludeAppointmentId?: string;
};

/**
 * Fetches a barber's appointments and breaks for a given Sarajevo date (YYYY-MM-DD).
 * Subscribes to Realtime so when a term is reserved or canceled, the list updates immediately.
 * Requires `appointments` in supabase_realtime publication (Dashboard → Database → Replication).
 */
export function useBarberAvailability(
  barberId: string | null,
  dateStr: string | null,
  options: UseBarberAvailabilityOptions = {}
) {
  const { excludeAppointmentId } = options;
  const [appointments, setAppointments] = useState<{ start_time: string; end_time: string }[]>([]);
  const [breaks, setBreaks] = useState<{ break_start: string; break_end: string }[]>([]);
  const [loading, setLoading] = useState(!!barberId && !!dateStr);

  const fetchForDay = useCallback(
    async (bid: string, dStr: string) => {
      const [y, m, d] = dStr.split('-').map(Number);
      const localStart = new Date(y, m - 1, d, 0, 0, 0, 0);
      const localEnd = new Date(y, m - 1, d, 23, 59, 59, 999);
      const dayStart = fromZonedTime(localStart, TZ_SARAJEVO).toISOString();
      const dayEnd = fromZonedTime(localEnd, TZ_SARAJEVO).toISOString();

      let appointmentsQuery = supabase
        .from('appointments')
        .select('start_time, end_time')
        .eq('barber_id', bid)
        .lt('start_time', dayEnd)
        .gt('end_time', dayStart)
        .neq('status', 'canceled');
      if (excludeAppointmentId) {
        appointmentsQuery = appointmentsQuery.neq('id', excludeAppointmentId);
      }
      const [appRes, breakRes] = await Promise.all([
        appointmentsQuery,
        supabase
          .from('barber_breaks')
          .select('break_start, break_end')
          .eq('barber_id', bid)
          .lt('break_start', dayEnd)
          .gt('break_end', dayStart),
      ]);
      return {
        appointments: (appRes.data ?? []) as { start_time: string; end_time: string }[],
        breaks: (breakRes.data ?? []) as { break_start: string; break_end: string }[],
      };
    },
    [excludeAppointmentId]
  );

  useEffect(() => {
    if (!barberId || !dateStr) {
      setAppointments([]);
      setBreaks([]);
      setLoading(false);
      return;
    }

    let mounted = true;

    (async () => {
      const result = await fetchForDay(barberId, dateStr);
      if (!mounted) return;
      setAppointments(result.appointments);
      setBreaks(result.breaks);
      setLoading(false);
    })();

    const channelName = `barber-availability:${barberId}:${dateStr}`;
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'appointments',
          filter: `barber_id=eq.${barberId}`,
        },
        async () => {
          const result = await fetchForDay(barberId, dateStr);
          if (mounted) {
            setAppointments(result.appointments);
            setBreaks(result.breaks);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'appointments',
          filter: `barber_id=eq.${barberId}`,
        },
        async () => {
          const result = await fetchForDay(barberId, dateStr);
          if (mounted) {
            setAppointments(result.appointments);
            setBreaks(result.breaks);
          }
        }
      )
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, [barberId, dateStr, fetchForDay]);

  return { appointments, breaks, loading };
}
