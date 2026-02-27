import { addMinutes, parseISO, isBefore, isAfter, areIntervalsOverlapping } from 'date-fns';
import { toZonedTime, fromZonedTime } from 'date-fns-tz';
import { TZ_SARAJEVO } from './constants';

export { TZ_SARAJEVO };

const TIMEZONE = TZ_SARAJEVO;

/** Time-only "HH:mm" in Sarajevo combined with a local date. */
function parseTimeInSarajevo(dateStr: string, timeStr: string): Date {
  const [h, m] = timeStr.split(':').map(Number);
  const [y, mo, d] = dateStr.split('-').map(Number);
  const localDate = new Date(y, mo - 1, d, h, m, 0, 0);
  return fromZonedTime(localDate, TIMEZONE);
}

/** Block for overlap checks (UTC). */
export interface Block {
  start: Date;
  end: Date;
}

/**
 * Generates available slot start times for a given date and barber in Europe/Sarajevo.
 * No buffer between appointments; slots respect shop hours, existing appointments, and barber breaks.
 * @param dateStr - Date in YYYY-MM-DD (Sarajevo local date).
 * @param openTime - e.g. "09:00"
 * @param closeTime - e.g. "17:00"
 * @param durationMinutes - Duration in minutes (0–480).
 * @param appointments - Barbers' appointments that day (start_time, end_time as ISO strings).
 * @param breaks - Barbers' breaks that day (break_start, break_end as ISO strings).
 */
export function getAvailableSlots(
  dateStr: string,
  openTime: string,
  closeTime: string,
  durationMinutes: number,
  appointments: { start_time: string; end_time: string }[],
  breaks: { break_start: string; break_end: string }[]
): Array<{ start: Date; end: Date }> {
  const dayStart = parseTimeInSarajevo(dateStr, openTime);
  const dayEnd = parseTimeInSarajevo(dateStr, closeTime);

  const blocked: Block[] = [
    ...appointments.map((a) => ({ start: parseISO(a.start_time), end: parseISO(a.end_time) })),
    ...breaks.map((b) => ({ start: parseISO(b.break_start), end: parseISO(b.break_end) })),
  ].filter((b) => isBefore(b.start, dayEnd) && isAfter(b.end, dayStart));

  const slots: Array<{ start: Date; end: Date }> = [];
  const stepMinutes = 15;
  let candidate = dayStart;

  while (!isAfter(addMinutes(candidate, durationMinutes), dayEnd)) {
    const slotEnd = addMinutes(candidate, durationMinutes);
    const overlaps = blocked.some((b) =>
      areIntervalsOverlapping(
        { start: candidate, end: slotEnd },
        { start: b.start, end: b.end },
        { inclusive: false }
      )
    );
    if (!overlaps) slots.push({ start: new Date(candidate.getTime()), end: slotEnd });
    candidate = addMinutes(candidate, stepMinutes);
  }

  return slots;
}

/**
 * Format a Date (UTC) to Sarajevo local time "HH:mm".
 */
export function formatTimeInSarajevo(d: Date): string {
  const zoned = toZonedTime(d, TIMEZONE);
  const h = zoned.getHours();
  const m = zoned.getMinutes();
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Format a date string YYYY-MM-DD to a display string in Sarajevo (e.g. "Mon, 15 Feb").
 */
export function formatDateInSarajevo(dateStr: string): string {
  const [y, mo, d] = dateStr.split('-').map(Number);
  const d0 = new Date(y, mo - 1, d);
  return d0.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}
