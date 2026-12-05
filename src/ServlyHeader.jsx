import { useRef, useState } from 'react'
import {
  clearDemoUser,
  isValidEmail,
  readDemoUser,
  sanitizeText,
  writeDemoUser,
} from './utils/storage'

/**
 * Sticky application header with brand mark, active locality pill, navigation,
 * theme toggle, and accessible demo account modal.
 */
export default function ServlyHeader({
  onHome,
  onServices,
  onBookings,
  onAbout,
  onLocationClick,
  city,
  area,
  bookingCount,
  theme,
  onToggleTheme,
  page,
}) {
  const [user, setUser] = useState(readDemoUser)
  const dialog = useRef(null)

  function login(event) {
    event.preventDefault()
    const form = event.currentTarget
    const nameInput = form.elements.fullName
    const emailInput = form.elements.email
    const name = sanitizeText(nameInput.value, 60)
    const email = sanitizeText(emailInput.value, 120)

    if (!name) {
      nameInput.setCustomValidity('Enter your name.')
      nameInput.reportValidity()
      return
    }
    if (!isValidEmail(email)) {
      emailInput.setCustomValidity('Enter a valid email address.')
      emailInput.reportValidity()
      return
    }

    const nextUser = writeDemoUser({ name, email })
    if (nextUser) setUser(nextUser)
    dialog.current?.close?.()
    form.reset()
  }

  function logout() {
    clearDemoUser()
    setUser(null)
  }

  const servicesActive = page === 'services' || page === 'professionals' || page === 'booking'

  return (
    <header className="servly-header">
      <div className="wrap header-row">
        <div className="header-left">
          <button type="button" className="brand" onClick={onHome} aria-label="Servly home">
            Servly<span className="brand-dot">.</span>
          </button>

          <button
            type="button"
            className="location-pill"
            onClick={onLocationClick}
            title="Change city or locality"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span>{area ? `${area}, ${city}` : `${city} · Select area`}</span>
          </button>
        </div>

        <nav className="main-nav" aria-label="Main navigation">
          <button type="button" onClick={onHome} aria-current={page === 'home' ? 'page' : undefined}>
            Home
          </button>
          <button type="button" onClick={onServices} aria-current={servicesActive ? 'page' : undefined}>
            Services
          </button>
          <button type="button" onClick={onBookings} aria-current={page === 'bookings' ? 'page' : undefined}>
            Bookings{bookingCount > 0 && <span className="nav-count">{bookingCount}</span>}
          </button>
          <button type="button" onClick={onAbout} aria-current={page === 'about' ? 'page' : undefined}>
            About
          </button>
        </nav>

        <div className="account-area">
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            )}
          </button>

          {user ? (
            <>
              <span className="user-name" title={user.name}>
                {user.name.split(/\s+/)[0]}
              </span>
              <button type="button" className="account-button" onClick={logout}>Log out</button>
            </>
          ) : (
            <button
              type="button"
              className="account-button"
              onClick={() => dialog.current?.showModal?.()}
            >
              Log in
            </button>
          )}
        </div>
      </div>

      <dialog ref={dialog} aria-labelledby="login-heading" aria-modal="true" className="login-dialog">
        <div className="dialog-heading">
          <div>
            <span className="eyebrow">Demo account</span>
            <h2 id="login-heading">Log in to Servly</h2>
          </div>
          <button
            type="button"
            className="close-dialog"
            aria-label="Close login"
            onClick={() => dialog.current?.close?.()}
          >
            ×
          </button>
        </div>
        <p className="login-note">Use a sample name and email to preview a signed-in session.</p>
        <form className="login-form" onSubmit={login}>
          <label>Your name
            <input
              name="fullName"
              autoComplete="given-name"
              required
              maxLength={60}
              placeholder="e.g. Krishna"
              onInput={(e) => e.target.setCustomValidity('')}
            />
          </label>
          <label>Email address
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={120}
              placeholder="krishna@example.com"
              onInput={(e) => e.target.setCustomValidity('')}
            />
          </label>
          <button type="submit" className="action">Continue to demo</button>
        </form>
      </dialog>
    </header>
  )
}
