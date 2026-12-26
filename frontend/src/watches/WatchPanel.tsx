import { useState, type FormEvent } from 'react'
import {
  addWatch,
  removeWatch,
  type Messenger,
  type Notification,
  type SkyEvent,
  type Watch,
} from '../api'
import { ALERT_TYPES, MESSENGERS, ago, degrees, position } from '../format'

interface Props {
  watches: Watch[]
  notifications: Notification[]
  selected: SkyEvent | null
  now: number
  onChange: () => void
  onSelect: (id: string) => void
}

export function WatchPanel({ watches, notifications, selected, now, onChange, onSelect }: Props) {
  const [error, setError] = useState<string | null>(null)

  async function run(action: () => Promise<unknown>): Promise<boolean> {
    try {
      await action()
      setError(null)
      onChange()
      return true
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Request failed')
      return false
    }
  }

  return (
    <section className="panel" aria-label="Watches">
      <h2>Watches</h2>
      <p className="muted">Get told when something happens in the part of the sky you care about.</p>
      {error && <p className="error">{error}</p>}
      <ul className="watches">
        {watches.map((watch) => (
          <li key={watch.id}>
            <strong>{watch.name}</strong>
            <button type="button" className="link" onClick={() => run(() => removeWatch(watch.id))}>
              Remove
            </button>
            <span>{describe(watch)}</span>
          </li>
        ))}
      </ul>
      <WatchForm selected={selected} onAdd={(input) => run(() => addWatch(input))} />

      <h2>Notifications</h2>
      {notifications.length === 0 && <p className="muted">Nothing yet.</p>}
      <ul className="notifications">
        {notifications.map((notification) => (
          <li key={notification.id}>
            <button type="button" className="link" onClick={() => onSelect(notification.eventId)}>
              {notification.mission} {notification.eventName}
            </button>
            <span>
              {ALERT_TYPES[notification.alertType]}, {ago(notification.createdAt, now)}, for “
              {notification.watchName}”
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function describe(watch: Watch): string {
  const signal = watch.messenger ? MESSENGERS[watch.messenger].label : 'Every signal'
  return watch.ra !== null && watch.dec !== null && watch.radius !== null
    ? `${signal} within ${degrees(watch.radius)} of ${position(watch.ra, watch.dec)}`
    : `${signal}, whole sky`
}

interface FormProps {
  selected: SkyEvent | null
  onAdd: (watch: Parameters<typeof addWatch>[0]) => Promise<boolean>
}

const EMPTY = { name: '', messenger: '', ra: '', dec: '', radius: '' }

function WatchForm({ selected, onAdd }: FormProps) {
  const [form, setForm] = useState(EMPTY)
  const set = (field: keyof typeof EMPTY) => (change: { target: { value: string } }) =>
    setForm((previous) => ({ ...previous, [field]: change.target.value }))
  const hasRegion = form.ra !== '' || form.dec !== '' || form.radius !== ''

  async function submit(event: FormEvent) {
    event.preventDefault()
    const added = await onAdd({
      name: form.name,
      mission: null,
      messenger: (form.messenger || null) as Messenger | null,
      ra: hasRegion ? Number(form.ra) : null,
      dec: hasRegion ? Number(form.dec) : null,
      radius: hasRegion ? Number(form.radius) : null,
    })
    if (added) setForm(EMPTY)
  }

  function fillSelectedPosition() {
    if (selected?.ra == null || selected.dec == null) return
    const { ra, dec } = selected
    setForm((previous) => ({
      ...previous,
      ra: ra.toFixed(2),
      dec: dec.toFixed(2),
      radius: previous.radius || '10',
    }))
  }

  return (
    <form onSubmit={submit}>
      <label className="wide">
        Name
        <input required maxLength={80} value={form.name} onChange={set('name')} />
      </label>
      <label className="wide">
        Signal
        <select value={form.messenger} onChange={set('messenger')}>
          <option value="">Every signal</option>
          {Object.entries(MESSENGERS).map(([messenger, { label }]) => (
            <option key={messenger} value={messenger}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        RA (°)
        <input type="number" min="0" max="360" step="any" required={hasRegion} value={form.ra} onChange={set('ra')} />
      </label>
      <label>
        Dec (°)
        <input type="number" min="-90" max="90" step="any" required={hasRegion} value={form.dec} onChange={set('dec')} />
      </label>
      <label>
        Radius (°)
        <input type="number" min="0.1" max="180" step="any" required={hasRegion} value={form.radius} onChange={set('radius')} />
      </label>
      <div className="wide actions">
        <button type="submit">Add watch</button>
        {selected?.ra != null && (
          <button type="button" className="link" onClick={fillSelectedPosition}>
            Use position of selected event
          </button>
        )}
      </div>
      <p className="muted wide">Leave the position empty to watch the whole sky.</p>
    </form>
  )
}
