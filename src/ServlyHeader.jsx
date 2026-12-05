import { useRef, useState } from 'react'

const sessionKey = 'servly-demo-user'

function readUser() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(sessionKey))
    return typeof saved?.name === 'string' && saved.name.trim() ? saved : null
  } catch {
    return null
  }
}

export default function ServlyHeader({ onHome, onAbout, page }) {
  const [user, setUser] = useState(readUser)
  const dialog = useRef(null)

  function login(event) {
    event.preventDefault()
    const form = event.currentTarget
    const name = form.elements.fullName.value.trim()
    const email = form.elements.email.value.trim()
    if (!name) {
      form.elements.fullName.setCustomValidity('Enter your name.')
      form.elements.fullName.reportValidity()
      return
    }
    const nextUser = { name, email }
    try { sessionStorage.setItem(sessionKey, JSON.stringify(nextUser)) } catch {}
    setUser(nextUser)
    dialog.current.close()
    form.reset()
  }

  function logout() {
    try { sessionStorage.removeItem(sessionKey) } catch {}
    setUser(null)
  }

  return (
    <header className="servly-header">
      <div className="wrap header-row">
        <button className="brand" onClick={onHome} aria-label="Servly home">
          Servly<span>.</span>
        </button>

        <nav className="main-nav" aria-label="Main navigation">
          <button onClick={onHome} aria-current={page === 'home' ? 'page' : undefined}>
            Home
          </button>
          <button onClick={onAbout} aria-current={page === 'about' ? 'page' : undefined}>
            About Us
          </button>
        </nav>

        <div className="account-area">
          {user ? (
            <>
              <span className="user-name" title={user.name}>
                Hi, {user.name.split(/\s+/)[0]}
              </span>
              <button className="account-button" onClick={logout}>Log out</button>
            </>
          ) : (
            <button className="account-button" onClick={() => dialog.current.showModal()}>
              Log in
            </button>
          )}
        </div>
      </div>

      <dialog ref={dialog} aria-labelledby="login-heading" className="login-dialog">
        <div className="dialog-heading">
          <h2 id="login-heading">Log in to Servly</h2>
          <button type="button" className="close-dialog"
            aria-label="Close login" onClick={() => dialog.current.close()}>×</button>
        </div>
        <p className="login-note">College demo · Use a sample name and email.</p>
        <form className="login-form" onSubmit={login}>
          <label>Your name
            <input name="fullName" autoComplete="given-name" required maxLength={60}
              placeholder="e.g. Krishna" onInput={(e) => e.target.setCustomValidity('')} />
          </label>
          <label>Email address
            <input name="email" type="email" autoComplete="email" required
              placeholder="krishna@example.com" />
          </label>
          <button type="submit" className="action">Log in to demo</button>
        </form>
      </dialog>
    </header>
  )
}
