import { useState } from 'react'
import { getPageContent } from '../lib/cms.js'
import { escapeText, sanitizeRichText } from '../lib/richText.js'
import SmartImage from './SmartImage.jsx'

const rich = value => /<[a-z][\s\S]*>/i.test(value || '') ? sanitizeRichText(value) : String(value || '').split('\n\n').map(p => `<p>${escapeText(p).replace(/\n/g, '<br>')}</p>`).join('')
export default function AboutComponent() {
  const about = getPageContent('about'), extras = getPageContent('aboutExtras'), hero = getPageContent('hero'), statement = getPageContent('statement'), experience = getPageContent('experience')
  const [alternate, setAlternate] = useState(false)
  const focus = (alternate ? hero.bottomImageFocus : hero.topImageFocus) || { x: 50, y: 50 }
  return <section id="about" className="fig-about" aria-labelledby="person-heading">
    <header className="fig-about-head"><h2 id="person-heading" dangerouslySetInnerHTML={{ __html: sanitizeRichText(about.heading) }} /><p>{statement.signoff}</p></header>
    <div className="fig-about-component"><figure className="fig-about-photo"><div className="fig-about-photo-frame"><SmartImage src={alternate ? hero.bottomImage || about.photo : about.photo || hero.topImage} alt={about.photoAlt} sizes="(min-width: 900px) 38vw, 90vw" style={{ objectPosition: `${focus.x ?? 50}% ${focus.y ?? 50}%` }} /></div><button type="button" onClick={() => setAlternate(v => !v)} aria-pressed={alternate} aria-label={hero.portraitButtonLabel}>{alternate ? hero.portraitAlternate : hero.portraitDefault}<span aria-hidden="true">↻</span></button></figure>
      <div className="fig-about-bio"><div dangerouslySetInnerHTML={{ __html: rich(about.bio) }} /><p>{extras.making}</p><div className="fig-about-tools"><span>{extras.kitLabel}</span><p>{(extras.tools || []).join(' / ')}</p></div>{extras.recognition?.length > 0 && <details className="fig-track-record"><summary>{extras.recordLabel}<span aria-hidden="true">+</span></summary><ul>{extras.recognition.map((r, i) => <li key={i}>{r}</li>)}</ul></details>}</div>
    </div>
    <div id="experience" className="fig-about-experience"><header><h3>{experience.heading}</h3><p>{experience.description}</p></header><div>{(experience.jobs || []).map((job, i) => <details key={i}><summary><span className="fig-exp-index">0{i + 1}</span><span className="fig-exp-main"><strong>{job.company}</strong><small>{job.role}</small></span><span className="fig-exp-dates">{job.start} - {job.end}</span><span aria-hidden="true">+</span></summary><p>{job.description}</p></details>)}</div></div>
  </section>
}
