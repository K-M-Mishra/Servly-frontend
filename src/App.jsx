import ServlyHeader from './ServlyHeader'
import HowServlyWorks from './HowServlyWorks'
import { useState } from 'react'
import { services } from './services'
import { cities, getAvailableWorkers, nearbyTravelFee } from './localities'
import VisitPlanner from './VisitPlanner'
import './App.css'
import './dark-theme.css'

function WorkerCard({ worker, travel, onSelect }) {
  return (
    <li className="worker card">
      <h2>{worker.name}</h2>
      <p>{worker.area}, {worker.city} · {worker.experience} years of experience</p>
      <dl>
        <div><dt>Visit charge</dt><dd>₹{worker.fee}</dd></div>
        <div><dt>Travel charge</dt><dd>₹{travel}</dd></div>
        <div className="total"><dt>Total visit cost</dt><dd>₹{worker.fee + travel}</dd></div>
      </dl>
      <button className="action worker-action" onClick={() => onSelect(worker)}>
        Plan a visit <span aria-hidden="true">→</span>
      </button>
    </li>
  )
}

function matchingCategories(workers, search, travel) {
  return services.flatMap(({ name }) => {
    if (!name.toLowerCase().includes(search)) return []

    const matches = workers.filter((worker) => worker.service === name)
    if (!matches.length) return []

    return [{
      name,
      count: matches.length,
      startingCost: Math.min(...matches.map((worker) => worker.fee + travel)),
    }]
  })
}

function App() {
  const [bookingWorker, setBookingWorker] = useState(null)
  const [page, setPage] = useState('home')
  const [city, setCity] = useState('Lucknow')
  const [area, setArea] = useState('')
  const [scope, setScope] = useState('local')
  const [query, setQuery] = useState('')
  const [service, setService] = useState('')
  const [sortBy, setSortBy] = useState('price')

  const workers = getAvailableWorkers(city, area, scope)
  const travel = scope === 'nearby' ? nearbyTravelFee : 0
  const search = query.trim().toLowerCase()
  const categories = matchingCategories(workers, search, travel)
  const nearbyCategories = scope === 'local'
    ? matchingCategories(getAvailableWorkers(city, area, 'nearby'), search, nearbyTravelFee)
    : []
  const selectedWorkers = workers
    .filter((worker) => worker.service === service)
    .sort((a, b) => sortBy === 'experience'
      ? b.experience - a.experience || a.fee - b.fee
      : a.fee - b.fee || b.experience - a.experience)

  function navigate(nextPage) {
    setPage(nextPage)
    window.scrollTo(0, 0)
  }

  function changeArea(nextArea) {
    setArea(nextArea)
    setScope('local')
    setQuery('')
    setService('')
  }

  return (
    <>
      <ServlyHeader page={page} onHome={() => navigate('home')}
        onAbout={() => navigate('about')} />

      <main className="wrap">
        {page === 'about' && (
          <section className="about-servly">
            <h1>About Servly</h1>
            <p className="about-intro">
              When you move into a new neighbourhood, even finding an electrician
              or someone to help with cleaning can take a dozen phone calls.
              Servly brings those local options into one place.
            </p>
            <div className="card about-card">
              <h2>Home services, close to you</h2>
              <p>Choose your locality to see available professionals. Compare their
                experience and visit fees, or explore nearby areas with the travel
                charge shown upfront.</p>
              <button className="action" onClick={() => navigate('services')}>
                Explore home services →
              </button>
            </div>
            <div className="card about-card">
              <h2>Rooms for students and families</h2>
              <p>Local room discovery is the next part of Servly. The homepage
                marks this feature as coming soon.</p>
            </div>
            <p className="demo-note">Servly is a college frontend project.
              Professional profiles and bookings use sample data.</p>
          </section>
        )}

        {page === 'home' && (
          <>
            <div className="home-intro">
              <h1>Find help close to home.</h1>
              <p>Find a local professional, compare visit fees and choose a time.</p>
            </div>
            <form id="coverage-finder" className="finder card"
              onSubmit={(event) => {
                event.preventDefault()
                setScope('local')
                setQuery('')
                navigate('services')
              }}>
              <label>Your city
                <select value={city} onChange={(event) => {
                  setCity(event.target.value)
                  changeArea('')
                }}>
                  {Object.keys(cities).sort().map((name) =>
                    <option key={name}>{name}</option>
                  )}
                </select>
              </label>
              <label>Your locality
                <select id="home-locality" required value={area}
                  onChange={(event) => changeArea(event.target.value)}>
                  <option value="">Choose your locality</option>
                  {Object.keys(cities[city]).sort().map((name) =>
                    <option key={name}>{name}</option>
                  )}
                </select>
              </label>
              <button className="action" type="submit">Show available services →</button>
            </form>
            <div className="photo-grid">
              <article className="photo-card">
                <img src="/images/home-services.jpg" alt="Two professionals cleaning a kitchen" />
                <div className="photo-copy">
                  <h2>Home Services</h2>
                  <p>Electricians, plumbers, cleaners, cooks and more.</p>
                  <button className="action" onClick={() => navigate('services')}>
                    Find help in my area <span aria-hidden="true">→</span>
                  </button>
                </div>
              </article>
              <article className="photo-card room-preview">
                <img src="/images/student-room.jpg" alt="Furnished room with a single bed and study desk" />
                <div className="photo-copy">
                  <h2>Rooms for Students &amp; Families</h2>
                  <p>Explore rooms close to college, work or family.</p>
                  <span className="badge">Coming soon</span>
                </div>
              </article>
            </div>

            <HowServlyWorks />

            <section className="home-section" id="cities">
              <h2>Explore by city</h2>
              <p className="section-desc">Choose a city to explore its demo service areas.</p>
              <div className="city-list">
                {Object.keys(cities).sort().map((name) => (
                  <button key={name} type="button" aria-pressed={city === name}
                    onClick={() => {
                      setCity(name)
                      changeArea('')
                      document.getElementById('home-locality')?.focus()
                    }}>
                    {name}
                  </button>
                ))}
              </div>
            </section>

            <section className="home-section faq-list" id="help">
              <h2>Questions before you book?</h2>
              <details><summary>Which services can I find in my area?</summary>
                <p>Select your city and locality above. The list shows categories with available sample professionals in that locality.</p>
              </details>
              <details><summary>What if a professional is available nearby?</summary>
                <p>Choose Nearby areas to see professionals from neighbouring service zones. Their visit total includes the ₹{nearbyTravelFee} travel charge.</p>
              </details>
              <details><summary>What does the visit fee cover?</summary>
                <p>The summary shows the professional’s visit fee and applicable travel charge. Labour and materials are priced separately.</p>
              </details>
              <details><summary>Can I schedule a visit for later?</summary>
                <p>Open a professional’s profile, choose Plan a visit, then Schedule a visit. Select a future date, preferred time and duration.</p>
              </details>
              <details><summary>Will a booking dispatch a professional?</summary>
                <p>This is a college prototype. Confirmation demonstrates the booking flow using sample profiles. No payment is collected.</p>
              </details>
            </section>

            <footer className="home-footer">
              <strong>Servly.</strong>
              <nav aria-label="Homepage sections">
                <a href="#coverage-finder">Find a service</a>
                <a href="#cities">Cities</a>
                <a href="#help">Help</a>
              </nav>
            </footer>
          </>
        )}

        {page === 'booking' && bookingWorker && (
          <VisitPlanner worker={bookingWorker} area={area} travel={travel}
            onBack={() => navigate('professionals')}
            onFinish={() => { setBookingWorker(null); navigate('home') }} />
        )}

        {page === 'services' && (
          <>
            <button className="back" onClick={() => navigate('home')}>← Back to home</button>
            <h1>Home services</h1>

            <div className="filters card">
              <label>City
                <select value={city} onChange={(event) => {
                  setCity(event.target.value)
                  changeArea('')
                }}>
                  {Object.keys(cities).map((name) => <option key={name}>{name}</option>)}
                </select>
              </label>

              <label>Your locality
                <select value={area} onChange={(event) => changeArea(event.target.value)}>
                  <option value="">Select your locality</option>
                  {Object.keys(cities[city]).map((name) => <option key={name}>{name}</option>)}
                </select>
              </label>

              <label>Search services
                <input type="search" placeholder="Try electrician or maid"
                  value={query} onChange={(event) => setQuery(event.target.value)} />
              </label>
            </div>

            {!area ? (
              <p className="empty">Choose your locality to see available services.</p>
            ) : (
              <>
                <div className="switch" role="group" aria-label="Service coverage">
                  <button aria-pressed={scope === 'local'} onClick={() => setScope('local')}>
                    In my area
                  </button>
                  <button aria-pressed={scope === 'nearby'} onClick={() => setScope('nearby')}>
                    Nearby areas
                  </button>
                </div>

                <p className="summary" aria-live="polite">
                  {scope === 'local'
                    ? `${area}, ${city} · No extra travel charge`
                    : `Nearby areas of ${area} · ₹${nearbyTravelFee} extra per visit`}
                </p>

                {categories.length > 0 ? (
                  <ul className="grid">
                    {categories.map(({ name, count, startingCost }) => (
                      <li key={name}>
                        <button className="category card" onClick={() => {
                          setSortBy('price')
                          setService(name)
                          navigate('professionals')
                        }}>
                          <strong>{name}</strong>
                          <span>{count} available {count === 1 ? 'professional' : 'professionals'}</span>
                          <span className="category-price">
                            <span>Visit from <b>₹{startingCost}</b></span>
                            <span aria-hidden="true">→</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="empty">
                    <p>{query.trim() ? `No matches for “${query.trim()}”` : 'No available services'} in this area.</p>
                    {nearbyCategories.length > 0 && (
                      <button className="text-button" onClick={() => setScope('nearby')}>
                        See nearby matches · ₹{nearbyTravelFee} extra per visit →
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </>
        )}

        {page === 'professionals' && (
          <>
            <button className="back" onClick={() => navigate('services')}>← All home services</button>
            <h1>{service}</h1>
            <p className="summary">
              {scope === 'local' ? `In ${area}` : `Near ${area}`}, {city} · Sample profiles for this college demo
            </p>
            <div className="results-heading">
              <strong>{selectedWorkers.length} available {selectedWorkers.length === 1 ? 'professional' : 'professionals'}</strong>
              {selectedWorkers.length > 1 && (
                <label className="sort-label">Sort by
                  <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                    <option value="price">Lowest visit cost</option>
                    <option value="experience">Most experienced</option>
                  </select>
                </label>
              )}
            </div>
            <ul className="grid">
              {selectedWorkers.map((worker) => (
                <WorkerCard key={[worker.city, worker.area, worker.service, worker.name].join("/")} worker={worker} travel={travel}
                  onSelect={(person) => {
                    setBookingWorker(person)
                    navigate('booking')
                  }} />
              ))}
            </ul>
          </>
        )}
      </main>
    </>
  )
}

export default App
