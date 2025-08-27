import { DateTime } from 'luxon'

/**
 * Get the next local morning time in UTC for a given timezone
 * @param tz - IANA timezone string (e.g., 'Pacific/Auckland')
 * @param hour - Hour of day (default: 9 for 9:00 AM)
 * @returns ISO timestamp in UTC
 */
export function nextLocalMorningUtc(tz: string, hour: number = 9): string {
  const now = DateTime.now()
  const localTime = now.setZone(tz)
  
  // Get today's target hour in local time
  let targetLocal = localTime.set({ hour, minute: 0, second: 0, millisecond: 0 })
  
  // If it's already past the target hour today, move to tomorrow
  if (localTime.hour >= hour) {
    targetLocal = targetLocal.plus({ days: 1 })
  }
  
  // Convert to UTC
  return targetLocal.toUTC().toISO()
}

/**
 * Convert UTC timestamp to patient's local timezone
 * @param utcTimestamp - ISO timestamp in UTC
 * @param tz - Patient's IANA timezone
 * @returns Formatted local time string
 */
export function utcToLocal(utcTimestamp: string, tz: string): string {
  return DateTime.fromISO(utcTimestamp, { zone: 'utc' })
    .setZone(tz)
    .toFormat('yyyy-MM-dd HH:mm')
}

/**
 * Get current time in patient's timezone
 * @param tz - IANA timezone string
 * @returns Formatted local time string
 */
export function getCurrentLocalTime(tz: string): string {
  return DateTime.now().setZone(tz).toFormat('yyyy-MM-dd HH:mm')
}

/**
 * Validate if a timezone string is valid IANA format
 * @param tz - Timezone string to validate
 * @returns True if valid
 */
export function isValidTimezone(tz: string): boolean {
  try {
    DateTime.now().setZone(tz)
    return true
  } catch {
    return false
  }
}

/**
 * Get a list of common timezones for New Zealand and Australia
 */
export const COMMON_TIMEZONES = [
  { value: 'Pacific/Auckland', label: 'New Zealand (Auckland)' },
  { value: 'Pacific/Chatham', label: 'New Zealand (Chatham Islands)' },
  { value: 'Australia/Sydney', label: 'Australia (Sydney)' },
  { value: 'Australia/Melbourne', label: 'Australia (Melbourne)' },
  { value: 'Australia/Brisbane', label: 'Australia (Brisbane)' },
  { value: 'Australia/Perth', label: 'Australia (Perth)' },
  { value: 'Australia/Adelaide', label: 'Australia (Adelaide)' },
] as const