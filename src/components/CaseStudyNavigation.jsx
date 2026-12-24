import { useEffect, useRef, useState } from 'react'
import { useMotionPreference } from '../lib/motion.js'

// The active section is the last one whose top has passed a reading line a
// third of the way down the viewport, so the highlight follows real scrolling.
export default function CaseStudyNavigation({ sections, slug }) {
  const [active, setActive] = useState(sections[0]?.id)
  const ref = useRef(null)
  const reduced = useMotionPreference()
  const ids = sections.map(section => section.id).join(',')
  useEffect(() => {
    const list = ids.split(',')
    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight * 0.33
      let current = list[0]
      for (const id of list) {
        const node = document.getElementById(id)
        if (node && node.getBoundingClientRect().top <= line) current = id
      }
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      setActive(atEnd ? list[list.length - 1] : current)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => { window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); cancelAnimationFrame(frame) }
  }, [ids, slug])
  useEffect(() => {
    const link = ref.current?.querySelector('[aria-current]')
    if (link && ref.current.scrollWidth > ref.current.clientWidth) ref.current.scrollTo({ left: link.offsetLeft - ref.current.clientWidth / 2 + link.clientWidth / 2, behavior: reduced ? 'instant' : 'smooth' })
  }, [active, reduced])
  return <nav ref={ref} className="case-story-nav" aria-label="Case study sections">{sections.map(section => <a key={section.id} href={`#${section.id}`} aria-current={active === section.id ? 'location' : undefined}>{section.label}</a>)}</nav>
}
