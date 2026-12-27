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

it('says which days a snapshot covers and that it stays the same', () => {
  const source = { mode: 'SNAPSHOT', lastContact: '2026-02-20T10:00:00Z', firstEvent: '2026-01-20T10:00:00Z' } as const
  render(<SourceNote source={source} now={NOW} />)
  expect(screen.getByText(/fixed copy of real alerts from 20 January 2026 to 20 February 2026/)).toBeTruthy()
})

it('does not claim a connection before the first contact', () => {
  show(null)
  expect(screen.getByText(/Waiting for contact/)).toBeTruthy()
})
