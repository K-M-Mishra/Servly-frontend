import { useState } from 'react'
import ServiceIcon from './ServiceIcon'

const quickSlots = [
  { value: '09:30', label: '9:30 AM' },
  { value: '12:00', label: '12:00 PM' },
  { value: '15:00', label: '3:00 PM' },
  { value: '17:30', label: '5:30 PM' },
]

function localDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function VisitPlanner({ worker, travel, area, onBack, onFinish, onConfirmed, onViewBookings }) {
  const [minDate] = useState(() => localDate(new Date()))
  const [mode, setMode] = useState('earliest')
  const [date, setDate] = useState(minDate)
  const [time, setTime] = useState('12:00')
  const [hours, setHours] = useState('1')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [confirmed, setConfirmed] = useState(false)

  const total = worker.fee + travel
  const when = mode === 'earliest'
    ? 'Earliest available visit'
    : date && time
      ? new Date(`${date}T${time}`).toLocaleString('en-IN', {
          day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
        })
      : 'Choose a date and time'

  function confirm(event) {
    event.preventDefault()
    if (mode === 'scheduled' && !(new Date(`${date}T${time}`) > new Date())) {
      setError('Choose a future date and time.')
      return
    }
    setError('')
    setConfirmed(true)
    onConfirmed?.({
      id: `${Date.now()}`,
      workerName: worker.name,
      service: worker.service,
      city: worker.city,
      area,
      workerArea: worker.area,
      when,
      hours,
      fee: worker.fee,
      travel,
      total,
      notes: notes.trim(),
    })
    window.scrollTo(0, 0)
  }

  return (
    <section className="visit-page">
      <button className="back" onClick={confirmed ? onFinish : onBack}>
        {confirmed ? '← Back to home' : '← Back to professionals'}
      </button>

      <div className="page-header">
        <h1>{confirmed ? 'Visit confirmed' : 'Plan your visit'}</h1>
      </div>

      <div className="visit-layout">
        {confirmed ? (
          <section className="card visit-panel confirmed-panel" role="status">
            <span className="status-pill">Confirmed (Demo)</span>
            <h2>Visit details</h2>
            <dl className="confirmed-meta">
              <div>
                <dt>Professional</dt>
                <dd>{worker.name} · {worker.service}</dd>
              </div>
              <div>
                <dt>Timing</dt>
                <dd>{when} · {hours} {hours === '1' ? 'hour' : 'hours'}</dd>
              </div>
              <div>
                <dt>Locality</dt>
                <dd>{area}, {worker.city}</dd>
              </div>
              {notes.trim() && (
                <div>
                  <dt>Notes</dt>
                  <dd>{notes.trim()}</dd>
                </div>
              )}
            </dl>
            <div className="confirmed-actions">
              <button className="action" onClick={onViewBookings}>View bookings</button>
              <button className="secondary-btn" onClick={onFinish}>Back to home</button>
            </div>
          </section>
        ) : (
          <form className="card visit-panel" onSubmit={confirm}>
            <h2>When do you need help?</h2>
            <div className="switch" role="group" aria-label="Visit timing">
              <button type="button" aria-pressed={mode === 'earliest'}
                onClick={() => { setMode('earliest'); setError('') }}>
                Earliest available
              </button>
              <button type="button" aria-pressed={mode === 'scheduled'}
                onClick={() => { setMode('scheduled'); setError('') }}>
                Schedule a slot
              </button>
            </div>

            {mode === 'scheduled' && (
              <>
                <div className="date-row">
                  <label>Visit date
                    <input type="date" required min={minDate}
                      value={date} onChange={(event) => { setDate(event.target.value); setError('') }} />
                  </label>
                  <label>Preferred time
                    <input type="time" required value={time}
                      onChange={(event) => { setTime(event.target.value); setError('') }} />
                  </label>
                </div>

                <div className="slot-picker">
                  <span className="slot-label">Quick slots</span>
                  <div className="slot-chips">
                    {quickSlots.map((slot) => (
                      <button key={slot.value} type="button"
                        className="slot-chip"
                        aria-pressed={time === slot.value}
                        onClick={() => { setTime(slot.value); setError('') }}>
                        {slot.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <label>Duration
              <select value={hours} onChange={(event) => setHours(event.target.value)}>
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? 'hour' : 'hours'}</option>
                ))}
              </select>
            </label>

            <label>Notes (optional)
              <input type="text" maxLength={100}
                placeholder="e.g. Ceiling fan regulator"
                value={notes} onChange={(event) => setNotes(event.target.value)} />
            </label>

            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="action" type="submit">Confirm visit</button>
          </form>
        )}

        <aside className="card worker visit-panel visit-slip">
          <div className="slip-head">
            <span className="service-badge">
              <ServiceIcon name={worker.service} size={14} />
              <span>{worker.service}</span>
            </span>
          </div>
          <h2>{worker.name}</h2>
          <p className="worker-meta">{area} · Based in {worker.area}, {worker.city}</p>
          <dl>
            <div><dt>Visit charge</dt><dd>₹{worker.fee}</dd></div>
            <div><dt>Travel charge</dt><dd>₹{travel}</dd></div>
            <div className="total"><dt>Total visit fee</dt><dd>₹{total}</dd></div>
          </dl>
          <p className="demo-note">Labour and materials priced separately. Demo booking only.</p>
        </aside>
      </div>
    </section>
  )
}
