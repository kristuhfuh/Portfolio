import { useRef, useEffect, useState } from 'react'
import { useInView } from 'framer-motion'
import { useMotionPreference } from '../lib/motion.js'

// The real number is always in the page (for readers, crawlers, link previews
// and no-JS visitors). The count-up only plays when the stat scrolls into view.
export default function AnimatedCounter({ value, duration = 1.4, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-10%' })
  const reduced = useMotionPreference()
  const text = String(value ?? '')
  const numericValue = parseFloat(text)
  const animatable = /^\d+(\.\d+)?$/.test(text) && numericValue > 0
  const [display, setDisplay] = useState(text)

  useEffect(() => setDisplay(text), [text])

  useEffect(() => {
    if (!inView || !animatable || reduced) return undefined
    let frame = 0
    let start = null
    const decimals = numericValue % 1 === 0 ? 0 : 1
    const step = timestamp => {
      if (start === null) start = timestamp
      const progress = Math.min((timestamp - start) / (duration * 1000), 1)
      const eased = 1 - Math.pow(1 - progress, 4)
      setDisplay((eased * numericValue).toFixed(decimals))
      if (progress < 1) frame = requestAnimationFrame(step)
      else setDisplay(text)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [inView, animatable, reduced, numericValue, duration, text])

  return (
    <span ref={ref} className="tabular-nums">
      <span aria-hidden="true">{display}{suffix}</span>
      <span className="sr-only">{text}{suffix}</span>
    </span>
  )
}
