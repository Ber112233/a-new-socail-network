import { formatDistanceToNowStrict, format, parseISO } from 'date-fns'

function toDate(input: string | Date): Date {
  return typeof input === 'string' ? parseISO(input) : input
}

/** Relative time, e.g. "5m ago", "2h ago", "3d ago". */
export function formatRelative(input?: string | Date | null): string {
  if (!input) return ''
  try {
    return `${formatDistanceToNowStrict(toDate(input))} ago`
  } catch {
    return ''
  }
}

/** Absolute date, e.g. "Jul 3, 2026". */
export function formatDate(input?: string | Date | null): string {
  if (!input) return ''
  try {
    return format(toDate(input), 'PP')
  } catch {
    return ''
  }
}

/** Short time for chat, e.g. "14:05". */
export function formatTime(input?: string | Date | null): string {
  if (!input) return ''
  try {
    return format(toDate(input), 'HH:mm')
  } catch {
    return ''
  }
}
