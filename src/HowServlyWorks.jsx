const steps = [
  {
    title: 'Choose your locality',
    description: 'Pick your city and area to see the services available near your home.',
    image: (
      <>
        <path d="M-5 70 70 32l67 31 87-37 65 21M0 118l74-37 70 27 81-37 60 15"
          fill="none" stroke="#fff" strokeWidth="13" />
        <path d="m54-10 34 61-19 37 22 55m91-150-17 56 33 48-10 46"
          fill="none" stroke="#bdd2ac" strokeWidth="6" />
        <ellipse cx="145" cy="104" rx="24" ry="5" fill="#bacba7" />
        <path d="M145 103s-30-31-30-52a30 30 0 1 1 60 0c0 21-30 52-30 52Z" fill="#47731a" />
        <circle cx="145" cy="51" r="11" fill="white" />
      </>
    ),
  },
  {
    title: 'Compare professionals',
    description: 'See each professional’s experience, locality and total visit fee before you choose.',
    image: (
      <>
        <rect x="83" y="17" width="139" height="87" rx="10" fill="#e1c3cb" transform="rotate(6 150 65)" />
        <rect x="57" y="29" width="158" height="86" rx="10" fill="white" stroke="#b8879a" strokeWidth="2" />
        <circle cx="88" cy="58" r="12" fill="#ba617f" />
        <path d="M67 89a21 21 0 0 1 42 0" fill="#ba617f" />
        <path d="M121 55h64m-64 14h46" stroke="#785767" strokeWidth="5" strokeLinecap="round" />
        <rect x="121" y="81" width="52" height="17" rx="8" fill="#e8f2d9" />
        <path d="m131 89 3 3 6-7" fill="none" stroke="#476e26" strokeWidth="2.5" />
      </>
    ),
  },
  {
    title: 'Plan your visit',
    description: 'Choose the earliest visit or pick a date, time and duration that work for you.',
    image: (
      <>
        <rect x="77" y="22" width="121" height="91" rx="10" fill="white" stroke="#a47b3e" strokeWidth="2" />
        <path d="M77 33q0-11 11-11h99q11 0 11 11v15H77Z" fill="#b67a31" />
        <path d="M100 14v18m74-18v18" stroke="#664c32" strokeWidth="6" strokeLinecap="round" />
        {[101, 126, 151].map(x => <g key={x} fill="#e3d3b8">
          <rect x={x} y="60" width="11" height="9" rx="2" />
          <rect x={x} y="79" width="11" height="9" rx="2" />
        </g>)}
        <circle cx="192" cy="94" r="21" fill="#47731a" />
        <path d="m181 94 7 7 14-16" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
]

export default function HowServlyWorks() {
  return (
    <section className="home-section" id="how-it-works" aria-labelledby="how-heading">
      <h2 id="how-heading">How Servly works</h2>
      <ol className="illustrated-steps">
        {steps.map((step, index) => (
          <li key={step.title}>
            <svg viewBox="0 0 280 136" className={`step-art art-${index + 1}`}
              aria-hidden="true" focusable="false">
              {step.image}
            </svg>
            <div className="step-copy">
              <span className="step-number" aria-hidden="true">{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
