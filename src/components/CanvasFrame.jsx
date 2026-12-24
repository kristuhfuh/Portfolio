import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useMotionPreference } from '../lib/motion.js'

// Shared, unclipped motion keeps headings, focus rings and anchor targets intact.
export default function CanvasFrame({ children, className = '' }) {
  const ref = useRef(null), reduced = useMotionPreference()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 35%'] })
  const y = useTransform(scrollYProgress, [0, 1], [28, 0])
  return <div ref={ref} className={`canvas-frame-anchor ${className}`}><motion.div className="fig-frame" style={reduced ? undefined : { y }}>{children}</motion.div></div>
}
