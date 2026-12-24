import { useEffect, useState } from 'react'
import { motion, useScroll } from 'framer-motion'
import { getPageContent } from '../lib/cms.js'
import { useTheme } from '../lib/theme.jsx'
import { WorkspaceIcon } from './WorkspaceIcons.jsx'
import CommandPalette from './CommandPalette.jsx'
import Modal from './Modal.jsx'

export const canvasSections = ['intro', 'work', 'process', 'about', 'contact']

export default function CanvasShell({ children }) {
  const site = getPageContent('site'), workspace = getPageContent('workspace')
  const { theme, toggle } = useTheme()
  const [active, setActive] = useState('intro'), [menuOpen, setMenuOpen] = useState(false)
  const { scrollYProgress } = useScroll()
  const links = [
    ['work', site.workNav], ['process', workspace.processNav],
    ['about', site.personNav], ['contact', site.contactNav],
  ]
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const position = window.innerHeight * .35
      const current = canvasSections.filter(id => {
        const el = document.getElementById(id)
        return el && el.getBoundingClientRect().top <= position
      }).at(-1) || 'intro'
      setActive(current)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule) }
  }, [])
  return <>
    <header className="canvas-topbar">
      <a className="canvas-file" href="#intro" aria-label={`${site.copyrightName}, back to introduction`}>
        <span className="canvas-personal-mark" aria-hidden="true">c<span /></span>
        <span>{site.brand}<span className="canvas-file-extension">.fig</span></span>
      </a>
      <nav className="canvas-topnav" aria-label="Portfolio navigation">
        {links.map(([id, text]) => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}>{text}</a>)}
      </nav>
      <div className="canvas-header-actions">
        <button type="button" className="canvas-search" onClick={() => window.dispatchEvent(new CustomEvent('canvas:palette'))} aria-label="Search portfolio, Control or Command K"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></svg><kbd>⌘ K</kbd></button>
        <button type="button" className="canvas-theme" onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>{theme === 'dark' ? '☼' : '◐'}</button>
        <button type="button" className="canvas-menu-button" aria-expanded={menuOpen} aria-label="Open navigation" onClick={() => setMenuOpen(true)}><WorkspaceIcon name="list" /></button>
      </div>
      <motion.span className="canvas-reading-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
    </header>
    {children}
    {menuOpen && <Modal label="Portfolio navigation" className="canvas-navigation-dialog" onClose={() => setMenuOpen(false)}><nav>{links.map(([id, text], i) => <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}><span>0{i + 1}</span>{text}<span aria-hidden="true">↗</span></a>)}</nav></Modal>}
    <CommandPalette />
  </>
}
