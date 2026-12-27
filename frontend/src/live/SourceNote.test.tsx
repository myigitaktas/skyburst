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

it('does not claim a connection before the first contact', () => {
  show(null)
  expect(screen.getByText(/Waiting for contact/)).toBeTruthy()
})
