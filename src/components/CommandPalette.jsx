import { useEffect, useRef, useState } from 'react'
import { getPageContent } from '../lib/cms.js'
import { getSelectedProjects } from '../lib/projectLibrary.js'
import { useTheme } from '../lib/theme.jsx'
import { safeLink } from '../lib/richText.js'
import Modal from './Modal.jsx'

export default function CommandPalette() {
  const [open, setOpen] = useState(false), [query, setQuery] = useState(''), [index, setIndex] = useState(0)
  const input = useRef(null), { theme, toggle } = useTheme()
  const site = getPageContent('site'), workspace = getPageContent('workspace'), hero = getPageContent('hero')
  const close = () => { setOpen(false); setQuery(''); setIndex(0) }
  const jump = id => document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  const commands = [
    ...[['intro', workspace.introNav], ['work', site.workNav], ['process', workspace.processNav], ['about', site.personNav], ['contact', site.contactNav]].map(([id, label]) => ({ id, label, group: 'On the canvas', run: () => jump(id) })),
    ...getSelectedProjects().map(project => ({ id: project.slug, label: project.title, group: 'Case studies', href: `/work/${project.slug}` })),
    { id: 'theme', label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`, group: 'View', run: toggle },
    ...(safeLink(hero.cvUrl) ? [{ id: 'cv', label: hero.cvLabel, group: 'About', href: safeLink(hero.cvUrl), external: true }] : []),
  ]
  const filtered = commands.filter(c => `${c.label} ${c.group}`.toLowerCase().includes(query.toLowerCase()))
  useEffect(() => {
    const show = () => setOpen(true)
    const key = e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(v => !v); setQuery(''); setIndex(0) } }
    window.addEventListener('canvas:palette', show); window.addEventListener('keydown', key)
    return () => { window.removeEventListener('canvas:palette', show); window.removeEventListener('keydown', key) }
  }, [])
  useEffect(() => { if (open) { const t = setTimeout(() => input.current?.focus(), 0); return () => clearTimeout(t) } }, [open])
  const execute = command => { close(); requestAnimationFrame(() => command.run?.()) }
  if (!open) return null
  return <Modal label="Search portfolio" className="canvas-palette-dialog" onClose={close}>
    <h2>Find your way around.</h2>
    <input ref={input} type="search" aria-label="Search pages and case studies" placeholder="A project, a page, a fresh perspective..." value={query} onChange={e => { setQuery(e.target.value); setIndex(0) }} onKeyDown={e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setIndex(i => Math.min(i + 1, filtered.length - 1)) }
      if (e.key === 'ArrowUp') { e.preventDefault(); setIndex(i => Math.max(0, i - 1)) }
      if (e.key === 'Enter' && filtered[index]) { e.preventDefault(); const command = filtered[index]; if (command.href) document.getElementById(`canvas-command-${command.id}`)?.click(); else execute(command) }
    }} />
    <div className="canvas-palette-results">{filtered.length ? filtered.map((command, i) => command.href
      ? <a id={`canvas-command-${command.id}`} key={command.id} href={command.href} target={command.external ? '_blank' : undefined} rel={command.external ? 'noopener noreferrer' : undefined} data-active={i === index} onClick={close}><span>{command.label}</span><small>{command.group}</small></a>
      : <button id={`canvas-command-${command.id}`} key={command.id} type="button" data-active={i === index} onClick={() => execute(command)}><span>{command.label}</span><small>{command.group}</small></button>) : <p>No matches. Try a project name or “work”.</p>}</div>
  </Modal>
}
