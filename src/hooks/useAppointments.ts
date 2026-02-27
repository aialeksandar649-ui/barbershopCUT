import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { cancelAppointmentReminders, scheduleAppointmentReminders } from '../notifications/scheduler';
import type { Appointment } from '../types/database';

export type AppointmentWithDetails = Appointment & {
  services?: { name: string; duration_minutes?: number }[] | { name: string; duration_minutes?: number } | null;
  barbers?: { display_name: string }[] | { display_name: string } | null;
};

export function serviceName(s: AppointmentWithDetails['services']): string {
  if (!s) return '—';
  return Array.isArray(s) ? s[0]?.name ?? '—' : s.name;
}
export function barberName(b: AppointmentWithDetails['barbers']): string {
  if (!b) return '—';
  return Array.isArray(b) ? b[0]?.display_name ?? '—' : b.display_name;
}

export function useAppointments(clientId: string | undefined) {
  const [data, setData] = useState<AppointmentWithDetails[]>([]);
  const [loading, setLoading] = useState(!!clientId);
  const [error, setError] = useState<Error | null>(null);

  const refetch = useCallback(async () => {
    if (!clientId) return;
    const { data: rows, error: e } = await supabase
      .from('appointments')
      .select('id, client_id, barber_id, service_id, start_time, end_time, status, internal_note, notification_ids, created_at, services(name), barbers(display_name)')
      .eq('client_id', clientId)
      .order('start_time', { ascending: false });
    setError(e ? new Error(e.message) : null);
    setData((rows ?? []) as unknown as AppointmentWithDetails[]);
  }, [clientId]);

  useEffect(() => {
    if (!clientId) {
      setData([]);
      setLoading(false);
      return;
    }
    let mounted = true;
    setLoading(true);
    refetch().then(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [clientId, refetch]);

  return { data, loading, error, refetch };
}

export async function createAppointment(params: {
  client_id: string;
  barber_id: string;
  service_id: string;
  start_time: string;
  end_time: string;
}): Promise<{ data: Appointment | null; error: Error | null }> {
  const { data, error } = await supabase
    .from('appointments')
    .insert({
      client_id: params.client_id,
      barber_id: params.barber_id,
      service_id: params.service_id,
      start_time: params.start_time,
      end_time: params.end_time,
      status: 'upcoming',
    })
    .select('id, client_id, barber_id, service_id, start_time, end_time, status, internal_note, notification_ids, created_at')
    .single();
  return { data: data as Appointment | null, error: error ? new Error(error.message) : null };
}

export async function updateAppointmentNotificationIds(
  appointmentId: string,
  notification_ids: Record<string, string> | null
): Promise<{ error: Error | null }> {
  const { error } = await supabase
    .from('appointments')
    .update({ notification_ids })
    .eq('id', appointmentId);
  return { error: error ? new Error(error.message) : null };
}

export async function cancelAppointmentClient(
  appointmentId: string,
  notificationIds: Record<string, unknown> | null
): Promise<{ error: Error | null }> {
  await cancelAppointmentReminders(notificationIds as Record<string, string> | null);
  const { error } = await supabase
    .from('appointments')
    .update({ status: 'canceled', notification_ids: null })
    .eq('id', appointmentId);
  return { error: error ? new Error(error.message) : null };
}

/** Fetches a single appointment with service and barber for the reschedule screen. */
export async function fetchAppointmentForClient(
  clientId: string,
  appointmentId: string
): Promise<AppointmentWithDetails | null> {
  const { data, error } = await supabase
    .from('appointments')
    .select('id, client_id, barber_id, service_id, start_time, end_time, status, internal_note, notification_ids, created_at, services(name, duration_minutes), barbers(display_name)')
    .eq('id', appointmentId)
    .eq('client_id', clientId)
    .single();
  if (error || !data) return null;
  return data as unknown as AppointmentWithDetails;
}

/**
 * Reschedules an appointment to new start/end times. Cancels old reminders, schedules new ones, updates DB.
 * Enforce 30-min rule and overlap rules at UI/DB level before calling.
 */
export async function updateAppointmentReschedule(
  appointmentId: string,
  newStartTime: Date,
  newEndTime: Date,
  oldNotificationIds: Record<string, unknown> | null
): Promise<{ error: Error | null }> {
  await cancelAppointmentReminders(oldNotificationIds as Record<string, string> | null);
  const newIds = await scheduleAppointmentReminders(newStartTime);
  const { error } = await supabase
    .from('appointments')
    .update({
      start_time: newStartTime.toISOString(),
      end_time: newEndTime.toISOString(),
      notification_ids: newIds ?? null,
    })
    .eq('id', appointmentId);
  return { error: error ? new Error(error.message) : null };
}
