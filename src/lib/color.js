// Small colour helpers so a CMS accent can be used for text on any surface
// without dropping below WCAG contrast.
const clamp = value => Math.min(255, Math.max(0, Math.round(value)))

export function parseHex(hex = '') {
  const value = String(hex).trim().replace('#', '')
  const full = value.length === 3 ? value.split('').map(char => char + char).join('') : value
  if (!/^[0-9a-f]{6}$/i.test(full)) return null
  return [0, 2, 4].map(index => parseInt(full.slice(index, index + 2), 16))
}

const toHex = rgb => `#${rgb.map(channel => clamp(channel).toString(16).padStart(2, '0')).join('')}`

function luminance(rgb) {
  const [r, g, b] = rgb.map(channel => {
    const value = channel / 255
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(a, b) {
  const first = typeof a === 'string' ? parseHex(a) : a
  const second = typeof b === 'string' ? parseHex(b) : b
  if (!first || !second) return 1
  const [light, dark] = [luminance(first), luminance(second)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

const mix = (rgb, target, amount) => rgb.map((channel, index) => channel + (target[index] - channel) * amount)

// Moves the colour toward black (light surfaces) or white (dark surfaces)
// in small steps until it reaches the requested ratio against the surface.
export function readableOn(color, surface, minimum = 4.5) {
  const rgb = parseHex(color)
  const background = parseHex(surface)
  if (!rgb || !background) return color
  const target = luminance(background) > 0.4 ? [20, 12, 28] : [255, 255, 255]
  for (let step = 0; step <= 20; step += 1) {
    const candidate = mix(rgb, target, step / 20)
    if (contrastRatio(candidate, background) >= minimum) return toHex(candidate)
  }
  return toHex(target)
}
