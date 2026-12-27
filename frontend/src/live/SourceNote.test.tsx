import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { SourceNote } from './SourceNote'

const NOW = Date.parse('2026-03-01T10:00:00Z')
const show = (lastContact: string | null) => render(<SourceNote source={{ mode: 'GCN', lastContact }} now={NOW} />)

afterEach(cleanup)

it('explains quiet hours while the connection works', () => {
  show('2026-03-01T09:59:00Z')
  expect(screen.getByText(/Real alerts/)).toBeTruthy()
})

it('admits that the connection is broken', () => {
  show('2026-03-01T07:00:00Z')
  expect(screen.getByText(/No contact with NASA since 3 h ago/)).toBeTruthy()
})

it('says since when a snapshot covers events and when it was updated', () => {
  const source = { mode: 'SNAPSHOT', lastContact: '2026-02-20T10:00:00Z', firstEvent: '2026-01-20T10:00:00Z' } as const
  render(<SourceNote source={source} now={NOW} />)
  expect(screen.getByText(/Real alerts since 20 January 2026.*last updated on 20 February 2026 at 10:00 UTC/)).toBeTruthy()
})

it('does not claim a connection before the first contact', () => {
  show(null)
  expect(screen.getByText(/Waiting for contact/)).toBeTruthy()
})
