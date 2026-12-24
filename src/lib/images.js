import { normalizeDriveUrl } from './cms.js'

// Vercel's Image Optimization API resizes and re-encodes remote images on demand.
// Widths must match `images.sizes` in vercel.json.
export const IMAGE_WIDTHS = [320, 640, 960, 1280, 1920]
const OPTIMIZABLE_HOSTS = /(^|\.)(supabase\.co|framerusercontent\.com|googleusercontent\.com)$/

function canOptimize(url) {
  if (!import.meta.env.PROD || typeof window === 'undefined') return false
  if (/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) return false
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' && OPTIMIZABLE_HOSTS.test(parsed.hostname) && !/\.(gif|svg)(\?|$)/i.test(parsed.pathname)
  } catch { return false }
}

export function optimizedUrl(src, width, quality = 75) {
  const url = normalizeDriveUrl(src)
  if (!url || !canOptimize(url)) return url
  const size = IMAGE_WIDTHS.find(candidate => candidate >= width) || IMAGE_WIDTHS[IMAGE_WIDTHS.length - 1]
  return `/_vercel/image?url=${encodeURIComponent(url)}&w=${size}&q=${quality}`
}

export function optimizedSrcSet(src, maxWidth = 1920) {
  const url = normalizeDriveUrl(src)
  if (!url || !canOptimize(url)) return undefined
  return IMAGE_WIDTHS.filter(width => width <= maxWidth).map(width => `${optimizedUrl(url, width)} ${width}w`).join(', ')
}
