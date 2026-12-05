import { useEffect, useState } from 'react'
import ServlyHeader from './ServlyHeader'
import HowServlyWorks from './HowServlyWorks'
import VisitPlanner from './VisitPlanner'
import ServiceIcon from './ServiceIcon'
import { services } from './services'
import { cities, getAvailableWorkers, nearbyTravelFee } from './localities'
import './App.css'

const themeKey = 'servly-theme'
const bookingsKey = 'servly-demo-bookings'

function readInitialTheme() {
  try {
    const saved = localStorage.getItem(themeKey)
    return saved === 'light' || saved === 'dark' ? saved : 'dark'
  } catch {
    return 'dark'
  }
}

function readBookings() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(bookingsKey))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function initials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function WorkerCard({ worker, travel, onSelect }) {
  return (
    <li className="worker card">
      <div className="worker-top">
        <div className="worker-identity">
          <span className="worker-avatar" aria-hidden="true">{initials(worker.name)}</span>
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
      <button className="action worker-action" onClick={() => onSelect(worker)}>
        Book visit <span aria-hidden="true">→</span>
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

const cataloguePreview = services.map(({ name, professionals }) => ({
  name,
  startingCost: Math.min(...professionals.map((person) => person.fee)),
}))

function App() {
  const [theme, setTheme] = useState(readInitialTheme)
  const [bookings, setBookings] = useState(readBookings)
  const [roomsNotified, setRoomsNotified] = useState(false)
  const [bookingWorker, setBookingWorker] = useState(null)
  const [page, setPage] = useState('home')
  const [city, setCity] = useState('Lucknow')
  const [area, setArea] = useState('')
  const [scope, setScope] = useState('local')
  const [query, setQuery] = useState('')
  const [service, setService] = useState('')
  const [sortBy, setSortBy] = useState('price')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem(themeKey, theme) } catch {}
  }, [theme])

  useEffect(() => {
    try { sessionStorage.setItem(bookingsKey, JSON.stringify(bookings)) } catch {}
  }, [bookings])

  const cityNames = Object.keys(cities).sort()
  const areaNames = Object.keys(cities[city]).sort()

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

  function openTradeFromHome(tradeName) {
    if (area) {
      const localMatches = getAvailableWorkers(city, area, 'local')
        .filter((worker) => worker.service === tradeName)
      if (localMatches.length > 0) {
        setScope('local')
        setService(tradeName)
        setSortBy('price')
        navigate('professionals')
        return
      }
      const nearbyMatches = getAvailableWorkers(city, area, 'nearby')
        .filter((worker) => worker.service === tradeName)
      if (nearbyMatches.length > 0) {
        setScope('nearby')
        setService(tradeName)
        setSortBy('price')
        navigate('professionals')
        return
      }
    }
    setQuery(tradeName)
    setService('')
    navigate('services')
  }

  function addBooking(newBooking) {
    setBookings((prev) => [newBooking, ...prev])
  }

  function removeBooking(id) {
    setBookings((prev) => prev.filter((item) => item.id !== id))
  }

  return (
    <>
      <ServlyHeader
        page={page}
        city={city}
        area={area}
        bookingCount={bookings.length}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onHome={() => navigate('home')}
        onServices={() => navigate('services')}
        onBookings={() => navigate('bookings')}
        onAbout={() => navigate('about')}
        onLocationClick={() => {
          if (page === 'home') {
            document.getElementById('coverage-finder')?.scrollIntoView({ behavior: 'smooth' })
            document.getElementById('home-locality')?.focus()
          } else {
            navigate('services')
          }
        }}
      />

      <main className="wrap">
        {page === 'about' && (
          <section className="about-servly">
            <div className="page-header">
              <h1>About Servly</h1>
            </div>
            <p className="about-intro">
              Find electricians, plumbers, cleaners, cooks, and more in your locality
              with upfront visit fees.
            </p>
            <div className="about-grid">
              <article className="card about-card">
                <h2>Home services</h2>
                <p>Compare experience and upfront visit fees in your locality or nearby areas.</p>
                <button className="action" onClick={() => navigate('services')}>
                  Explore services <span aria-hidden="true">→</span>
                </button>
              </article>
              <article className="card about-card about-upcoming">
                <h2>Rooms for students &amp; families</h2>
                <p>Local room discovery near colleges and workplaces.</p>
                <span className="badge">Coming soon</span>
              </article>
            </div>
            <p className="demo-note">College prototype using sample profiles and bookings.</p>
          </section>
        )}

        {page === 'bookings' && (
          <section className="bookings-page">
            <button className="back" onClick={() => navigate('home')}>← Back to home</button>
            <div className="page-header">
              <h1>My bookings</h1>
            </div>

            {bookings.length === 0 ? (
              <div className="empty">
                <p>No visits scheduled yet.</p>
                <button className="action empty-cta" onClick={() => navigate('services')}>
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
                      <button type="button" className="cancel-btn" onClick={() => removeBooking(item.id)}>
                        Cancel
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {page === 'home' && (
          <>
            <section className="hero-stage">
              <div className="hero-copy">
                <h1>Home services at your doorstep.</h1>

                <form id="coverage-finder" className="finder card"
                  onSubmit={(event) => {
                    event.preventDefault()
                    setScope('local')
                    navigate('services')
                  }}>
                  <label>City
                    <select value={city} onChange={(event) => {
                      setCity(event.target.value)
                      changeArea('')
                    }}>
                      {cityNames.map((name) =>
                        <option key={name}>{name}</option>
                      )}
                    </select>
                  </label>
                  <label>Locality
                    <select id="home-locality" required value={area}
                      onChange={(event) => changeArea(event.target.value)}>
                      <option value="">Choose locality</option>
                      {areaNames.map((name) =>
                        <option key={name}>{name}</option>
                      )}
                    </select>
                  </label>
                  <label>Service (optional)
                    <input type="search" placeholder="Electrician, AC..."
                      value={query} onChange={(event) => setQuery(event.target.value)} />
                  </label>
                  <button className="action" type="submit">
                    Explore <span aria-hidden="true">→</span>
                  </button>
                </form>
              </div>

              <figure className="hero-frame card">
                <img src={`${import.meta.env.BASE_URL}images/home-services.jpg`} alt="Two professionals cleaning a sunlit kitchen" />
                <figcaption className="hero-caption">
                  <span className="caption-title">Upfront visit pricing</span>
                  <span className="live-indicator">Active in {city}</span>
                </figcaption>
              </figure>
            </section>

            <section className="home-section" aria-labelledby="catalog-heading">
              <div className="section-head">
                <h2 id="catalog-heading">What are you looking for?</h2>
                <button type="button" className="text-button" onClick={() => navigate('services')}>
                  View all →
                </button>
              </div>

              <ul className="service-showcase">
                {cataloguePreview.map(({ name, startingCost }) => (
                  <li key={name}>
                    <button type="button" className="showcase-tile card"
                      onClick={() => openTradeFromHome(name)}>
                      <span className="tile-icon">
                        <ServiceIcon name={name} size={20} />
                      </span>
                      <span className="tile-body">
                        <strong>{name}</strong>
                        <span className="tile-price">From <b>₹{startingCost}</b></span>
                      </span>
                      <span className="tile-arrow" aria-hidden="true">→</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rooms-banner card" aria-labelledby="rooms-heading">
              <img src={`${import.meta.env.BASE_URL}images/student-room.jpg`} alt="Furnished room with single bed and study desk" />
              <div className="rooms-copy">
                <span className="badge">Coming soon</span>
                <h2 id="rooms-heading">Rooms for students &amp; families</h2>
                <p>Rooms close to college, work, or family.</p>
                <button type="button" className="secondary-btn"
                  aria-pressed={roomsNotified}
                  onClick={() => setRoomsNotified((prev) => !prev)}>
                  {roomsNotified ? 'Added to waitlist ✓' : 'Notify me'}
                </button>
              </div>
            </section>

            <HowServlyWorks />

            <section className="home-section" id="cities" aria-labelledby="cities-heading">
              <div className="section-head">
                <h2 id="cities-heading">Explore by city</h2>
              </div>

              <div className="city-directory" role="group" aria-label="Cities">
                {cityNames.map((name) => {
                  const count = Object.keys(cities[name]).length
                  return (
                    <button key={name} type="button" aria-pressed={city === name}
                      className="city-entry"
                      onClick={() => {
                        setCity(name)
                        changeArea('')
                        document.getElementById('home-locality')?.focus()
                      }}>
                      <span className="city-name">{name}</span>
                      <span className="city-count">{count} {count === 1 ? 'area' : 'areas'}</span>
                    </button>
                  )
                })}
              </div>
            </section>

            <section className="home-section faq-split" id="help" aria-labelledby="faq-heading">
              <div className="faq-intro">
                <h2 id="faq-heading">Questions before you book?</h2>
              </div>

              <div className="faq-list">
                <details><summary>Which services can I find in my area?</summary>
                  <p>Select your city and locality above to see available professionals in your area.</p>
                </details>
                <details><summary>What if a professional is available nearby?</summary>
                  <p>Choose Nearby areas to include neighbouring zones with a ₹{nearbyTravelFee} travel fee.</p>
                </details>
                <details><summary>What does the visit fee cover?</summary>
                  <p>It covers the visit and travel charge shown. Labour and materials are priced separately.</p>
                </details>
                <details><summary>Can I schedule a visit for later?</summary>
                  <p>Open any professional, click Book visit, then pick a date, time, and duration.</p>
                </details>
                <details><summary>Will a booking dispatch a professional?</summary>
                  <p>This is a demo prototype using sample profiles. No payment is collected.</p>
                </details>
              </div>
            </section>

            <footer className="home-footer">
              <div className="footer-brand">
                <strong>Servly<span className="brand-dot">.</span></strong>
              </div>
              <nav aria-label="Homepage sections">
                <a href="#coverage-finder">Find a service</a>
                <a href="#how-it-works">How it works</a>
                <a href="#cities">Cities</a>
                <a href="#help">Help</a>
              </nav>
            </footer>
          </>
        )}

        {page === 'booking' && bookingWorker && (
          <VisitPlanner worker={bookingWorker} area={area} travel={travel}
            onBack={() => navigate('professionals')}
            onConfirmed={addBooking}
            onViewBookings={() => { setBookingWorker(null); navigate('bookings') }}
            onFinish={() => { setBookingWorker(null); navigate('home') }} />
        )}

        {page === 'services' && (
          <section className="services-page">
            <button className="back" onClick={() => navigate('home')}>← Back to home</button>
            <div className="page-header">
              <h1>Home services</h1>
            </div>

            <div className="filters card">
              <label>City
                <select value={city} onChange={(event) => {
                  setCity(event.target.value)
                  changeArea('')
                }}>
                  {cityNames.map((name) => <option key={name}>{name}</option>)}
                </select>
              </label>

              <label>Locality
                <select value={area} onChange={(event) => changeArea(event.target.value)}>
                  <option value="">Select locality</option>
                  {areaNames.map((name) => <option key={name}>{name}</option>)}
                </select>
              </label>

              <label>Search
                <input type="search" placeholder="Electrician or maid"
                  value={query} onChange={(event) => setQuery(event.target.value)} />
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
                    <button aria-pressed={scope === 'local'} onClick={() => setScope('local')}>
                      In my area
                    </button>
                    <button aria-pressed={scope === 'nearby'} onClick={() => setScope('nearby')}>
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
                        <button className="category card" onClick={() => {
                          setSortBy('price')
                          setService(name)
                          navigate('professionals')
                        }}>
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
                      <button className="text-button" onClick={() => setScope('nearby')}>
                        See nearby matches (+₹{nearbyTravelFee}) →
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {page === 'professionals' && (
          <section className="professionals-page">
            <button className="back" onClick={() => navigate('services')}>← All services</button>
            <div className="page-header">
              <div className="pro-title-row">
                <span className="tile-icon tile-icon-lg">
                  <ServiceIcon name={service} size={22} />
                </span>
                <h1>{service}</h1>
              </div>
              <p className="summary">
                {scope === 'local' ? `${area}, ${city}` : `Near ${area}, ${city}`}
              </p>
            </div>
            <div className="results-heading">
              <strong>{selectedWorkers.length} {selectedWorkers.length === 1 ? 'professional' : 'professionals'}</strong>
              {selectedWorkers.length > 1 && (
                <label className="sort-label">Sort by
                  <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                    <option value="price">Lowest visit cost</option>
                    <option value="experience">Most experienced</option>
                  </select>
                </label>
              )}
            </div>
            <ul className="grid worker-grid">
              {selectedWorkers.map((worker) => (
                <WorkerCard key={[worker.city, worker.area, worker.service, worker.name].join('/')} worker={worker} travel={travel}
                  onSelect={(person) => {
                    setBookingWorker(person)
                    navigate('booking')
                  }} />
              ))}
            </ul>
          </section>
        )}
      </main>
    </>
  )
}

export default App
