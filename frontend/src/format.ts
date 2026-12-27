import type { AlertType, Messenger, SkyEvent } from './api'

export const MESSENGERS: Record<Messenger, { label: string; color: string }> = {
  ELECTROMAGNETIC: { label: 'Light', color: 'var(--electromagnetic)' },
  GRAVITATIONAL_WAVE: { label: 'Gravitational waves', color: 'var(--gravitational-wave)' },
  NEUTRINO: { label: 'Neutrinos', color: 'var(--neutrino)' },
}

export const ALERT_TYPES: Record<AlertType, string> = {
  INITIAL: 'First notice',
  SUBSEQUENT: 'Seen again',
  UPDATE: 'Update',
  RETRACTION: 'Retraction',
}

export const eventTitle = (event: SkyEvent) => event.name ?? event.externalId

/** Astronomers log everything in UTC, so the interface does too. */
export function utc(time: string): string {
  return `${new Date(time).toISOString().slice(0, 19).replace('T', ' ')} UTC`
}

const longDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export const day = (time: string): string => longDate.format(new Date(time))

/** Hours and minutes, for texts that already name the day. */
export const clock = (time: string): string => `${new Date(time).toISOString().slice(11, 16)} UTC`

export function ago(time: string, now: number): string {
  const seconds = Math.max(0, Math.round((now - Date.parse(time)) / 1000))
  if (seconds < 60) return `${seconds} s ago`
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`
  if (seconds < 86_400) return `${Math.floor(seconds / 3600)} h ago`
  return `${Math.floor(seconds / 86_400)} d ago`
}

export function degrees(value: number): string {
  return `${value.toFixed(value !== 0 && Math.abs(value) < 1 ? 2 : 1)}°`
}

export function position(ra: number, dec: number): string {
  return `RA ${ra.toFixed(2)}°, Dec ${dec >= 0 ? '+' : '−'}${Math.abs(dec).toFixed(2)}°`
}

/** Turns a rate in Hz into the average waiting time for a false alarm this significant. */
export function falseAlarm(rate: number): string {
  if (rate <= 0) return 'negligible'
  const days = 1 / rate / 86_400
  if (days < 1) return `one every ${roughly(days * 24)} hours`
  if (days < 365) return `one every ${roughly(days)} days`
  return `one every ${roughly(days / 365.25)} years`
}

const roughly = (value: number) => value.toLocaleString('en', { maximumSignificantDigits: 2 })
