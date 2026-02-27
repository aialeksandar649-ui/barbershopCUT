import Constants from 'expo-constants';
import { addHours, addMinutes } from 'date-fns';

export type AppointmentNotificationIds = {
  '24h': string;
  '1h': string;
  '30m': string;
};

/** expo-notifications is not available in Expo Go (SDK 53+). Use dev build for local notifications. */
function getNotifications(): typeof import('expo-notifications') | null {
  if (Constants.appOwnership === 'expo') return null;
  try {
    return require('expo-notifications');
  } catch {
    return null;
  }
}

/**
 * Schedules local reminders for an appointment: 24h, 1h, and 30m before startTime.
 * Only schedules if the trigger time is in the future.
 * Returns the notification IDs to store in appointments.notification_ids.
 * Returns null in Expo Go or if permissions/APIs are unavailable.
 */
export async function scheduleAppointmentReminders(
  startTime: Date,
  options: { title?: string; body?: string } = {}
): Promise<AppointmentNotificationIds | null> {
  const Notifications = getNotifications();
  if (!Notifications) return null;

  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return null;

  const title = options.title ?? 'CUT – Appointment reminder';
  const body = options.body ?? 'Your appointment is coming up.';

  const now = Date.now();
  const t24h = addHours(startTime, -24).getTime();
  const t1h = addHours(startTime, -1).getTime();
  const t30m = addMinutes(startTime, -30).getTime();

  const ids: Partial<AppointmentNotificationIds> = {};

  if (t24h > now) {
    const id = await Notifications.scheduleNotificationAsync({
      content: { title, body: `24 hours: ${body}` },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(t24h) },
    });
    ids['24h'] = id;
  }
  if (t1h > now) {
    const id = await Notifications.scheduleNotificationAsync({
      content: { title, body: `1 hour: ${body}` },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(t1h) },
    });
    ids['1h'] = id;
  }
  if (t30m > now) {
    const id = await Notifications.scheduleNotificationAsync({
      content: { title, body: `30 minutes: ${body}` },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(t30m) },
    });
    ids['30m'] = id;
  }

  if (Object.keys(ids).length === 0) return null;
  return ids as AppointmentNotificationIds;
}

/**
 * Cancels all scheduled reminders for an appointment using stored notification_ids.
 * No-op in Expo Go or if expo-notifications is unavailable.
 */
export async function cancelAppointmentReminders(
  notificationIds: Record<string, string> | null
): Promise<void> {
  if (!notificationIds || typeof notificationIds !== 'object') return;
  const Notifications = getNotifications();
  if (!Notifications) return;
  const ids = Object.values(notificationIds).filter((v): v is string => typeof v === 'string');
  await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
}
