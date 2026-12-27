import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it } from 'vitest'
import { factsOf } from '../events/EventFacts'
import { GuidePage } from './GuidePage'
import { burst, merger } from './examples'

afterEach(cleanup)

const open = () =>
  render(
    <MemoryRouter>
      <GuidePage />
    </MemoryRouter>,
  )

it('shows how the position of an event becomes more precise', () => {
  const { container } = open()
  const region = () => container.querySelector('[aria-live] .region')
  expect(region()).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: '30 seconds' }))
  const rough = region()?.getAttribute('d')
  fireEvent.click(screen.getByRole('button', { name: '10 minutes' }))

  expect(rough).toBeTruthy()
  expect(region()?.getAttribute('d')).not.toBe(rough)
})

it('shows a picture for every explanation', () => {
  const { container } = open()

  const items = [...container.querySelectorAll('.items > li')]
  expect(items.length).toBeGreaterThan(0)
  expect(items.filter((item) => !item.querySelector('.map-picture, .picture'))).toEqual([])
})

it('explains every fact that an event can have', () => {
  open()

  for (const { label } of [...factsOf(burst), ...factsOf(merger)]) {
    expect(screen.getByRole('heading', { name: label })).toBeTruthy()
  }
})
