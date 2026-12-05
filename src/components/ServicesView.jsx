import ServiceIcon from '../ServiceIcon'

/**
 * Service discovery view with city/locality filters, search, and local vs. nearby coverage switch.
 */
export default function ServicesView({
  city,
  cityNames,
  area,
  areaNames,
  query,
  scope,
  nearbyTravelFee,
  categories,
  nearbyCategories,
  onBack,
  onChangeCity,
  onChangeArea,
  onChangeQuery,
  onChangeScope,
  onSelectCategory,
}) {
  return (
    <section className="services-page" aria-labelledby="services-heading">
      <button type="button" className="back" onClick={onBack}>← Back to home</button>
      <div className="page-header">
        <h1 id="services-heading">Home services</h1>
      </div>

      <div className="filters card">
        <label>City
          <select value={city} onChange={(event) => onChangeCity(event.target.value)}>
            {cityNames.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>

        <label>Locality
          <select value={area} onChange={(event) => onChangeArea(event.target.value)}>
            <option value="">Select locality</option>
            {areaNames.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>

        <label>Search
          <input
            type="search"
            placeholder="Electrician or maid"
            value={query}
            maxLength={60}
            onChange={(event) => onChangeQuery(event.target.value)}
          />
        </label>
      </div>

      {!area ? (
        <div className="empty">
          <p>Select your locality in {city} to view available services.</p>
        </div>
      ) : (
        <>
          <div className="toolbar-row">
            <div className="switch" role="group" aria-label="Service coverage">
              <button
                type="button"
                aria-pressed={scope === 'local'}
                onClick={() => onChangeScope('local')}
              >
                In my area
              </button>
              <button
                type="button"
                aria-pressed={scope === 'nearby'}
                onClick={() => onChangeScope('nearby')}
              >
                Nearby areas
              </button>
            </div>

            <p className="summary" aria-live="polite">
              {scope === 'local'
                ? `${area}, ${city} · ₹0 travel`
                : `Near ${area} · ₹${nearbyTravelFee} travel`}
            </p>
          </div>

          {categories.length > 0 ? (
            <ul className="grid">
              {categories.map(({ name, count, startingCost }) => (
                <li key={name}>
                  <button
                    type="button"
                    className="category card"
                    onClick={() => onSelectCategory(name)}
                  >
                    <div className="cat-head">
                      <span className="tile-icon">
                        <ServiceIcon name={name} size={18} />
                      </span>
                      <span className="cat-count">{count} {count === 1 ? 'pro' : 'pros'}</span>
                    </div>
                    <strong>{name}</strong>
                    <span className="category-price">
                      <span>From <b>₹{startingCost}</b></span>
                      <span className="arrow" aria-hidden="true">→</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty">
              <p>{query.trim() ? `No matches for “${query.trim()}”` : 'No services'} in {area}.</p>
              {nearbyCategories.length > 0 && (
                <button type="button" className="text-button" onClick={() => onChangeScope('nearby')}>
                  See nearby matches (+₹{nearbyTravelFee}) →
                </button>
              )}
            </div>
          )}
        </>
      )}
    </section>
  )
}
