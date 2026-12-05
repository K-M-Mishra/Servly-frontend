import { memo } from 'react'
import { getWorkerInitials } from '../utils/catalog'

/**
 * Displays a single service professional card with upfront visit and travel fees.
 */
function WorkerCard({ worker, travel, onSelect }) {
  return (
    <li className="worker card">
      <div className="worker-top">
        <div className="worker-identity">
          <span className="worker-avatar" aria-hidden="true">
            {getWorkerInitials(worker.name)}
          </span>
          <div>
            <h2>{worker.name}</h2>
            <p className="worker-area">{worker.area}, {worker.city}</p>
          </div>
        </div>
        <span className="exp-tag">{worker.experience} yrs exp</span>
      </div>
      <dl>
        <div><dt>Visit charge</dt><dd>₹{worker.fee}</dd></div>
        <div><dt>Travel charge</dt><dd>₹{travel}</dd></div>
        <div className="total"><dt>Total visit cost</dt><dd>₹{worker.fee + travel}</dd></div>
      </dl>
      <button type="button" className="action worker-action" onClick={() => onSelect(worker)}>
        Book visit <span aria-hidden="true">→</span>
      </button>
    </li>
  )
}

export default memo(WorkerCard)
