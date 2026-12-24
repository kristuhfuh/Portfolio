import { useState } from 'react'
import { getPageContent } from '../lib/cms.js'
import ProjectLink from './ProjectLink.jsx'
import { Arrow } from './DesignMarks.jsx'

export default function ProcessHandoff({ lema }) {
  const workspace = getPageContent('workspace'), process = getPageContent('process')
  const [step, setStep] = useState(0)
  const stages = workspace.stages || [], selected = stages[Math.min(step, stages.length - 1)]
  return <section id="process" className="fig-process" aria-labelledby="making-heading">
    <header className="fig-process-head"><h2 id="making-heading">{workspace.makingHeading}</h2><p>{workspace.makingDescription}</p></header>
    {stages.length > 0 && <div className="fig-process-workbench">
      <div className="fig-stage-buttons" role="group" aria-label="Explore my design and building workflow">{stages.map((stage, i) => <button type="button" key={i} aria-pressed={i === step} onClick={() => setStep(i)}><span>0{i + 1}</span>{stage.tool}<span aria-hidden="true">↗</span></button>)}</div>
      <div className="fig-process-detail" aria-live="polite">{selected && <div key={step}><h3>{selected.title}</h3><p>{selected.description}</p><p className="fig-process-note">{selected.note}</p></div>}
        {lema && <figure className="fig-process-evidence"><img src={workspace.workflowImage} alt={workspace.workflowImageAlt} loading="lazy" /><figcaption>{workspace.workflowCaption}</figcaption></figure>}
      </div>
    </div>}
    {lema && <ProjectLink to={`/work/${lema.slug}`} className="fig-process-proof"><span>{workspace.lemaProof}</span><strong>{lema.title}<Arrow /></strong><span>{lema.status}</span></ProjectLink>}
    <div className="fig-process-notes"><h3>{process.heading}</h3><div>{(process.steps || []).map((s, i) => <details key={i} name="canvas-process"><summary><span>0{i + 1}</span>{s.title}<span aria-hidden="true">+</span></summary><p>{s.description}</p></details>)}</div></div>
  </section>
}
