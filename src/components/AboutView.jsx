/**
 * About Servly overview page describing local home services and upcoming rooms discovery.
 */
export default function AboutView({ onExploreServices }) {
  return (
    <section className="about-servly" aria-labelledby="about-heading">
      <div className="page-header">
        <h1 id="about-heading">About Servly</h1>
      </div>
      <p className="about-intro">
        Find electricians, plumbers, cleaners, cooks, and more in your locality
        with upfront visit fees.
      </p>
      <div className="about-grid">
        <article className="card about-card">
          <h2>Home services</h2>
          <p>Compare experience and upfront visit fees in your locality or nearby areas.</p>
          <button type="button" className="action" onClick={onExploreServices}>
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
  )
}
