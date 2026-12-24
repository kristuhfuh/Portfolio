import { normalizeDriveUrl } from './cms.js'

// Widths must match "images.sizes" in vercel.json.
export const IMAGE_WIDTHS = [640, 960, 1280, 1920]
const QUALITY = 75
const SUPABASE_HOST = 'zwqtnogwthrporhihast.supabase.co'

function parse(url) {
  try { return new URL(url, window.location.origin) } catch { return null }
}

// Returns a resized URL for one width, or null when the source can't be resized.
export function resizedUrl(src, width) {
  const url = parse(src)
  if (!url || /\.svg$/i.test(url.pathname) || /\.gif$/i.test(url.pathname)) return null

  // Framer's CDN resizes natively.
  if (url.host === 'framerusercontent.com') {
    url.searchParams.delete('width')
    url.searchParams.delete('height')
    url.searchParams.set('scale-down-to', String(width))
    return url.href
  }
  // Google Drive previews accept a width suffix.
  if (url.host === 'lh3.googleusercontent.com') {
    return `${url.origin}${url.pathname.replace(/=[^/]*$/, '')}=w${width}`
  }
  // Supabase uploads and local raster files go through Vercel Image Optimization.
  // It only exists on a Vercel deployment, so dev keeps the original file.
  if (!import.meta.env.PROD) return null
  if (url.host === SUPABASE_HOST || url.origin === window.location.origin) {
    const target = url.origin === window.location.origin ? url.pathname : url.href
    return `/_vercel/image?url=${encodeURIComponent(target)}&w=${width}&q=${QUALITY}`
  }
  return null
}

export function responsiveImage(rawSrc) {
  const src = normalizeDriveUrl(rawSrc)
  const sources = IMAGE_WIDTHS.map(width => [resizedUrl(src, width), width]).filter(([url]) => url)
  if (!sources.length) return { src, original: src }
  return {
    src: sources.find(([, width]) => width === 1280)?.[0] || sources.at(-1)[0],
    srcSet: sources.map(([url, width]) => `${url} ${width}w`).join(', '),
    original: src,
  }
}

// Shrinks large uploads in the browser before they reach storage.
export async function compressImageFile(file, { maxSize = 2400, quality = 0.84 } = {}) {
  if (!/^image\/(png|jpe?g|webp)$/i.test(file.type)) return file
  let bitmap
  try { bitmap = await createImageBitmap(file) } catch { return file }
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  if (scale === 1 && file.size < 600 * 1024) { bitmap.close?.(); return file }
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close?.()
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', quality))
  if (!blob || blob.size >= file.size) return file
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: 'image/webp' })
}
