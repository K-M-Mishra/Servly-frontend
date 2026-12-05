const THEME_KEY = 'servly-theme'
const USER_KEY = 'servly-demo-user'
const BOOKINGS_KEY = 'servly-demo-bookings'
const MAX_BOOKINGS = 25

/**
 * Normalizes and bounds plain user-entered text.
 * @param {unknown} value
 * @param {number} maxLength
 * @returns {string}
 */
export function sanitizeText(value, maxLength = 100) {
  if (typeof value !== 'string') return ''
  let clean = ''
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i)
    if (code >= 32 && code !== 127) {
      clean += value[i]
    }
  }
  return clean.trim().slice(0, maxLength)
}

/**
 * Validates an email address format for the demo login form.
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  const clean = sanitizeText(email, 120)
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)
}

/**
 * Reads persisted theme preference, defaulting safely to 'dark'.
 * @returns {'dark' | 'light'}
 */
export function readTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    return saved === 'light' || saved === 'dark' ? saved : 'dark'
  } catch {
    return 'dark'
  }
}

/**
 * Persists the active theme preference.
 * @param {'dark' | 'light'} theme
 */
export function writeTheme(theme) {
  if (theme !== 'dark' && theme !== 'light') return
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Ignore storage quota or restricted context errors
  }
}

/**
 * Validates and reads the demo user session from sessionStorage.
 * @returns {{ name: string, email: string } | null}
 */
export function readDemoUser() {
  try {
    const raw = sessionStorage.getItem(USER_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null

    const name = sanitizeText(parsed.name, 60)
    const email = sanitizeText(parsed.email, 120)
    if (!name || (email && !isValidEmail(email))) return null

    return { name, email }
  } catch {
    return null
  }
}

/**
 * Saves a sanitized demo user profile to sessionStorage.
 * @param {{ name: string, email: string }} user
 */
export function writeDemoUser(user) {
  const name = sanitizeText(user?.name, 60)
  const email = sanitizeText(user?.email, 120)
  if (!name) return null
  const clean = { name, email }
  try {
    sessionStorage.setItem(USER_KEY, JSON.stringify(clean))
  } catch {
    // Ignore storage errors
  }
  return clean
}

/**
 * Clears the stored demo user session.
 */
export function clearDemoUser() {
  try {
    sessionStorage.removeItem(USER_KEY)
  } catch {
    // Ignore storage errors
  }
}

/**
 * Validates a booking record structure before accepting or rendering it.
 * @param {unknown} item
 * @returns {boolean}
 */
export function isValidBooking(item) {
  if (!item || typeof item !== 'object') return false
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.workerName === 'string' &&
    item.workerName.trim().length > 0 &&
    typeof item.service === 'string' &&
    item.service.trim().length > 0 &&
    typeof item.city === 'string' &&
    typeof item.area === 'string' &&
    typeof item.when === 'string' &&
    Number.isFinite(Number(item.total)) &&
    Number(item.total) >= 0
  )
}

/**
 * Reads and validates persisted demo bookings from sessionStorage.
 * @returns {Array<object>}
 */
export function readBookings() {
  try {
    const raw = sessionStorage.getItem(BOOKINGS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isValidBooking).slice(0, MAX_BOOKINGS)
  } catch {
    return []
  }
}

/**
 * Persists validated demo bookings to sessionStorage.
 * @param {Array<object>} bookings
 */
export function writeBookings(bookings) {
  if (!Array.isArray(bookings)) return
  const safe = bookings.filter(isValidBooking).slice(0, MAX_BOOKINGS)
  try {
    sessionStorage.setItem(BOOKINGS_KEY, JSON.stringify(safe))
  } catch {
    // Ignore storage errors
  }
}
