import { expect, it } from 'vitest'
import { ago, falseAlarm, position, utc } from './format'

it('explains false alarm rates as waiting times', () => {
  expect(falseAlarm(1e-5)).toBe('one every 1.2 days')
  expect(falseAlarm(1e-10)).toBe('one every 320 years')
  expect(falseAlarm(1e-3)).toBe('one every 0.28 hours')
})

it('writes times and positions the way observatories do', () => {
  expect(utc('2026-03-01T10:00:00.123456Z')).toBe('2026-03-01 10:00:00 UTC')
  expect(position(12.5, -3.25)).toBe('RA 12.50°, Dec −3.25°')
  expect(ago('2026-03-01T10:00:00Z', Date.parse('2026-03-01T12:30:00Z'))).toBe('2 h ago')
})
