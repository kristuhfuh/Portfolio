import { useEffect, useState } from 'react'
import { getSelectedProjects } from '../lib/projectLibrary.js'
import { getOtherDesigns } from '../lib/cms.js'
import CanvasShell from './CanvasShell.jsx'
import CanvasFrame from './CanvasFrame.jsx'
import CanvasFlight from './CanvasFlight.jsx'
import Hero from './Hero.jsx'
import WorkFile from './WorkFile.jsx'
import ProcessHandoff from './ProcessHandoff.jsx'
import AboutComponent from './AboutComponent.jsx'
import ContactCanvas from './ContactCanvas.jsx'
import OtherDesigns from './OtherDesigns.jsx'
import BeyondPixels from './BeyondPixels.jsx'
import WorkGallery from './ContactGallery.jsx'

export default function WorkspaceHome() {
  const projects = getSelectedProjects(), [view, setView] = useState('frames')
  useEffect(() => {
    let hash = ''; try { hash = decodeURIComponent(location.hash.slice(1)) } catch { /* Invalid external hashes have no target. */ }
    if (hash) requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'instant' }))
  }, [])
  return <CanvasShell><div className="workspace-home"><div className="canvas-document">
    <Hero projects={projects} />
    <CanvasFlight /><CanvasFrame><WorkFile projects={projects} view={view} setView={setView} /></CanvasFrame>
    {getOtherDesigns().length > 0 && <CanvasFrame><OtherDesigns /></CanvasFrame>}
    <CanvasFlight /><CanvasFrame><ProcessHandoff lema={projects.find(p => p.slug === 'lema')} /></CanvasFrame>
    <CanvasFlight /><CanvasFrame><AboutComponent /></CanvasFrame>
    <CanvasFrame><BeyondPixels /><WorkGallery /></CanvasFrame>
    <CanvasFlight /><CanvasFrame><ContactCanvas /></CanvasFrame>
  </div></div></CanvasShell>
}
