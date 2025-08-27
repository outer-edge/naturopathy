import { DateTime } from 'luxon';

// Returns ISO UTC string for next local morning at given hour (default 9:00)
export function nextLocalMorningUtc(tz: string, hour = 9): string {
  const now = DateTime.now().setZone(tz);
  let target = now.set({ hour, minute: 0, second: 0, millisecond: 0 });
  if (target <= now) target = target.plus({ days: 1 });
  return target.toUTC().toISO();
}

