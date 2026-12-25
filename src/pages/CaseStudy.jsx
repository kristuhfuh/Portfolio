import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { getCaseStudyTheme } from '../data/caseStudyThemes.js'
import { readableOn } from '../lib/color.js'
import { getProjectBySlug as getProject } from '../lib/cms.js'
import { getSelectedProjects } from '../lib/projectLibrary.js'
import AnimatedCounter from '../components/AnimatedCounter.jsx'
import CaseStudyOverview from '../components/CaseStudyOverview.jsx'
import CaseStudyEvidence from '../components/CaseStudyEvidence.jsx'
import { getCaseStudyNotes, hasDraftText } from '../data/caseStudyNotes.js'
import { formatCaseStudyText } from '../lib/caseStudyText.js'
import { lemaProject } from '../data/lema.js'
import CaseStudyComparisons from '../components/CaseStudyComparisons.jsx'
import CaseStudyHero from '../components/CaseStudyHero.jsx'
import CaseStudyChapters from '../components/CaseStudyChapters.jsx'
import CaseStudyNavigation from '../components/CaseStudyNavigation.jsx'
import { getCaseStudyChapters } from '../data/caseStudyStories.js'
import CaseStudyGallery from '../components/CaseStudyGallery.jsx'
import OptimizedImage from '../components/OptimizedImage.jsx'
import { useAuth } from '../lib/auth.jsx'
import NotFound from './NotFound.jsx'
import '../styles/case-studies.css'

// Renders CMS text that may be plain (uses \n\n) or HTML (from RichTextField)
const richHtml = formatCaseStudyText

function getNextProject(slug) {
  const projects = getSelectedProjects()
  const idx = projects.findIndex((p) => p.slug === slug)
  if (idx === -1) return projects[0]
  return projects[(idx + 1) % projects.length]
}

const fadeUp = {
  hidden: { opacity: 1, y: 0 },
  show: { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } },
}

// ─── Story section (sticky heading + rich body) ───
function StoryBlock({ heading, children, id }) {
  return (
    <section id={id} className="case-prose border-t border-line py-20 dark:border-dark-line md:py-28">
      <div className="mx-auto grid max-w-[1400px] gap-14 px-6 md:grid-cols-12 md:gap-10 md:px-10">
        <div className="md:col-span-4">
          <div className="sticky top-32">
            <h2 className="display-lg text-[clamp(2rem,4vw,3.5rem)] text-ink dark:text-dark-ink">
              {heading}
            </h2>
          </div>
        </div>
        <div className="md:col-span-7 md:col-start-6">{children}</div>
      </div>
    </section>
  )
}

// ─── Pull quote - dramatic editorial callout ───
function PullQuote({ quote, accent }) {
  return (
    <section className="border-t border-line dark:border-dark-line">
      <div className="relative mx-auto max-w-[1400px] px-6 py-24 md:px-10 md:py-36">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-15%' }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto max-w-4xl"
        >
          <span aria-hidden="true" className="case-quote-mark">&ldquo;</span>
          <blockquote className="case-pull-quote relative font-display text-ink dark:text-dark-ink">
            {quote}
          </blockquote>
          <div className="mt-8 h-px w-16" style={{ background: accent }} />
        </motion.div>
      </div>
    </section>
  )
}

// ─── Outcome stats grid - animated counters ───
function statLayout(count) {
  // Fill complete rows: 4 → 2×2, 5 → 3 + 2, otherwise rows of three.
  if (count === 4) return () => 'md:col-span-3'
  if (count % 3 === 2) return index => index >= count - 2 ? 'md:col-span-3' : 'md:col-span-2'
  if (count % 3 === 1 && count > 1) return index => index === count - 1 ? 'md:col-span-6' : 'md:col-span-2'
  return () => 'md:col-span-2'
}

function OutcomeStats({ stats, intro, heading, id }) {
  const publishedStats = (stats || []).filter(stat => !hasDraftText(stat.value) && !hasDraftText(stat.label))
  if (!publishedStats.length) return null
  const span = statLayout(publishedStats.length)
  return (
    <section id={id} className="case-stats relative overflow-hidden border-t border-line py-24 text-cream dark:border-dark-line md:py-32">

      <div className="relative mx-auto max-w-[1400px] px-6 md:px-10">
        <div className="mb-16 max-w-3xl">
          <h2 className="display-lg text-[clamp(2.5rem,6vw,5rem)]">
            {heading || (
              <>What the work produced.</>
            )}
          </h2>
          {intro && (
            <p className="mt-6 text-base leading-relaxed text-cream/85 md:text-lg">
              {intro}
            </p>
          )}
        </div>

        <div className="case-stats-grid grid grid-cols-1 gap-px overflow-hidden rounded-3xl sm:grid-cols-2 md:grid-cols-6">
          {publishedStats.map((stat, i) => (
            <motion.div
              key={i}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ duration: 0.28, delay: i * 0.06 }}
              className={`case-stat relative flex flex-col gap-3 p-8 md:p-10 ${span(i)}`}
            >
              <div className="case-stat-value font-display text-[clamp(3rem,6vw,5rem)] leading-none tracking-tighter2">
                <AnimatedCounter value={stat.value} suffix={stat.suffix || ''} />
              </div>
              <div className="text-sm text-cream/85">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Deliverables - full list, folded away so the outcome reads first ───
function Deliverables({ items }) {
  if (!items?.length) return null
  return (
    <div className="mx-auto max-w-[1400px] px-6 pb-20 md:px-10 md:pb-28">
      <details className="case-deliverables">
        <summary>
          <span>Everything I delivered <span className="case-deliverables-count">({items.length})</span></span>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 9l6 6 6-6" /></svg>
        </summary>
        <ul>
          {items.map((item, i) => (
            <li key={i}>
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  )
}

// ─── Reception callout - small but punchy ───
function Reception({ quote, accent, attribution, requireAttribution }) {
  if (!quote || hasDraftText(quote) || (requireAttribution && !(attribution?.role && attribution?.context && attribution?.approved === true))) return null
  return (
    <section className="border-t border-line py-20 dark:border-dark-line">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.28 }}
          className="relative mx-auto max-w-3xl rounded-3xl border p-8 md:p-12"
          style={{ borderColor: `${accent}40`, background: `${accent}08` }}
        >
          <p className="font-display text-xl italic leading-relaxed tracking-tighter2 text-ink dark:text-dark-ink md:text-2xl">
            {quote}
          </p>
          {attribution?.role && attribution?.context && <p className="mt-5 text-sm text-muted dark:text-dark-muted">{attribution.role} · {attribution.context}</p>}
        </motion.div>
      </div>
    </section>
  )
}

// ─── Principles - four-up grid of the rules behind the work ───
const COUNT_WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight']
const principlesHeading = (project, count) => project.principlesHeading || (count > 1 && count < COUNT_WORDS.length ? `${COUNT_WORDS[count]} rules behind the work.` : 'The rule behind the work.')

function Principles({ principles, accent, heading }) {
  if (!principles?.length) return null
  return (
    <section className="border-t border-line py-20 dark:border-dark-line md:py-28">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <div className="mb-14 max-w-3xl">
          <h2 className="display-lg text-[clamp(2rem,4vw,3.5rem)] text-ink dark:text-dark-ink">
            {heading}
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {principles.map((p, i) => (
            <motion.div
              key={i}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ duration: 0.28, delay: i * 0.05 }}
              className={`group relative overflow-hidden rounded-3xl border border-line p-6 transition-colors duration-300 dark:border-dark-line md:p-8 ${principles.length % 2 === 1 && i === principles.length - 1 ? 'md:col-span-2' : ''}`}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = `${accent}80` }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '' }}
            >
              <div className="case-accent-text label relative mb-3 tabular-nums">
                {String(i + 1).padStart(2, '0')}
              </div>
              <h3 className="relative font-display text-xl text-ink dark:text-dark-ink md:text-2xl">
                {p.title}
              </h3>
              <p className="relative mt-3 text-ink/80 dark:text-dark-ink/80">{p.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Decisions and trade-offs - three-column table ───
function DecisionsTable({ decisions, accent, slug }) {
  if (!decisions?.length) return null
  return (
    <section id="decisions" className="border-t border-line py-20 dark:border-dark-line md:py-28">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <div className="mb-14 max-w-3xl">
          <h2 className="display-lg text-[clamp(2rem,4vw,3.5rem)] text-ink dark:text-dark-ink">
            What we chose, and why.
          </h2>
        </div>
        <div className="overflow-hidden rounded-3xl border border-line dark:border-dark-line">
          <div className="hidden grid-cols-12 gap-6 border-b border-line bg-ink/5 px-6 py-4 dark:border-dark-line dark:bg-cream/5 md:grid">
            <div className="label col-span-3 text-muted dark:text-dark-muted">We chose</div>
            <div className="label col-span-3 text-muted dark:text-dark-muted">Over</div>
            <div className="label col-span-6 text-muted dark:text-dark-muted">Because</div>
          </div>
          {decisions.map((d, i) => (
            <motion.div
              key={i}
              initial={false}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: '-5%' }}
              transition={{ duration: 0.28, delay: i * 0.04 }}
              className={`grid grid-cols-1 gap-3 border-b border-line px-6 py-6 transition-colors last:border-b-0 hover:bg-ink/[0.03] dark:border-dark-line dark:hover:bg-cream/[0.03] md:grid-cols-12 md:gap-6 ${
                i % 2 === 1 ? 'bg-ink/[0.015] dark:bg-cream/[0.015]' : ''
              }`}
            >
              <div className="md:col-span-3">
                <div className="label mb-1 text-muted dark:text-dark-muted md:hidden">We chose</div>
                <div className="font-medium text-ink dark:text-dark-ink">{d.chose}</div>
              </div>
              <div className="md:col-span-3">
                <div className="label mb-1 text-muted dark:text-dark-muted md:hidden">Over</div>
                <div className="flex items-start gap-2 text-ink/70 dark:text-dark-ink/70">
                  <span
                    aria-hidden="true"
                    className="mt-[0.4em] hidden text-xs opacity-50 md:inline"
                    style={{ color: accent }}
                  >
                    ←
                  </span>
                  <span>{d.over}</span>
                </div>
              </div>
              <div className="md:col-span-6">
                <div className="label mb-1 text-muted dark:text-dark-muted md:hidden">Because</div>
                <div className="text-ink/85 dark:text-dark-ink/85">{d.because}</div>
              </div>
            </motion.div>
          ))}
        </div>
        <CaseStudyEvidence slug={slug} />
      </div>
    </section>
  )
}

function useDocumentMeta(project) {
  useEffect(() => {
    if (!project) return undefined
    const plainText = value => String(value || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
    const previous = document.title
    const title = `${plainText(project.title)} · Christopher Akpoguma`
    const description = plainText(project.tagline)
    document.title = title
    const tags = [['name', 'description', description], ['property', 'og:title', title], ['property', 'og:description', description], ['name', 'twitter:title', title], ['name', 'twitter:description', description]]
    const restore = tags.map(([attribute, key, value]) => {
      const node = document.head.querySelector(`meta[${attribute}="${key}"]`)
      if (!node || !value) return null
      const old = node.getAttribute('content')
      node.setAttribute('content', value)
      return () => node.setAttribute('content', old)
    })
    return () => { document.title = previous; restore.forEach(undo => undo?.()) }
  }, [project])
}

// ─── Main case study page ───
export default function CaseStudy() {
  const { user, loading: authLoading } = useAuth()
  const { slug } = useParams()
  const project = getSelectedProjects().find(project => project.slug === slug) || getProject(slug) || (slug === lemaProject.slug ? lemaProject : null)

  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }) }, [slug])
  useDocumentMeta(project && !(project.hidden && !user) ? project : null)

  if (project?.hidden && authLoading) return <div className="min-h-screen grid place-items-center" role="status">Loading preview…</div>
  if (!project || (project.hidden && !user)) return <NotFound />
  const notes = getCaseStudyNotes(project)
  const decisions = project.decisions?.length ? project.decisions : notes.decisions
  const chapters = getCaseStudyChapters(project)
  const hasProblemSection = Boolean(String(project.challenge || '').replace(/<[^>]*>/g, '').trim())
  const hasContext = Boolean(String(project.overview || '').replace(/<[^>]*>/g, '').trim())
  const hasGallery = (project.images?.length || 0) + (getCaseStudyChapters(project).filter(chapter => chapter.image || chapter.video).length) > 0
  const navigationSections = [{ id: 'snapshot', label: 'The short version' }, ...(hasGallery ? [{ id: 'visuals', label: 'The work' }] : []), ...((hasContext || hasProblemSection) ? [{ id: hasContext ? 'context' : 'problem', label: 'The problem' }] : []), ...((chapters.length || project.approach?.length) ? [{ id: 'process', label: 'Design story' }] : []), ...(decisions?.length ? [{ id: 'decisions', label: 'Key decisions' }] : []), { id: 'results', label: 'Results & lessons' }]
  const wordCount = [project.overview, project.challenge, project.outcome, project.reflection, ...(project.approach || []), ...(project.chapters || []).map(c => c.body)].join(' ').replace(/<[^>]*>/g, '').split(/\s+/).length
  const readingTime = Math.max(1, Math.ceil(wordCount / 200))
  const next = getNextProject(slug)
  const accent = project.accent || '#6D28D9'
  const theme = getCaseStudyTheme(project)
  const plainText = value => String(value || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase()
  const quoteKey = plainText(project.pullQuote).slice(0, 60)
  const showPullQuote = Boolean(quoteKey) && !plainText(project.reflection).includes(quoteKey) && !plainText(project.reception).includes(quoteKey)
  const galleryImages = project.images?.length ? project.images : chapters.filter(chapter => chapter.image || chapter.video).map(chapter => ({ url: chapter.video || chapter.image, type: chapter.video ? 'video' : 'image', caption: chapter.title }))
  const publishedStats = (project.outcomeStats || []).filter(stat => !hasDraftText(stat.value) && !hasDraftText(stat.label))
  const prose = 'max-w-[68ch] space-y-5 text-lg leading-relaxed text-ink/85 dark:text-dark-ink/85 [&>p]:mb-4 [&>p:last-child]:mb-0 [&>b]:font-semibold [&>strong]:font-semibold [&_ul]:list-disc [&_ul]:space-y-3 [&_ul]:pl-5'

  return (
    <article className={`poet-case-study case-theme-${theme.key}`} key={slug} style={theme.style}>
      <CaseStudyHero project={project} readingTime={readingTime} />
      <CaseStudyNavigation slug={slug} sections={navigationSections} />
      <CaseStudyOverview project={project} hideProblem={hasProblemSection} />

      {/* The work leads: the gallery sits straight after the short version. */}
      <CaseStudyGallery images={galleryImages} title={project.title} />

      {project.overview && (
        <StoryBlock id="context" heading="The brief, and my part in it.">
          <div className={prose} dangerouslySetInnerHTML={{ __html: richHtml(project.overview) }} />
        </StoryBlock>
      )}

      {hasProblemSection && (
        <StoryBlock id="problem" heading="What had to change.">
          <div className={prose} dangerouslySetInnerHTML={{ __html: richHtml(project.challenge) }} />
        </StoryBlock>
      )}

      <Principles principles={project.principles} accent={accent} heading={principlesHeading(project, project.principles?.length || 0)} />

      <CaseStudyChapters chapters={chapters} title={project.title} />

      {!chapters.length && project.approach?.length > 0 && (
        <StoryBlock id="process" heading="How I got there.">
          <ol className="space-y-0">
            {project.approach.map((step, i) => (
              <motion.li
                key={i}
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-5%' }}
                transition={{ duration: 0.28, delay: i * 0.04 }}
                className="flex gap-5 border-b border-line py-6 dark:border-dark-line"
              >
                <span className="case-accent-text label shrink-0 pt-1 tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span
                  className="text-lg leading-relaxed text-ink dark:text-dark-ink [&>b]:font-semibold [&>strong]:font-semibold"
                  dangerouslySetInnerHTML={{ __html: richHtml(step) }}
                />
              </motion.li>
            ))}
          </ol>
        </StoryBlock>
      )}

      {showPullQuote && <PullQuote quote={project.pullQuote} accent={accent} />}

      <DecisionsTable decisions={decisions} accent={accent} slug={slug} />

      <div id="results" className="case-results">
        {publishedStats.length > 0
          ? <OutcomeStats stats={publishedStats} intro={project.statusNote} heading="What changed." />
          : project.outcome && <StoryBlock heading="What changed."><div className={prose} dangerouslySetInnerHTML={{ __html: richHtml(project.outcome) }} /></StoryBlock>}

        {publishedStats.length > 0 && project.outcome && (
          <section className="case-outcome-detail border-t border-line dark:border-dark-line" aria-label="Outcome detail">
            <div className="mx-auto grid max-w-[1400px] gap-10 px-6 py-20 md:grid-cols-12 md:px-10 md:py-24">
              <div className={`md:col-span-8 md:col-start-5 ${prose}`} dangerouslySetInnerHTML={{ __html: richHtml(project.outcome) }} />
            </div>
          </section>
        )}

        <CaseStudyComparisons items={project.comparisons} />
        <Deliverables items={project.deliverables} />
        <Reception quote={project.reception} accent={accent} attribution={project.receptionAttribution} requireAttribution={slug === 'landmark-events'} />

        {project.reflection && (
          <section className="border-t border-line dark:border-dark-line">
            <div className="mx-auto max-w-[1400px] px-6 py-20 md:px-10 md:py-28">
              <div className="mx-auto max-w-3xl">
                <h2 className="display-lg mb-8 text-[clamp(2rem,4vw,3.5rem)] text-ink dark:text-dark-ink">Looking back.</h2>
                <div
                  className="text-lg leading-relaxed text-ink/90 dark:text-dark-ink/90 [&>p]:mb-5 [&>p:last-child]:mb-0 [&>b]:font-semibold [&>strong]:font-semibold"
                  dangerouslySetInnerHTML={{ __html: richHtml(project.reflection) }}
                />
                <p className="case-signoff">
                  Want the longer version of this story? <Link to="/#contact" data-track={`case-${slug}-contact`}>Let’s talk it through <span aria-hidden="true">→</span></Link>
                </p>
              </div>
            </div>
          </section>
        )}
      </div>

      <section className="border-t border-line py-12 dark:border-dark-line" aria-label="Disciplines">
        <ul className="mx-auto flex max-w-[1400px] flex-wrap gap-3 px-6 md:px-10">
          {(project.tags || []).map((t) => (
            <li key={t} className="label rounded-full border border-line px-4 py-2 text-muted dark:border-dark-line dark:text-dark-muted">
              {t}
            </li>
          ))}
        </ul>
      </section>

      {next && next.slug !== slug && (
      <section className="border-t border-line dark:border-dark-line">
        <Link to={`/work/${next.slug}`}
          className="group relative flex flex-col items-start justify-between gap-8 overflow-hidden px-6 py-16 transition-colors md:flex-row md:items-center md:px-10 md:py-28"
        >
          <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: readableOn(next.accent || accent, '#f5f1e9', 4.5) }} />
          <div className="relative">
            <div className="mb-4 text-sm font-medium text-muted group-hover:text-cream/80 dark:text-dark-muted">Next case study <span aria-hidden="true">→</span></div>
            <h3 className="display-hero text-[clamp(2.5rem,8vw,7rem)] text-ink group-hover:text-cream dark:text-dark-ink">
              {next.title}
            </h3>
            <p className="mt-3 max-w-md text-muted group-hover:text-cream/80 dark:text-dark-muted">
              {next.tagline}
            </p>
          </div>
          <div className="relative h-36 w-full max-w-[280px] overflow-hidden rounded-2xl border border-line dark:border-dark-line md:h-48 md:w-[320px]">
            <OptimizedImage src={next.cover} width={640} alt="" sizes="320px"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
          </div>
        </Link>
      </section>
      )}
    </article>
  )
}
