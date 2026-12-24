import CaseStudyMedia from './CaseStudyMedia.jsx'
import { safeLink } from '../lib/richText.js'
import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useMotionPreference } from '../lib/motion.js'

const plain = value => String(value || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&')
export default function CaseStudyHero({ project, readingTime }) {
  const ref = useRef(null)
  const reduced = useMotionPreference()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const clipPath = useTransform(scrollYProgress, [0, .42, 1], ['inset(10% 13% 10% 13% round 80px)', 'inset(0% 0% 0% 0% round 4px)', 'inset(0% 0% 0% 0% round 4px)'])
  const details = [['My role', project.role], ['Timeline', project.timeline], ['Client', project.client], ['Team', project.team], ['Status', project.status]].filter(([, value]) => value)
  const links = (project.links || []).filter(link => safeLink(link.url))
  return <section className="case-hero playground-case-hero" style={{ '--case-accent': project.accent || '#6535c5' }}>
    <div className="case-hero-copy"><h1 className="case-hero-heading">{plain(project.title)}</h1><div className="playground-case-intro"><p className="case-hero-tagline">{plain(project.tagline)}</p><div className="case-hero-disciplines">{(project.tags || []).slice(0, 3).map(tag => <span key={tag}>{tag}</span>)}</div></div></div>
    <dl className="case-hero-details">{details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{plain(value)}</dd></div>)}</dl>
    {links.length > 0 && <div className="case-hero-links">{links.map((link, index) => <a key={`${link.url}-${index}`} href={safeLink(link.url)} target="_blank" rel="noopener noreferrer">{plain(link.name) || 'View project'} <span aria-hidden="true">↗</span></a>)}</div>}
    <motion.div ref={ref} className="playground-case-cover" style={reduced ? undefined : { clipPath }}><CaseStudyMedia src={project.cover} title={`${plain(project.title)} - cover visual`} caption={project.coverCaption} eager transitionName={`project-${project.slug}`} /></motion.div>
  </section>
}
