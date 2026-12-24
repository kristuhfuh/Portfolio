// Homepage card summaries, condensed from each published case study.
// Facts only: nothing here goes beyond what the case study itself claims.
// Admin fields cardProblem / cardRole / cardOutcome override these per project.
export const projectCards = {
  'landmark-citizen-app': {
    problem: 'The app could take a payment but couldn’t help a family plan a day out: discovery was empty, food ended in a pickup queue, and every booking flow looked different.',
    role: 'Lead product designer on the 2025 redesign and LCA 3.0: discovery, booking, food ordering, rewards and the stakeholder prototype.',
    outcome: '3.0 is fully prototyped and in stakeholder review. Seven core areas redesigned and 218 mismatched icons replaced with one family.',
  },
  lema: {
    problem: 'Landmark’s enterprise system worked like a database: sprawling tables, competing row actions and account states people had to decode.',
    role: 'Redesigned /admin and built the redesign with AI over twelve weeks, keeping the existing data model, authentication and permissions.',
    outcome: 'In development and testing. Three or four row buttons became one menu, and a 290-row appraisal blocker list became two issue groups.',
  },
  'landmark-events': {
    problem: 'Ticket sales, RSVP approvals, check-in and reporting were split between the platform and manual processes.',
    role: 'Designed the guest purchase journey, organizer onboarding, event creation, dashboard, access rules and check-in.',
    outcome: 'Launched: a six-step purchase journey, a four-panel organizer dashboard and QR check-in that works offline.',
  },
  'we-are-wear': {
    problem: 'Make an AI stylist feel helpful rather than intrusive, and make sustainable choices part of shopping instead of a separate eco mode.',
    role: 'Designed the mobile app end to end over four months with the founder and engineering team.',
    outcome: '60+ screens: weather-aware styling, an AI stylist with a name and face, and Restyle, Reuse, Retell built into browsing.',
  },
  flysmart: {
    problem: 'Customers, merchants and fleet admins think about drone delivery in completely different ways, but needed one product.',
    role: 'Sole product designer across all three portals: architecture, flows, light and dark UI, and a Tailwind design system.',
    outcome: '94+ screens from 20+ component sets. The sidebar hierarchy proposed for each portal was adopted unchanged.',
  },
  'pixel-pulse': {
    problem: 'A Lagos creative collective with talent and clients, but no visual language that held together across touchpoints.',
    role: 'Led the identity from discovery workshop to final delivery.',
    outcome: '40+ assets across six touchpoint categories, plus templates a non-designer can fill in and publish.',
  },
}

export function getProjectCard(project) {
  const base = projectCards[project.slug] || {}
  const pick = (field, key) => String(project[field] || '').trim() || base[key] || ''
  return { problem: pick('cardProblem', 'problem'), role: pick('cardRole', 'role'), outcome: pick('cardOutcome', 'outcome') }
}
