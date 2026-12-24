import { useEffect, useState } from 'react'
import { normalizeDriveUrl } from '../lib/cms.js'
import Modal from './Modal.jsx'
import { Arrow } from './DesignMarks.jsx'
import OptimizedImage from './OptimizedImage.jsx'

export default function CaseStudyMedia({ src, poster, type = 'image', title, caption, eager = false, transitionName, sizes = '(min-width: 1520px) 1392px, 92vw', width = 1600 }) {
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [src])
  const source = type === 'video' ? src : normalizeDriveUrl(src)
  if (!source) return null
  return <figure className="case-media">
    <div className="case-media-surface">{failed ? <div className="case-media-unavailable"><p>This visual couldn’t load.</p><button type="button" onClick={() => setFailed(false)}>Try again</button></div> : type === 'video' ? <video src={source} poster={poster} controls playsInline preload="metadata" aria-label={title} onError={() => setFailed(true)} /> : <button type="button" className="case-media-open" data-case-media aria-label={`View larger: ${title}`} onClick={() => setOpen(true)}><OptimizedImage src={source} width={width} sizes={sizes} alt={title} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} onError={() => setFailed(true)} style={transitionName ? { viewTransitionName: transitionName } : undefined} /><span className="case-media-zoom" aria-hidden="true"><Arrow /><span>View larger</span></span></button>}</div>
    {caption && <figcaption>{caption}</figcaption>}
    {open && <Modal className="case-media-dialog" label={title} onClose={() => setOpen(false)}><img src={source} alt={title} /><div><span>{caption || title}</span><a href={source} target="_blank" rel="noreferrer">Open full size ↗</a></div></Modal>}
  </figure>
}
