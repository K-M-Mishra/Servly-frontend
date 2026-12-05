import ServiceIcon from '../ServiceIcon'
import WorkerCard from './WorkerCard'

/**
 * Displays available professionals for a selected service category with sorting controls.
 */
export default function ProfessionalsView({
  service,
  scope,
  area,
  city,
  travel,
  workers,
  sortBy,
  onChangeSort,
  onBack,
  onSelectWorker,
}) {
  return (
    <section className="professionals-page" aria-labelledby="professionals-heading">
      <button type="button" className="back" onClick={onBack}>← All services</button>
      <div className="page-header">
        <div className="pro-title-row">
          <span className="tile-icon tile-icon-lg">
            <ServiceIcon name={service} size={22} />
          </span>
          <h1 id="professionals-heading">{service}</h1>
        </div>
        <p className="summary">
          {scope === 'local' ? `${area}, ${city}` : `Near ${area}, ${city}`}
        </p>
      </div>
      <div className="results-heading">
        <strong>{workers.length} {workers.length === 1 ? 'professional' : 'professionals'}</strong>
        {workers.length > 1 && (
          <label className="sort-label">Sort by
            <select value={sortBy} onChange={(event) => onChangeSort(event.target.value)}>
              <option value="price">Lowest visit cost</option>
              <option value="experience">Most experienced</option>
            </select>
          </label>
        )}
      </div>
      <ul className="grid worker-grid">
        {workers.map((worker) => (
          <WorkerCard
            key={[worker.city, worker.area, worker.service, worker.name].join('/')}
            worker={worker}
            travel={travel}
            onSelect={onSelectWorker}
          />
        ))}
      </ul>
    </section>
  )
}
