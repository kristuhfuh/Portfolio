import { caseStudyEvidence } from '../data/caseStudyEvidence.js'

// Sits under the decisions table, collapsed: the evidence behind a choice is
// one click away without repeating the argument as its own section.
export default function CaseStudyEvidence({ slug }) {
  const items = caseStudyEvidence[slug]
  if (!items?.length) return null
  return (
    <details className="case-evidence-details">
      <summary>
        <span>How the evidence supports {items.length === 1 ? 'one of these choices' : `${items.length} of these choices`}</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 9l6 6 6-6" /></svg>
      </summary>
      <div className="case-evidence-list">
        {items.map(item => (
          <section className="case-evidence-item" key={item.title} aria-label={item.title}>
            <h3>{item.title}</h3>
            <dl className="case-evidence-steps">
              <div><dt>Evidence available</dt><dd>{item.evidence}</dd></div>
              <div><dt>The design decision</dt><dd>{item.decision}</dd></div>
              <div><dt>Validation and limits</dt><dd>{item.validation}</dd></div>
            </dl>
          </section>
        ))}
      </div>
    </details>
  )
}
