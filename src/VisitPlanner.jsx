import { useState } from 'react'

function localDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function VisitPlanner({ worker, travel, area, onBack, onFinish }) {
  const [mode, setMode] = useState('earliest')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [hours, setHours] = useState('1')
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
    window.scrollTo(0, 0)
  }

  return (
    <>
      <button className="back" onClick={confirmed ? onFinish : onBack}>
        {confirmed ? '← Back to home' : '← Back to professionals'}
      </button>
      <h1>{confirmed ? 'Demo visit confirmed' : 'Plan your visit'}</h1>

      <div className="visit-layout">
        {confirmed ? (
          <section className="card visit-panel" role="status">
            <h2>Your visit details</h2>
            <p>{worker.service} with <strong>{worker.name}</strong></p>
            <p>{when} · {hours} {hours === '1' ? 'hour' : 'hours'} requested</p>
            <p>Service locality: {area}, {worker.city}</p>
            <p className="demo-note">College demo only. No professional has been dispatched.</p>
            <button className="action" onClick={onFinish}>Return to homepage</button>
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
                Schedule a visit
              </button>
            </div>

            {mode === 'scheduled' && (
              <div className="date-row">
                <label>Visit date
                  <input type="date" required min={localDate(new Date())}
                    value={date} onChange={(event) => setDate(event.target.value)} />
                </label>
                <label>Preferred time
                  <input type="time" required value={time}
                    onChange={(event) => setTime(event.target.value)} />
                </label>
              </div>
            )}

            <label>Requested duration
              <select value={hours} onChange={(event) => setHours(event.target.value)}>
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? 'hour' : 'hours'}</option>
                ))}
              </select>
            </label>
            {error && <p role="alert">{error}</p>}
            <button className="action" type="submit">Confirm demo visit</button>
          </form>
        )}

        <aside className="card worker visit-panel">
          <h2>Visit summary</h2>
          <p><strong>{worker.name}</strong> · {worker.service}</p>
          <p>Visiting {area} · Based in {worker.area}</p>
          <dl>
            <div><dt>Visit charge</dt><dd>₹{worker.fee}</dd></div>
            <div><dt>Travel charge</dt><dd>₹{travel}</dd></div>
            <div className="total"><dt>Total visit fee</dt><dd>₹{total}</dd></div>
          </dl>
          <p className="demo-note">Labour and materials are priced separately. No payment is collected in this demo.</p>
        </aside>
      </div>
    </>
  )
}
