import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { citedKeys } from '../citations/citations'
import { StarPage } from './StarPage'
import { explanation, sources } from './explanation'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const open = () =>
  render(
    <MemoryRouter>
      <StarPage />
    </MemoryRouter>,
  )

const card = (name: string) => within(screen.getByRole('heading', { name }).closest('li') as HTMLElement)
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))

describe('star simulator', () => {
  it('jumps to a moment and shows the planets at that time', () => {
    open()
    click(/The Sun today/)
    expect(card('Earth').getByText('Liquid oceans')).toBeTruthy()

    click(/Earth Swallowed by the star/)
    expect(card('Earth').getByText(/Nothing is left of it/)).toBeTruthy()
    expect(card('Mars').getByText('Dry land')).toBeTruthy()
  })

  it('plays to the end and stops', () => {
    vi.useFakeTimers()
    open()
    click('Play')
    act(() => vi.advanceTimersByTime(61_000))

    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy()
    expect(screen.getAllByText('White dwarf').length).toBeGreaterThan(0)
  })

  it('offers the way a black hole forms only for heavy stars', () => {
    open()
    expect(screen.queryByLabelText('How the black hole forms')).toBeNull()
    click('Black hole')
    fireEvent.change(screen.getByLabelText('How the black hole forms'), { target: { value: 'quiet' } })
    expect(screen.getByRole('button', { name: /almost without an explosion/ })).toBeTruthy()
  })

  it('changes, removes and adds planets, but never more than five', () => {
    open()
    const add = () => screen.getByRole('button', { name: 'Add a planet' }) as HTMLButtonElement
    expect(add().disabled).toBe(true)

    fireEvent.click(card('Jupiter').getByText('Remove Jupiter'))
    expect(screen.queryByRole('heading', { name: 'Jupiter' })).toBeNull()
    fireEvent.click(add())
    expect(add().disabled).toBe(true)

    // A gas planet cannot be as light as the Earth.
    fireEvent.change(card('Planet 5').getByLabelText('Type'), { target: { value: 'gas' } })
    expect(card('Planet 5').getByText('10 × Earth')).toBeTruthy()
  })

  it('cites exactly the sources it lists', () => {
    expect([...new Set(citedKeys(explanation))].sort()).toEqual(Object.keys(sources).sort())
  })
})
