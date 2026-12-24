import { useEffect, useRef, useState } from 'react'
import { responsiveImage } from '../lib/image.js'

// Responsive, fade-in image. If a resized copy fails, it falls back to the original,
// then to `fallback`, so a CDN hiccup never leaves an empty frame.
export default function SmartImage({ src, fallback, alt, sizes = '100vw', priority = false, className = '', style, ...props }) {
  const [attempt, setAttempt] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const ref = useRef(null)
  const image = responsiveImage(src)
  const chain = [image, { src: image.original }, fallback && { src: fallback }].filter(Boolean)
  const current = chain[Math.min(attempt, chain.length - 1)]

  useEffect(() => { setAttempt(0); setLoaded(false) }, [src])
  // Cached images can finish before React attaches onLoad.
  useEffect(() => { if (ref.current?.complete && ref.current.naturalWidth) setLoaded(true) }, [current.src])

  return (
    <img
      ref={ref}
      src={current.src}
      srcSet={current.srcSet}
      sizes={current.srcSet ? sizes : undefined}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      className={`smart-image ${loaded ? 'is-loaded' : ''} ${className}`}
      style={style}
      onLoad={() => setLoaded(true)}
      onError={() => { if (attempt < chain.length - 1) { setLoaded(false); setAttempt(attempt + 1) } }}
      {...props}
    />
  )
}
