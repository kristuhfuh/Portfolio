import { createRef, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useMotionPreference as useReducedMotion } from '../lib/motion.js'
import { getPageContent, normalizeDriveUrl } from '../lib/cms.js'
import { getSelectedProjects } from '../lib/projectLibrary.js'
import { projects as staticProjects } from '../data/projects.js'
import { lemaProject } from '../data/lema.js'
import { getProjectCard } from '../data/projectCards.js'
import { Arrow } from './DesignMarks.jsx'
import ProjectLink from './ProjectLink.jsx'
import SmartImage from './SmartImage.jsx'

// The deck pins only where there is room to read a whole panel at once.
const PIN_QUERY = '(min-width: 900px) and (min-height: 760px)'
function useCanPin() {
  return useSyncExternalStore(
    listener => { const media = window.matchMedia(PIN_QUERY); media.addEventListener('change', listener); return () => media.removeEventListener('change', listener) },
    () => window.matchMedia(PIN_QUERY).matches,
    () => false,
  )
}

const FACTS = [['problem', 'The problem'], ['role', 'My part'], ['outcome', 'Where it landed']]

export function StackPanel({ project, index, total, projectCta, motionStyle, as: Tag = 'li' }) {
  const videoRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const m = motionStyle || {}
  const fallback = (project.slug === lemaProject.slug ? lemaProject : staticProjects.find(p => p.slug === project.slug))?.cover
  const cover = project.cover || fallback
  const card = getProjectCard(project)
  const href = `/work/${project.slug}`

  function play() { if (motionStyle) videoRef.current?.play().catch(() => {}) }
  function pause() { videoRef.current?.pause(); setPlaying(false) }

  return (
    <Tag className="stack-item" style={{ '--i': index, '--project-accent': project.accent || '#6535C5' }}>
      <motion.article className="stack-panel" aria-labelledby={`project-${project.slug}-title`} style={m.panel}>
        <ProjectLink to={href} className="project-link stack-cover" tabIndex={-1} aria-hidden="true" data-track={`project-${project.slug}`} onMouseEnter={play} onMouseLeave={pause}>
          <motion.div className="stack-cover-frame" style={m.frame}>
            <motion.div className="stack-cover-media" style={m.media}>
              <span className="stack-loading-title" aria-hidden="true">{project.title}</span>
              {cover
                ? <SmartImage src={cover} fallback={fallback} alt="" sizes="(min-width: 900px) 58vw, 100vw" priority={index === 0} style={{ viewTransitionName: `project-${project.slug}` }} />
                : <span className="project-placeholder">{project.title}</span>}
              {project.hoverVideo && <video ref={videoRef} src={normalizeDriveUrl(project.hoverVideo)} muted loop playsInline preload="none" onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setPlaying(false)} className={playing ? 'is-playing' : ''} />}
            </motion.div>
          </motion.div>
        </ProjectLink>

        <div className="stack-copy">
          <motion.div className="stack-head" style={m.head}>
            <p className="stack-meta">
              <span className="stack-count" aria-label={`Project ${index + 1} of ${total}`}>{String(index + 1).padStart(2, '0')}<span aria-hidden="true"> / {String(total).padStart(2, '0')}</span></span>
              {/\d/.test(project.year || "") && <span>{project.year}</span>}
              {project.status && <span className="project-status">{project.status}</span>}
            </p>
            <h3 id={`project-${project.slug}-title`}><ProjectLink to={href} className="stack-title-link">{project.title}</ProjectLink></h3>
            {project.tagline && <p className="stack-tagline">{project.tagline}</p>}
          </motion.div>

          <motion.dl className="stack-facts" style={m.facts}>
            {FACTS.filter(([key]) => card[key]).map(([key, label]) => (
              <div key={key}><dt>{label}</dt><dd>{card[key]}</dd></div>
            ))}
          </motion.dl>

          <ProjectLink to={href} className="stack-cta" aria-label={`${projectCta}: ${project.title}`}>
            <span className="project-open-default">{projectCta}</span><span className="project-open-pending" role="status">Opening project...</span><Arrow />
          </ProjectLink>
        </div>
        {m.shade && <motion.span className="stack-shade" style={{ opacity: m.shade }} aria-hidden="true" />}
      </motion.article>
    </Tag>
  )
}

// Scroll progress is read from static markers that mirror each panel's slot,
// because sticky elements report shifting positions while they are pinned.
function PinnedPanel({ markerRef, isLast, ...props }) {
  const { scrollYProgress: arrive } = useScroll({ target: markerRef, offset: ['start end', 'start start'] })
  const { scrollYProgress: leave } = useScroll({ target: markerRef, offset: ['start start', 'end start'] })
  const frame = useTransform(arrive, [0.2, 1], ['inset(15% 17% 15% 17% round 32px)', 'inset(0% 0% 0% 0% round 12px)'])
  const media = useTransform(arrive, [0.2, 1], [1.24, 1])
  const head = useTransform(arrive, [0.3, 1], [64, 0])
  const facts = useTransform(arrive, [0.45, 1], [96, 0])
  const scale = useTransform(leave, [0, 1], [1, 0.92])
  const shade = useTransform(leave, [0, 1], [0, 0.55])
  const motionStyle = {
    panel: isLast ? undefined : { scale },
    frame: { clipPath: frame },
    media: { scale: media },
    head: { y: head },
    facts: { y: facts },
    shade: isLast ? undefined : shade,
  }
  return <StackPanel {...props} motionStyle={motionStyle} />
}

export default function Work() {
  const projects = getSelectedProjects()
  const journey = false
  const firstIndex = 0
  const featured = projects.slice(firstIndex, 3)
  const supporting = projects.slice(3)
  const content = getPageContent('work')
  const reduced = useReducedMotion()
  const canPin = useCanPin()
  const animate = canPin && !reduced
  const markerRefs = useMemo(() => featured.map(() => createRef()), [featured.length])

  return (
    <section id={journey ? 'work-continued' : 'work'} className="poet-work" aria-labelledby="work-heading">
      {!journey && <div className="work-header"><div><h2 id="work-heading">{content.heading}<br /><span>{content.headingAccent}</span></h2></div><p><span style={{ whiteSpace: 'pre-line' }}>{content.description}</span><br /><span>({String(projects.length).padStart(2, '0')} {content.countLabel})</span></p></div>}
      <div className="project-stack-wrap">
        {animate && <div className="stack-markers" aria-hidden="true">{featured.map((project, index) => <span key={project.slug} ref={markerRefs[index]} style={{ '--i': index }} />)}</div>}
        <ol className={`project-stack${animate ? ' is-pinned' : ''}`} style={{ '--count': featured.length }}>
          {featured.map((project, index) => {
            const props = { project, index: index + firstIndex, total: projects.length, projectCta: content.projectCta }
            return animate
              ? <PinnedPanel key={project.slug} {...props} markerRef={markerRefs[index]} isLast={index === featured.length - 1} />
              : <StackPanel key={project.slug} {...props} />
          })}
        </ol>
      </div>
      {supporting.length > 0 && <ol className="playground-project-index" start={4}>{supporting.map((project, index) => <li key={project.slug}><ProjectLink to={`/work/${project.slug}`} data-track={`project-${project.slug}`}><span className="project-index-number">{String(index + 4).padStart(2, '0')}</span><div><h3>{project.title}</h3><p>{project.tagline}</p></div><SmartImage src={project.cover} alt="" sizes="140px" /><Arrow /></ProjectLink></li>)}</ol>}
    </section>
  )
}
