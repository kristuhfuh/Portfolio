import { useRef, useState } from 'react'
import { getPageContent, normalizeDriveUrl } from '../lib/cms.js'
import { getProjectCard } from '../data/projectCards.js'
import { useMotionPreference } from '../lib/motion.js'
import SmartImage from './SmartImage.jsx'
import ProjectLink from './ProjectLink.jsx'
import { Arrow } from './DesignMarks.jsx'

function Artboard({ project, index }) {
  const content = getPageContent('work'), workspace = getPageContent('workspace')
  const video = useRef(null), reduced = useMotionPreference(), [playing, setPlaying] = useState(false)
  const play = () => { if (!reduced) video.current?.play().catch(() => {}) }
  const stop = () => { video.current?.pause(); setPlaying(false) }
  const card = getProjectCard(project)
  return <article id={`frame-${project.slug}`} className="fig-art" style={{ '--art-accent': project.accent || 'var(--fig-purple)' }} aria-labelledby={`frame-title-${project.slug}`}>
    <div className="fig-art-tab"><span><span aria-hidden="true">⌗</span>{String(index + 1).padStart(2, '0')} / {project.title}</span><span>{project.year}</span></div>
    <ProjectLink to={`/work/${project.slug}`} className="fig-art-canvas project-link" aria-label={`View case study: ${project.title}`} data-track={`project-${project.slug}`} onMouseEnter={play} onMouseLeave={stop} onFocus={play} onBlur={stop}>
      <SmartImage src={project.cover} alt={`${project.title} design overview`} sizes="(min-width: 1600px) 1400px, 90vw" style={{ viewTransitionName: `project-${project.slug}` }} />
      {project.hoverVideo && <video ref={video} src={normalizeDriveUrl(project.hoverVideo)} muted loop playsInline preload="none" onPlaying={() => setPlaying(true)} onError={stop} className={playing ? 'is-playing' : ''} />}
      <i className="fig-art-corner tl" aria-hidden="true" /><i className="fig-art-corner tr" aria-hidden="true" /><i className="fig-art-corner bl" aria-hidden="true" /><i className="fig-art-corner br" aria-hidden="true" />
      <span className="fig-art-play">{content.projectCta}<Arrow /></span>
    </ProjectLink>
    <div className="fig-art-caption"><div><h3 id={`frame-title-${project.slug}`}><ProjectLink to={`/work/${project.slug}`}>{project.title}</ProjectLink></h3><p>{project.tagline}</p></div><dl><div><dt>My role</dt><dd>{project.role}</dd></div>{project.status && <div><dt>Status</dt><dd>{project.status}</dd></div>}</dl></div>
    {(card.problem || card.role || card.outcome) && <details className="fig-art-summary"><summary>{workspace.projectSummary}<span aria-hidden="true">+</span></summary><dl>{[['problem', 'The problem'], ['role', 'My part'], ['outcome', 'Where it landed']].filter(([key]) => card[key]).map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{card[key]}</dd></div>)}</dl></details>}
  </article>
}
export default function WorkFile({ projects, view, setView }) {
  const work = getPageContent('work'), workspace = getPageContent('workspace')
  const indexed = view === 'index' ? projects : projects.slice(3)
  return <section id="work" className="fig-work" aria-labelledby="work-heading"><header className="fig-work-head"><div><h2 id="work-heading">{workspace.workHeading}<sup>({String(projects.length).padStart(2, '0')})</sup></h2><p>{work.description}</p></div><div className="fig-work-switch" role="group" aria-label="Project presentation">{[['frames', workspace.framesLabel], ['index', workspace.indexLabel]].map(([key, label]) => <button type="button" key={key} aria-pressed={view === key} onClick={() => setView(key)}>{label}</button>)}</div></header>
    {view === 'frames' && projects.slice(0, 3).map((p, i) => <Artboard key={p.slug} project={p} index={i} />)}
    {indexed.length > 0 && <div className="fig-work-index">{indexed.map(p => <article key={p.slug} id={`frame-${p.slug}`}><ProjectLink to={`/work/${p.slug}`} data-track={`project-${p.slug}`}><span className="fig-work-index-num">{String(projects.indexOf(p) + 1).padStart(2, '0')}</span><SmartImage src={p.cover} alt="" sizes="150px" /><div><h3>{p.title}</h3><p>{p.tagline}</p><span>{p.role}</span></div><Arrow /></ProjectLink></article>)}</div>}
    {projects.length === 0 && <p>{workspace.emptyWork}</p>}
  </section>
}
