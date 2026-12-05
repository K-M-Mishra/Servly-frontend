const steps = [
  {
    num: '01',
    title: 'Choose your locality',
    description: 'Pick your city and area to see available services near your home.',
  },
  {
    num: '02',
    title: 'Compare professionals',
    description: 'Check experience and upfront visit fees before you choose.',
  },
  {
    num: '03',
    title: 'Plan your visit',
    description: 'Pick the earliest slot or schedule a date and time.',
  },
]

export default function HowServlyWorks() {
  return (
    <section className="home-section process-section" id="how-it-works" aria-labelledby="how-heading">
      <div className="section-head">
        <h2 id="how-heading">How Servly works</h2>
      </div>

      <ol className="process-grid">
        {steps.map((step) => (
          <li key={step.num} className="process-card card">
            <span className="step-num" aria-hidden="true">{step.num}</span>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
