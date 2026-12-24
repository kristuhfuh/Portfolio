import { useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { getPageContent } from '../lib/cms.js'
import { useMotionPreference } from '../lib/motion.js'
import { safeLink, escapeText, sanitizeRichText } from '../lib/richText.js'
import SmartImage from './SmartImage.jsx'
import ProjectLink from './ProjectLink.jsx'
import { Arrow } from './DesignMarks.jsx'

const rich = value => /<[a-z][\s\S]*>/i.test(value || '') ? sanitizeRichText(value) : String(value || '').split('\n\n').map(p => `<p>${escapeText(p).replace(/\n/g, '<br>')}</p>`).join('')
export default function Hero({ project: firstProject, projects = [] }) {
  const hero = getPageContent('hero'), workspace = getPageContent('workspace')
  const reduced = useMotionPreference(), ref = useRef(null)
  const [selected, setSelected] = useState(0)
  const previews = projects.length ? projects.slice(0, 3) : firstProject ? [firstProject] : []
  const project = previews[Math.min(selected, previews.length - 1)]
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const typeY = useTransform(scrollYProgress, [0, 1], [0, -55])
  const previewY = useTransform(scrollYProgress, [0, 1], [0, -95])
  const previewRotate = useTransform(scrollYProgress, [0, 1], [5, 0])
  const lines = String(hero.expression || '').replace(/<[^>]*>/g, '').split('\n').filter(Boolean)
  return <section id="intro" ref={ref} className="fig-hero" aria-labelledby="intro-heading">
    <div className="fig-hero-meta"><p><strong>{hero.headline}</strong><span>{hero.roleLabel}</span></p><p><span>{hero.location}</span><span>{hero.timezoneLabel}</span></p></div>
    <div className="fig-hero-composition">
      <motion.h1 id="intro-heading" className="fig-hero-type" style={reduced ? undefined : { y: typeY }}>
        {lines.map((line, i) => <span className="fig-line" key={i}>{i === lines.length - 1 ? (() => { const words = line.split(/\s+/); const last = words.pop(); return <>{words.join(' ')}{words.length > 0 && ' '}<span className="fig-line-mark">{last}<i /><i /><i /><i /></span></> })() : line}</span>)}
      </motion.h1>
      {project && <motion.aside className="fig-hero-link" style={reduced ? undefined : { y: previewY, rotate: previewRotate }} aria-label={project.title}>
        <span className="fig-hero-link-tab">{String(selected + 1).padStart(2, '0')} / {project.title}</span>
        <AnimatePresence mode="wait" initial={false}><motion.div key={project.slug} initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? undefined : { opacity: 0, y: -8 }} transition={{ duration: .18 }}>
        <ProjectLink to={`/work/${project.slug}`} className="fig-hero-link-card" aria-label={`Open case study: ${project.title}`} data-track={`hero-link-${project.slug}`}>
          <SmartImage src={project.cover} alt={`${project.title} design preview`} priority sizes="(min-width: 900px) 30vw, 85vw" />
          <span className="fig-hero-link-cta"><span>{getPageContent('work').projectCta}</span><Arrow /></span>
        </ProjectLink>
        </motion.div></AnimatePresence>
        <div className="fig-preview-controls"><p className="fig-hero-annotation">{workspace.previewNote}</p>{previews.length > 1 && <div role="group" aria-label="Choose a project preview">{previews.map((p, i) => <button type="button" key={p.slug} aria-label={`Preview ${p.title}`} aria-pressed={selected === i} onClick={() => setSelected(i)}>{String(i + 1).padStart(2, '0')}</button>)}</div>}</div>
      </motion.aside>}
    </div>
    <div className="fig-hero-bottom"><div className="fig-hero-description"><div dangerouslySetInnerHTML={{ __html: rich(hero.subtitle) }} /><p>{hero.focus}</p></div><div className="fig-hero-actions"><a href="#work" className="fig-btn fig-btn-primary">{hero.workCta}<Arrow /></a>{safeLink(hero.cvUrl) && <a href={safeLink(hero.cvUrl)} className="fig-btn fig-btn-secondary" target="_blank" rel="noopener noreferrer">{hero.cvLabel}<Arrow /></a>}</div></div>
    <div className="fig-hero-footer"><a href="#work">{hero.scrollLabel}<span aria-hidden="true">↓</span></a><p>{hero.openTo}</p></div>
  </section>
}
