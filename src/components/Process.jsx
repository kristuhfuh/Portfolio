import { getPageContent } from '../lib/cms.js'

export default function Process() {
  const content = getPageContent('process')
  return <section className="poet-process playground-process" aria-labelledby="process-heading">
    <div className="playground-process-heading"><h2 id="process-heading">{content.heading}</h2><span aria-hidden="true">↘</span></div>
    <div className="playground-process-list">{(content.steps || []).map((step, index) => <details name="design-process" key={`${step.title}-${index}`} open={index === 0}>
      <summary><span>{String(index + 1).padStart(2, '0')}</span><h3>{step.title}</h3><span className="process-open" aria-hidden="true">+</span></summary>
      <div className="playground-process-answer"><p>{step.description}</p></div>
    </details>)}</div>
  </section>
}
