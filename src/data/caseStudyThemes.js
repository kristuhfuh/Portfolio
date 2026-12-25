import { readableOn } from '../lib/color.js'

// Each case study borrows the world of the product it describes.
// The page layout stays shared; the hero surface, pattern, and closing band change.
const themes = {
  'landmark-citizen-app': { key: 'citizen', tint: '#fff0dc', heroBg: '#ff8a00', heroInk: '#2a1404', heroMuted: '#4a2608', statsBg: '#2a1404' },
  lema: { key: 'lema', tint: '#e9eef6', heroBg: '#e9edf3', heroInk: '#152033', heroMuted: '#45526a', statsBg: '#152033' },
  'landmark-events': { key: 'events', tint: '#ebe9f7', heroBg: '#0f0e1a', heroInk: '#f5f1e9', heroMuted: '#c9c3dc', statsBg: '#0a0912' },
  flysmart: { key: 'flysmart', tint: '#e6f1fb', heroBg: '#dcecfa', heroInk: '#0c2437', heroMuted: '#365066', statsBg: '#0c2437' },
  'we-are-wear': { key: 'wear', tint: '#f6e8da', heroBg: '#f1dcc6', heroInk: '#301a0e', heroMuted: '#5c3b26', statsBg: '#301a0e' },
  nara: { key: 'nara', tint: '#f1f9d4', heroBg: '#5b3df5', heroInk: '#ffffff', heroMuted: '#e4defe', statsBg: '#1b1240', accentOnDark: '#d6f55a' },
}

const PAPER = '#f5f1e9'

export function getCaseStudyTheme(project) {
  const accent = project.accent || '#6535c5'
  const theme = themes[project.slug] || { key: 'default', statsBg: '#141414' }
  return {
    key: theme.key,
    style: {
      '--case-accent': accent,
      '--case-accent-ink': readableOn(accent, PAPER, 4.5),
      '--case-accent-glow': theme.accentOnDark || readableOn(accent, theme.statsBg, 4.5),
      ...(theme.heroBg ? { '--hero-bg': theme.heroBg, '--hero-ink': theme.heroInk, '--hero-muted': theme.heroMuted } : {}),
      '--stats-bg': theme.statsBg,
      ...(theme.tint ? { '--case-tint': theme.tint } : {}),
    },
  }
}
