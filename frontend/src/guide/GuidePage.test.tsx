import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it } from 'vitest'
import { GuidePage } from './GuidePage'

afterEach(cleanup)

const open = () =>
  render(
    <MemoryRouter>
      <GuidePage />
    </MemoryRouter>,
  )

it('shows how the position of an event becomes more precise', () => {
  open()
  const region = () => screen.getAllByRole('group', { name: 'Map of the sky with recent events' })[1]?.querySelector('.region')
  expect(region()).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: '30 seconds' }))
  const rough = region()?.getAttribute('d')
  fireEvent.click(screen.getByRole('button', { name: '10 minutes' }))

  expect(rough).toBeTruthy()
  expect(region()?.getAttribute('d')).not.toBe(rough)
})

it('explains every number on the map', () => {
  const { container } = open()

  expect(container.querySelectorAll('.callouts li')).toHaveLength(container.querySelectorAll('.callout').length)
})
