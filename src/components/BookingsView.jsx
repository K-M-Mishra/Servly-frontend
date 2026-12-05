import ServiceIcon from '../ServiceIcon'

/**
 * Lists scheduled demo visits stored for the active browser session.
 */
export default function BookingsView({ bookings, onBack, onBrowseServices, onCancel }) {
  return (
    <section className="bookings-page" aria-labelledby="bookings-heading">
      <button type="button" className="back" onClick={onBack}>← Back to home</button>
      <div className="page-header">
        <h1 id="bookings-heading">My bookings</h1>
      </div>

      {bookings.length === 0 ? (
        <div className="empty">
          <p>No visits scheduled yet.</p>
          <button type="button" className="action empty-cta" onClick={onBrowseServices}>
            Browse services →
          </button>
        </div>
      ) : (
        <ul className="bookings-list">
          {bookings.map((item) => (
            <li key={item.id} className="card booking-item">
              <div className="booking-main">
                <div className="booking-head">
                  <span className="service-badge">
                    <ServiceIcon name={item.service} size={14} />
                    <span>{item.service}</span>
                  </span>
                  <span className="status-pill">Confirmed</span>
                </div>
                <h2>{item.workerName}</h2>
                <p className="booking-meta">
                  {item.when} · {item.hours} {item.hours === '1' ? 'hour' : 'hours'} · {item.area}, {item.city}
                </p>
                {item.notes && <p className="booking-notes">Note: “{item.notes}”</p>}
              </div>
              <div className="booking-side">
                <div className="booking-total">
                  <span>Total</span>
                  <strong>₹{item.total}</strong>
                </div>
                <button type="button" className="cancel-btn" onClick={() => onCancel(item.id)}>
                  Cancel
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
