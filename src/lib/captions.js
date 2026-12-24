// Upload filenames and design-tool frame names are not captions.
const FILENAME_LIKE = /^(frame|group|rectangle|artboard|macbook( pro)?|iphone|screen ?recording|screenshot|screen shot|img|image|dsc|pxl|untitled|copy of|export)\b|\d{6,}|\.(png|jpe?g|webp|gif|mp4|mov)$/i

export function cleanCaption(caption) {
  const text = String(caption || '').replace(/\s{2,}/g, ' ').trim()
  if (!text || FILENAME_LIKE.test(text)) return ''
  return text
}
