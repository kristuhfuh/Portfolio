import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

const Cursor = ({ color, name, mark, style }) => (
  <div className="canvas-404-cursor" style={{ color, ...style }} aria-hidden="true">
    <svg viewBox="0 0 16 16" width="20" height="20"><path d="M1 1 L14 7.5 L7 9 L4.5 15 Z" fill={color} stroke="#fff" strokeWidth="1" strokeLinejoin="round" /></svg>
    <span className="canvas-404-cursor-tag">
      <span className="canvas-404-cursor-mark">{mark}</span>
      {name}
    </span>
  </div>
)

export default function NotFound() {
  return (
    <section className="canvas-404" aria-labelledby="not-found-heading">
      <motion.div
        className="canvas-404-frame"
        initial={{ opacity: 0, y: 40, rotateX: 8, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.2, 1, 0.3, 1] }}
      >
        <span className="canvas-404-tab">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 3v18M17 3v18M3 7h18M3 17h18"/></svg>
          Frame · not found — 404 × ∞
        </span>

        <span className="canvas-404-dim" aria-hidden="true">
          <span>W</span><span>—</span>
          <span>H</span><span>—</span>
        </span>

        <div className="canvas-404-ping" aria-hidden="true">
          <span>00</span>
          <span><span className="canvas-404-ping-dot" />Nothing selected</span>
        </div>

        <h1 id="not-found-heading" className="canvas-404-type">
          <span>404.</span>
          <span><em>Frame missing.</em></span>
        </h1>

        <p className="canvas-404-copy">
          This artboard doesn't exist on the canvas. Could be a typo, a deleted frame, or a link
          that pointed somewhere that used to make sense. Christopher's actual work is still over there.
        </p>

        <div className="canvas-404-actions">
          <Link to="/" className="fig-btn fig-btn-primary" data-track="404-home">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="14" height="14"><path d="m12 5-7 7 7 7M5 12h14" /></svg>
            Back to the canvas
          </Link>
          <button
            type="button"
            className="fig-btn fig-btn-secondary"
            onClick={() => window.dispatchEvent(new CustomEvent('canvas:palette'))}
          >
            Open command palette
            <kbd className="canvas-404-kbd">⌘K</kbd>
          </button>
        </div>

        <Cursor color="#7c3aed" name="Christopher" mark="C" style={{ top: '18%', right: '9%' }} />
        <Cursor color="#ff5a4e" name="Claude" mark="✦" style={{ top: '60%', right: '16%' }} />
        <Cursor color="#15b682" name="Codex" mark="◆" style={{ bottom: '18%', left: '12%' }} />
      </motion.div>
    </section>
  )
}
