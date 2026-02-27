import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { fromZonedTime, toZonedTime } from 'date-fns-tz';
import { TZ_SARAJEVO } from '../lib/slots';

export type AdminStats = {
  todayCount: number;
  weekCount: number;
  perBarber: { barber_id: string; display_name: string; count: number }[];
};

export function useAdminStats() {
  const [data, setData] = useState<AdminStats>({ todayCount: 0, weekCount: 0, perBarber: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refetch = useCallback(async () => {
    const now = new Date();
    const zonedToday = toZonedTime(now, TZ_SARAJEVO);
    const ty = zonedToday.getFullYear();
    const tm = zonedToday.getMonth();
    const td = zonedToday.getDate();
    const todayStart = fromZonedTime(new Date(ty, tm, td, 0, 0, 0, 0), TZ_SARAJEVO).toISOString();
    const todayEnd = fromZonedTime(new Date(ty, tm, td, 23, 59, 59, 999), TZ_SARAJEVO).toISOString();
    const zonedNow = toZonedTime(now, TZ_SARAJEVO);
    const dayOfWeek = zonedNow.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monY = zonedNow.getFullYear();
    const monM = zonedNow.getMonth();
    const monD = zonedNow.getDate() + mondayOffset;
    const weekStartISO = fromZonedTime(new Date(monY, monM, monD, 0, 0, 0, 0), TZ_SARAJEVO).toISOString();
    const weekEndISO = fromZonedTime(new Date(monY, monM, monD + 6, 23, 59, 59, 999), TZ_SARAJEVO).toISOString();

    const [todayRes, weekRes, barberRes] = await Promise.all([
      supabase
        .from('appointments')
        .select('id', { count: 'exact', head: true })
        .gte('start_time', todayStart)
        .lte('start_time', todayEnd)
        .neq('status', 'canceled'),
      supabase
        .from('appointments')
        .select('id', { count: 'exact', head: true })
        .gte('start_time', weekStartISO)
        .lte('start_time', weekEndISO)
        .neq('status', 'canceled'),
      supabase
        .from('appointments')
        .select('barber_id')
        .gte('start_time', weekStartISO)
        .lte('start_time', weekEndISO)
        .neq('status', 'canceled'),
    ]);

    const todayCount = todayRes.count ?? 0;
    const weekCount = weekRes.count ?? 0;
    const barberIds = (barberRes.data ?? []) as { barber_id: string }[];
    const countByBarber = barberIds.reduce<Record<string, number>>((acc, { barber_id }) => {
      acc[barber_id] = (acc[barber_id] ?? 0) + 1;
      return acc;
    }, {});

    const barberIdsUnique = Object.keys(countByBarber);
    const barberNames =
      barberIdsUnique.length > 0
        ? await supabase
            .from('barbers')
            .select('id, display_name')
            .in('id', barberIdsUnique)
        : { data: [] as { id: string; display_name: string }[] };
    const namesMap = (barberNames.data ?? []).reduce<Record<string, string>>((acc, b) => {
      acc[b.id] = b.display_name;
      return acc;
    }, {});

    const perBarber = barberIdsUnique.map((barber_id) => ({
      barber_id,
      display_name: namesMap[barber_id] ?? barber_id.slice(0, 8),
      count: countByBarber[barber_id] ?? 0,
    }));

    setData({ todayCount, weekCount, perBarber });
    setError(todayRes.error || weekRes.error || barberRes.error ? new Error('Failed to load stats') : null);
    setLoading(false);
  }, []);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    refetch().then(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [refetch]);

  return { data, loading, error, refetch };
}
