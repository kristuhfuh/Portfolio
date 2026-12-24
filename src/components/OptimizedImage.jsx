import { useEffect, useState } from 'react'
import { normalizeDriveUrl } from '../lib/cms.js'
import { optimizedSrcSet, optimizedUrl } from '../lib/images.js'

// Serves a resized copy when the optimizer is available and falls back to the
// original file if the resized request fails for any reason.
export default function OptimizedImage({ src, width = 1280, sizes = '100vw', alt = '', loading = 'lazy', onError, ...props }) {
  const [useOriginal, setUseOriginal] = useState(false)
  useEffect(() => setUseOriginal(false), [src])
  const original = normalizeDriveUrl(src)
  if (!original) return null
  const optimized = useOriginal ? original : optimizedUrl(original, width)
  const srcSet = useOriginal ? undefined : optimizedSrcSet(original, Math.max(width, 640) * 1.5)
  return <img {...props} src={optimized} srcSet={srcSet} sizes={srcSet ? sizes : undefined} alt={alt} loading={loading} decoding="async"
    onError={event => { if (!useOriginal && optimized !== original) setUseOriginal(true); else onError?.(event) }} />
}
