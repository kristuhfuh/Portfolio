import { useId, useState } from 'react'
import '../styles/lema-comparison.css'

const stories = {
  actions: {
    label: 'Find a row action', comparisonLabel: 'Row actions',
    problem: 'Four coloured actions competed with the employee record. On narrower tables, actions could be clipped.',
    decision: 'I gave every row one consistent action location. Available actions still follow the record’s state and access rules.',
    tradeoff: 'The main scan is calmer, but each action takes an extra step to reveal. Testing needs to check discoverability, especially for frequent users.',
  },
  blockers: {
    label: 'Resolve publishing blockers', comparisonLabel: 'Appraisal publishing blockers',
    problem: 'The publishing screen repeated a row for each employee and problem. In the documented 145-person cycle, that produced 290 blocker rows.',
    decision: 'I grouped blockers by issue type, keeping affected people and a route to Appraisal progress together.',
    tradeoff: 'Grouping reduces repetition. The next test is whether HR can identify an issue, find the affected people, and fix it without losing context.',
  },
}

function ActionRows({ after }) {
  return <div className="lema-demo-table">
    <div className="lema-demo-table-head"><span>Employee</span><span>Actions</span></div>
    {[0, 1, 2].map(index => <div className="lema-demo-row" key={index}><span className="lema-demo-person"><span aria-hidden="true" /><span>Employee record {index + 1}</span></span>
      {after ? <details className="lema-demo-menu"><summary aria-label={`Show actions for illustrative employee ${index + 1}`}>⋯</summary><ul><li>Roles</li><li>Permissions</li><li>View</li><li>Edit</li></ul></details>
        : <span className="lema-demo-actions"><span>Roles</span><span>Permissions</span><span>View</span><span>Edit</span></span>}
    </div>)}
  </div>
}

function Blockers({ after }) {
  return after ? <div className="lema-demo-groups">{[1, 2].map(index => <div className="lema-demo-group" key={index}><span aria-hidden="true">!</span><div><strong>Issue type {String(index).padStart(2, '0')}</strong><p>Affected employees in one group</p><span>Appraisal progress →</span></div></div>)}</div>
    : <div className="lema-demo-blockers"><div className="lema-demo-table-head"><span>Employee</span><span>Blocker</span></div>{Array.from({ length: 8 }, (_, index) => <div key={index}><span>Employee {String(Math.floor(index / 2) + 1).padStart(2, '0')}</span><span>Issue type {index % 2 + 1}</span></div>)}<p>… 290 employee / problem pairs</p></div>
}

export default function LemaWorkflowComparison({ items = [] }) {
  const [selected, setSelected] = useState('actions')
  const panelId = useId()
  const available = Object.entries(stories).filter(([, story]) => items.some(item => item.label === story.comparisonLabel))
  if (!available.length) return null
  const key = available.some(([key]) => key === selected) ? selected : available[0][0]
  const story = stories[key]
  const comparison = items.find(item => item.label === story.comparisonLabel)
  const Demo = key === 'actions' ? ActionRows : Blockers

  return <section id="lema-changes" className="lema-workflow-comparison" aria-labelledby="lema-changes-heading">
    <div className="lema-comparison-intro"><h2 id="lema-changes-heading">Less hunting.<br /><em>A clearer next step.</em></h2><p>Two moments where I changed how the work happens. Explore the structure before and after the redesign.</p></div>
    <div className="lema-comparison-controls" role="group" aria-label="Choose a workflow comparison">{available.map(([storyKey, story]) => <button type="button" key={storyKey} aria-pressed={storyKey === key} aria-controls={panelId} onClick={() => setSelected(storyKey)}>{story.label}<span aria-hidden="true">↗</span></button>)}</div>
    <div id={panelId} className="lema-comparison-stage">
      <p className="lema-comparison-problem" role="status">{story.problem}</p>
      <div className="lema-comparison-pair"><figure className="lema-comparison-before"><figcaption><span>Before</span><strong>{comparison.before}</strong></figcaption><Demo after={false} /></figure><figure className="lema-comparison-after"><figcaption><span>Redesign</span><strong>{comparison.after}</strong></figcaption><Demo after /></figure></div>
      <p className="lema-comparison-source">Structure illustrations based on the implementation report. Employee records and issue labels are illustrative, rather than product screenshots. {comparison.note}</p>
      <dl className="lema-comparison-reason"><div><dt>My decision</dt><dd>{story.decision}</dd></div><div><dt>The trade-off to test</dt><dd>{story.tradeoff}</dd></div></dl>
    </div>
    <p className="lema-comparison-status">Built with AI after my redesign. In development and testing. These comparisons describe the interface; task times and production outcomes are still to be measured.</p>
  </section>
}
