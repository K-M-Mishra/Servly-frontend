import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import ServlyHeader from './ServlyHeader'
import HowServlyWorks from './HowServlyWorks'
import ServiceIcon from './ServiceIcon'
import ErrorBoundary from './components/ErrorBoundary'
import ServicesView from './components/ServicesView'
import ProfessionalsView from './components/ProfessionalsView'
import BookingsView from './components/BookingsView'
import AboutView from './components/AboutView'
import { cities, getAvailableWorkers, nearbyTravelFee } from './localities'
import {
  CATALOGUE_PREVIEW,
  CITY_NAMES,
  getAreaNames,
  getSortedProfessionals,
  matchingCategories,
} from './utils/catalog'
import { readBookings, readTheme, writeBookings, writeTheme } from './utils/storage'
import './App.css'

const VisitPlanner = lazy(() => import('./VisitPlanner'))

/**
 * Root Servly application orchestrating navigation, locality filtering,
 * theme persistence, and demo visit scheduling.
 */
function App() {
  const [theme, setTheme] = useState(readTheme)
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
  const mainRef = useRef(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    writeTheme(theme)
  }, [theme])

  useEffect(() => {
    writeBookings(bookings)
  }, [bookings])

  const areaNames = useMemo(() => getAreaNames(city), [city])
  const travel = scope === 'nearby' ? nearbyTravelFee : 0

  const workers = useMemo(
    () => (area ? getAvailableWorkers(city, area, scope) : []),
    [city, area, scope]
  )

  const categories = useMemo(
    () => (area ? matchingCategories(workers, query, travel) : []),
    [area, workers, query, travel]
  )

  const nearbyCategories = useMemo(() => {
    if (!area || scope !== 'local') return []
    const nearbyWorkers = getAvailableWorkers(city, area, 'nearby')
    return matchingCategories(nearbyWorkers, query, nearbyTravelFee)
  }, [area, scope, city, query])

  const selectedWorkers = useMemo(
    () => getSortedProfessionals(workers, service, sortBy),
    [workers, service, sortBy]
  )

  const navigate = useCallback((nextPage) => {
    setPage(nextPage)
    window.scrollTo?.(0, 0)
    queueMicrotask(() => {
      mainRef.current?.focus({ preventScroll: true })
    })
  }, [])

  const changeArea = useCallback((nextArea) => {
    setArea(nextArea)
    setScope('local')
    setQuery('')
    setService('')
  }, [])

  const changeCity = useCallback((nextCity) => {
    setCity(nextCity)
    changeArea('')
  }, [changeArea])

  const openTradeFromHome = useCallback((tradeName) => {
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
  }, [area, city, navigate])

  const addBooking = useCallback((newBooking) => {
    setBookings((prev) => [newBooking, ...prev])
  }, [])

  const removeBooking = useCallback((id) => {
    setBookings((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const handleSelectWorker = useCallback((person) => {
    setBookingWorker(person)
    navigate('booking')
  }, [navigate])

  const handleSelectCategory = useCallback((name) => {
    setSortBy('price')
    setService(name)
    navigate('professionals')
  }, [navigate])

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>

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

      <main id="main-content" ref={mainRef} tabIndex={-1} className="wrap">
        <ErrorBoundary>
          {page === 'about' && (
            <AboutView onExploreServices={() => navigate('services')} />
          )}

          {page === 'bookings' && (
            <BookingsView
              bookings={bookings}
              onBack={() => navigate('home')}
              onBrowseServices={() => navigate('services')}
              onCancel={removeBooking}
            />
          )}

          {page === 'home' && (
            <>
              <section className="hero-stage" aria-labelledby="hero-heading">
                <div className="hero-copy">
                  <h1 id="hero-heading">Home services at your doorstep.</h1>

                  <form
                    id="coverage-finder"
                    className="finder card"
                    onSubmit={(event) => {
                      event.preventDefault()
                      setScope('local')
                      navigate('services')
                    }}
                  >
                    <label>City
                      <select value={city} onChange={(event) => changeCity(event.target.value)}>
                        {CITY_NAMES.map((name) => <option key={name}>{name}</option>)}
                      </select>
                    </label>
                    <label>Locality
                      <select
                        id="home-locality"
                        required
                        value={area}
                        onChange={(event) => changeArea(event.target.value)}
                      >
                        <option value="">Choose locality</option>
                        {areaNames.map((name) => <option key={name}>{name}</option>)}
                      </select>
                    </label>
                    <label>Service (optional)
                      <input
                        type="search"
                        placeholder="Electrician, AC..."
                        maxLength={60}
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                      />
                    </label>
                    <button className="action" type="submit">
                      Explore <span aria-hidden="true">→</span>
                    </button>
                  </form>
                </div>

                <figure className="hero-frame card">
                  <img
                    src={`${import.meta.env.BASE_URL}images/home-services.jpg`}
                    alt="Two professionals cleaning a sunlit kitchen"
                    decoding="async"
                  />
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
                  {CATALOGUE_PREVIEW.map(({ name, startingCost }) => (
                    <li key={name}>
                      <button
                        type="button"
                        className="showcase-tile card"
                        onClick={() => openTradeFromHome(name)}
                      >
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
                <img
                  src={`${import.meta.env.BASE_URL}images/student-room.jpg`}
                  alt="Furnished room with single bed and study desk"
                  loading="lazy"
                  decoding="async"
                />
                <div className="rooms-copy">
                  <span className="badge">Coming soon</span>
                  <h2 id="rooms-heading">Rooms for students &amp; families</h2>
                  <p>Rooms close to college, work, or family.</p>
                  <button
                    type="button"
                    className="secondary-btn"
                    aria-pressed={roomsNotified}
                    onClick={() => setRoomsNotified((prev) => !prev)}
                  >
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
                  {CITY_NAMES.map((name) => {
                    const count = Object.keys(cities[name]).length
                    return (
                      <button
                        key={name}
                        type="button"
                        aria-pressed={city === name}
                        className="city-entry"
                        onClick={() => {
                          changeCity(name)
                          document.getElementById('home-locality')?.focus()
                        }}
                      >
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
            <Suspense fallback={<p className="summary">Loading visit planner…</p>}>
              <VisitPlanner
                worker={bookingWorker}
                area={area}
                travel={travel}
                onBack={() => navigate('professionals')}
                onConfirmed={addBooking}
                onViewBookings={() => { setBookingWorker(null); navigate('bookings') }}
                onFinish={() => { setBookingWorker(null); navigate('home') }}
              />
            </Suspense>
          )}

          {page === 'services' && (
            <ServicesView
              city={city}
              cityNames={CITY_NAMES}
              area={area}
              areaNames={areaNames}
              query={query}
              scope={scope}
              nearbyTravelFee={nearbyTravelFee}
              categories={categories}
              nearbyCategories={nearbyCategories}
              onBack={() => navigate('home')}
              onChangeCity={changeCity}
              onChangeArea={changeArea}
              onChangeQuery={setQuery}
              onChangeScope={setScope}
              onSelectCategory={handleSelectCategory}
            />
          )}

          {page === 'professionals' && (
            <ProfessionalsView
              service={service}
              scope={scope}
              area={area}
              city={city}
              travel={travel}
              workers={selectedWorkers}
              sortBy={sortBy}
              onChangeSort={setSortBy}
              onBack={() => navigate('services')}
              onSelectWorker={handleSelectWorker}
            />
          )}
        </ErrorBoundary>
      </main>
    </>
  )
}

export default App
