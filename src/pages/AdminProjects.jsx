import { useState, useEffect, useRef, useSyncExternalStore } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getProjects, saveProject, getProjectBySlug } from '../lib/cms.js'
import { projects as staticProjects } from '../data/projects.js'
import RichTextField from '../components/RichTextField.jsx'
import GalleryImageManager from '../components/GalleryImageManager.jsx'
import ImageFocalPoint from '../components/ImageFocalPoint.jsx'
import { getCaseStudyNotes } from '../data/caseStudyNotes.js'
import { lemaProject } from '../data/lema.js'
import Field from '../components/AdminField.jsx'
import DraftRecovery from '../components/DraftRecovery.jsx'
import { useEditorDraft } from '../lib/useEditorDraft.js'
import { getProjectReadiness } from '../lib/projectReadiness.js'
import { getCaseStudyChapters } from '../data/caseStudyStories.js'
import { getCMSSyncState, subscribeCMSSync } from '../lib/cms.js'

export { default as AdminProjects } from './AdminProjectList.jsx'

// ─── Project Editor ───
const emptyProject = {
  slug: '', number: '', title: '', tagline: '', tags: [], client: '', year: new Date().getFullYear().toString(),
  location: '', role: '', timeline: '', team: '', status: '', cover: '', accent: '#6D28D9', accentSoft: '#A78BFA',
  hook: '',
  images: [], metrics: [{ value: '', label: '' }, { value: '', label: '' }],
  outcomeStats: [],
  statusNote: '',
  principles: [],
  chapters: [],
  decisions: [],
  deliverables: [],
  overview: '', challenge: '', pullQuote: '', approach: [], outcome: '',
  reception: '', reflection: '', links: [],
  hidden: true,
}

const inputCls = 'w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-[#141414] outline-none transition-colors placeholder:text-[#141414]/40 focus:border-[#6D28D9]/50 focus:ring-2 focus:ring-[#6D28D9]/8'
const textareaCls = inputCls + ' min-h-[120px] resize-y'

export function AdminProjectEdit() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const isNew = slug === 'new'
  const [project, setProject] = useState(emptyProject)
  const [tagsStr, setTagsStr] = useState('')
  const [galleryImages, setGalleryImages] = useState([])
  const [approachStr, setApproachStr] = useState('')
  const [deliverablesStr, setDeliverablesStr] = useState('')
  const [saved, setSaved] = useState(false)
  const [syncFailed, setSyncFailed] = useState(false)
  const [syncedFromStatic, setSyncedFromStatic] = useState(false)
  const [brief, setBrief] = useState('')
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [previewOpen, setPreviewOpen] = useState(false)
  const [loadedSlug, setLoadedSlug] = useState(null)
  const [missing, setMissing] = useState(false)
  const syncState = useSyncExternalStore(subscribeCMSSync, getCMSSyncState)
  const draft = useEditorDraft(`project_${slug}`, { project, tagsStr, galleryImages, approachStr, deliverablesStr }, loadedSlug === slug)
  const saveRef = useRef(null)

  useEffect(() => {
    setSaveError(''); setSaved(false); setSyncFailed(false); setMissing(false)
    if (!isNew) {
      const p = getProjectBySlug(slug) || (slug === lemaProject.slug ? lemaProject : null)
      if (p) {
        setProject({ ...emptyProject, ...p, hidden: Boolean(p.hidden), chapters: getCaseStudyChapters(p), useDefaultStory: false })
        setTagsStr(p.tags?.join(', ') || '')
        setGalleryImages((p.images || []).map(img =>
          typeof img === 'string' ? { url: img, caption: '' } : img
        ))
        setApproachStr(p.approach?.join('\n---\n') || '')
        setDeliverablesStr(p.deliverables?.join('\n') || '')
      } else setMissing(true)
    } else {
      setProject({ ...emptyProject }); setTagsStr(''); setGalleryImages([]); setApproachStr(''); setDeliverablesStr('')
    }
    setLoadedSlug(slug)
  }, [slug, isNew])

  useEffect(() => {
    const saveWithKeyboard = event => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') { event.preventDefault(); saveRef.current?.() } }
    window.addEventListener('keydown', saveWithKeyboard)
    return () => window.removeEventListener('keydown', saveWithKeyboard)
  }, [])
  useEffect(() => { if (syncFailed && syncState.failed === 0 && syncState.lastSavedAt) { setSyncFailed(false); setSaved(true) } }, [syncFailed, syncState])

  const update = (key, value) => setProject(prev => ({ ...prev, [key]: value }))
  const updateMetric = (idx, key, value) => {
    const m = [...project.metrics]
    m[idx] = { ...m[idx], [key]: value }
    update('metrics', m)
  }
  const updateOutcomeStat = (idx, key, value) => {
    const stats = [...(project.outcomeStats || [])]
    stats[idx] = { ...stats[idx], [key]: value }
    update('outcomeStats', stats)
  }
  const addOutcomeStat = () => {
    update('outcomeStats', [...(project.outcomeStats || []), { value: '', suffix: '', label: '' }])
  }
  const removeOutcomeStat = (idx) => {
    update('outcomeStats', (project.outcomeStats || []).filter((_, i) => i !== idx))
  }

  // ── Principles ──
  const updatePrinciple = (idx, key, value) => {
    const next = [...(project.principles || [])]
    next[idx] = { ...next[idx], [key]: value }
    update('principles', next)
  }
  const addPrinciple = () => update('principles', [...(project.principles || []), { title: '', body: '' }])
  const removePrinciple = (idx) => update('principles', (project.principles || []).filter((_, i) => i !== idx))

  // ── Chapters ──
  const updateChapter = (idx, key, value) => {
    const next = [...(project.chapters || [])]
    next[idx] = { ...next[idx], [key]: value }
    update('chapters', next)
  }
  const addChapter = () => {
    const num = String((project.chapters || []).length + 1).padStart(2, '0')
    update('chapters', [...(project.chapters || []), { number: num, title: '', body: '', image: '', video: '', caption: '' }])
  }
  const removeChapter = (idx) => update('chapters', (project.chapters || []).filter((_, i) => i !== idx))

  // ── Decisions ──
  const updateDecision = (idx, key, value) => {
    const next = [...(project.decisions || [])]
    next[idx] = { ...next[idx], [key]: value }
    update('decisions', next)
  }
  const addDecision = () => update('decisions', [...(project.decisions || []), { chose: '', over: '', because: '' }])
  const removeDecision = (idx) => update('decisions', (project.decisions || []).filter((_, i) => i !== idx))

  const handleGenerate = async () => {
    if (!brief.trim()) return
    setGenerating(true)
    setGenError('')
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brief }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Generation failed')
      if (data.hook) update('hook', data.hook)
      if (data.overview) update('overview', data.overview)
      if (data.challenge) update('challenge', data.challenge)
      if (data.approach) setApproachStr(data.approach)
      if (data.outcome) update('outcome', data.outcome)
      if (data.reflection) update('reflection', data.reflection)
      if (data.pullQuote) update('pullQuote', data.pullQuote)
    } catch (err) {
      setGenError(err.message)
    } finally {
      setGenerating(false)
    }
  }

  // Pull latest field values from projects.js (static source) into form state.
  // Preserves CMS-only flags like `hidden`. User must still click Save to persist.
  const handleSyncFromStatic = () => {
    const staticP = staticProjects.find(p => p.slug === project.slug)
    if (!staticP) {
      window.alert(`No static entry found in projects.js for slug "${project.slug}". Add one there first, then sync.`)
      return
    }
    const current = project.title || project.slug
    const ok = window.confirm(
      `Pull latest "${current}" values from projects.js? Any unsaved admin edits here will be overwritten by the static version. You will still need to click Save to persist to the live site.`
    )
    if (!ok) return
    const merged = { ...emptyProject, ...staticP, hidden: project.hidden }
    setProject(merged)
    setTagsStr(staticP.tags?.join(', ') || '')
    setGalleryImages((staticP.images || []).map(img =>
      typeof img === 'string' ? { url: img, caption: '' } : img
    ))
    setApproachStr(staticP.approach?.join('\n---\n') || '')
    setDeliverablesStr(staticP.deliverables?.join('\n') || '')
    setSyncedFromStatic(true)
    setTimeout(() => setSyncedFromStatic(false), 3500)
  }

  const handleSave = async () => {
    if (saving || missing) return
    setSaving(true); setSaveError('')
    try {
    const final = {
      ...project,
      slug: project.slug || project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      number: project.number || String(getProjects().length + 1).padStart(2, '0'),
      tags: tagsStr.split(',').map(t => t.trim()).filter(Boolean),
      images: galleryImages,
      approach: approachStr.split('\n---\n').map(s => s.trim()).filter(Boolean),
      deliverables: deliverablesStr.split('\n').map(s => s.trim()).filter(Boolean),
    }
    const { cloudSynced } = await saveProject(final, { originalSlug: isNew ? null : slug })
    draft.markSaved()
    if (cloudSynced) {
      setSaved(true)
      setSyncFailed(false)
      setTimeout(() => setSaved(false), 2500)
    } else {
      setSyncFailed(true)
      setSaved(false)
    }
    if (final.slug !== slug) navigate(`/admin/projects/${final.slug}`, { replace: true })
    } catch (error) { setSaveError(error.message) }
    finally { setSaving(false) }
  }
  saveRef.current = handleSave

  const previewTags = tagsStr.split(',').map(t => t.trim()).filter(Boolean)
  const previewDeliverables = deliverablesStr.split('\n').map(s => s.trim()).filter(Boolean)
  const previewApproach = approachStr.split('\n---\n').map(s => s.trim()).filter(Boolean)
  const shortVersion = getCaseStudyNotes(project)
  const readiness = getProjectReadiness({ ...project, tags: previewTags, images: galleryImages, approach: previewApproach })
  const restoreDraft = value => { setProject(value.project); setTagsStr(value.tagsStr || ''); setGalleryImages(value.galleryImages || []); setApproachStr(value.approachStr || ''); setDeliverablesStr(value.deliverablesStr || '') }

  if (missing) return <div className="admin-empty"><h2>Case study not found.</h2><p>Choose a story from your library or create a new one.</p><Link className="admin-button" to="/admin/projects">Back to stories</Link></div>

  return (
    <>
    <div className="admin-editor-toolbar"><div><Link className="admin-button" to="/admin/projects">← All stories</Link><span className="admin-save-state" role="status">{saving ? 'Saving changes…' : draft.dirty ? 'Unsaved changes · draft kept on this device' : saved ? 'Saved' : 'Changes are saved when you choose Save'}</span></div><div><button type="button" className="admin-button admin-preview-toggle" onClick={() => setPreviewOpen(!previewOpen)}>{previewOpen ? 'Back to editing' : 'Show preview'}</button>{!isNew && <a className="admin-button" href={`/work/${slug}`} target="_blank" rel="noreferrer">Open page ↗</a>}<button className="admin-button primary" type="button" disabled={saving} onClick={handleSave}>{saving ? 'Saving…' : syncFailed ? 'Retry save' : 'Save changes'}</button></div></div>
    <DraftRecovery draft={draft} onRestore={restoreDraft} />
    {saveError && <p className="admin-notice error" role="alert">{saveError}</p>}
    {syncFailed && <p className="admin-notice warning" role="status">Saved on this device. Cloud sync failed; choose Retry save to update your public portfolio.</p>}
    <div className={`admin-editor ${previewOpen ? 'show-preview' : ''}`}>
      {/* ── Form panel ── */}
      <div className="admin-editor-form" inert={saving ? '' : undefined} aria-busy={saving}>
        <div className="mx-auto max-w-2xl">
          <div className="admin-page-heading"><div><h1>{isNew ? 'A new story.' : project.title || 'Case study'}</h1><p>Clear decisions. Honest evidence. Your contribution.</p></div></div>
          <nav className="admin-editor-section-links" aria-label="Editor sections">{[['summary','Summary'],['details','Details'],['media','Media'],['evidence','Evidence'],['story','Story'],['chapters','Chapters'],['decisions','Decisions']].map(([id,label])=><a href={`#editor-${id}`} key={id}>{label}</a>)}</nav>
          <div className="space-y-6 rounded-2xl border border-line bg-white/60 p-6 backdrop-blur md:p-8">
            <fieldset id="editor-summary" className="space-y-4 rounded-xl border border-line p-4">
              <legend className="px-2 font-medium text-ink">The short version</legend>
              <p className="text-xs text-muted">A quick introduction for people reviewing your work. Describe your own contribution and distinguish design delivery from measured results.</p>
              {[
                ['audience', 'Designed for'], ['problem', 'The problem'], ['contribution', 'My contribution'], ['result', 'The result'], ['constraint', 'The constraint'], ['evidence', 'What the evidence supports'],
              ].map(([key, label]) => <Field key={key} label={label}><textarea className={textareaCls} value={shortVersion[key] || ''} onChange={e => update('recruiterSummary', { ...(project.recruiterSummary || {}), [key]: e.target.value })} /></Field>)}
            </fieldset>
            <div className="admin-visibility-row"><label><input type="checkbox" checked={!project.hidden} onChange={event => update('hidden', !event.target.checked)} />Show this case study on the portfolio</label>{!isNew && <button type="button" className="admin-text-button" onClick={handleSyncFromStatic} disabled={syncedFromStatic}>{syncedFromStatic ? 'Source copy loaded' : 'Load source copy'}</button>}</div>
            <div id="editor-details" className="grid gap-6 md:grid-cols-2">
              <Field label="Title"><input className={inputCls} value={project.title} onChange={e => update('title', e.target.value)} /></Field>
              <Field label="Slug"><input className={inputCls} value={project.slug} onChange={e => update('slug', e.target.value)} placeholder="auto-generated" /></Field>
            </div>

            <Field label="Tagline">
              <RichTextField value={project.tagline} onChange={v => update('tagline', v)} placeholder="Short project description…" singleLine />
            </Field>

            <div className="space-y-3 rounded-xl border border-line p-4">
              <p className="text-sm text-muted">Homepage card. One sentence each. Leave blank to use the reviewed summary.</p>
              <Field label="Card - The problem"><textarea className={inputCls} rows={2} value={project.cardProblem || ''} onChange={e => update('cardProblem', e.target.value)} placeholder="What was broken, in the user's terms." /></Field>
              <Field label="Card - My part"><textarea className={inputCls} rows={2} value={project.cardRole || ''} onChange={e => update('cardRole', e.target.value)} placeholder="What you owned." /></Field>
              <Field label="Card - Where it landed"><textarea className={inputCls} rows={2} value={project.cardOutcome || ''} onChange={e => update('cardOutcome', e.target.value)} placeholder="Status and what the work covers. Only claim what is true." /></Field>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <Field label="Number"><input className={inputCls} value={project.number} onChange={e => update('number', e.target.value)} placeholder="01" /></Field>
              <Field label="Year"><input className={inputCls} value={project.year} onChange={e => update('year', e.target.value)} /></Field>
              <Field label="Accent Color"><input type="color" value={project.accent} onChange={e => update('accent', e.target.value)} className="h-12 w-full cursor-pointer rounded-lg border border-line" /></Field>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <Field label="Client"><input className={inputCls} value={project.client} onChange={e => update('client', e.target.value)} /></Field>
              <Field label="Role"><input className={inputCls} value={project.role} onChange={e => update('role', e.target.value)} /></Field>
              <Field label="Timeline"><input className={inputCls} value={project.timeline} onChange={e => update('timeline', e.target.value)} /></Field>
              <Field label="Team"><input className={inputCls} value={project.team} onChange={e => update('team', e.target.value)} /></Field>
              <Field label="Location"><input className={inputCls} value={project.location} onChange={e => update('location', e.target.value)} /></Field>
              <Field label="Status (optional - shown in hero meta row)">
                <input className={inputCls} value={project.status || ''} onChange={e => update('status', e.target.value)} placeholder="e.g. v3 in stakeholder review" />
              </Field>
              <Field label="Tags (comma-separated)"><input className={inputCls} value={tagsStr} onChange={e => setTagsStr(e.target.value)} placeholder="Mobile App, Design System" /></Field>
            </div>

            <div id="editor-media" />
            <Field label="Cover Image">
              <ImageFocalPoint
                label=""
                imageValue={project.cover}
                focusValue={project.coverFocus}
                onImageChange={v => update('cover', v)}
                onFocusChange={v => update('coverFocus', v)}
              />
            </Field>

            <Field label="Gallery Images">
              <GalleryImageManager images={galleryImages} onChange={setGalleryImages} />
            </Field>

            <Field label="Hover Video URL (plays muted when hovering the project card)">
              <input
                className={inputCls}
                value={project.hoverVideo || ''}
                onChange={e => update('hoverVideo', e.target.value)}
                placeholder="https://... (mp4, webm, or Google Drive link)"
              />
              <p className="mt-1.5 text-[11px] text-muted">
                Optional. Loops silently on hover in the Selected Works grid.
              </p>
            </Field>

            <Field label="Project Links">
              <div className="space-y-2">
                {(project.links || []).map((link, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      className={inputCls}
                      style={{ maxWidth: '180px' }}
                      value={link.name}
                      onChange={e => {
                        const next = [...(project.links || [])]
                        next[i] = { ...next[i], name: e.target.value }
                        update('links', next)
                      }}
                      placeholder="Label (e.g. Figma, Live Site)"
                    />
                    <input
                      className={inputCls}
                      value={link.url}
                      onChange={e => {
                        const next = [...(project.links || [])]
                        next[i] = { ...next[i], url: e.target.value }
                        update('links', next)
                      }}
                      placeholder="https://..."
                    />
                    <button
                      type="button"
                      onClick={() => update('links', (project.links || []).filter((_, j) => j !== i))}
                      className="shrink-0 rounded-xl border border-black/10 px-3 text-sm text-red-400 hover:bg-red-50"
                    >
                      ✕
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => update('links', [...(project.links || []), { name: '', url: '' }])}
                  className="label mt-1 inline-flex items-center gap-1.5 rounded-lg border border-black/10 px-3 py-2 text-[#141414] hover:bg-black/5"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
                  Add link
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-muted">
                Each link appears by name in the case study metadata.
              </p>
            </Field>

            <h2 className="pt-4 font-display text-xl text-ink">Metrics</h2>
            <div className="grid gap-6 md:grid-cols-2">
              {project.metrics.map((m, i) => (
                <div key={i} className="space-y-3 rounded-xl border border-line p-4">
                  <Field label={`Metric ${i + 1} - Value`}><input className={inputCls} value={m.value} onChange={e => updateMetric(i, 'value', e.target.value)} placeholder="94+" /></Field>
                  <Field label={`Metric ${i + 1} - Label`}><input className={inputCls} value={m.label} onChange={e => updateMetric(i, 'label', e.target.value)} placeholder="Screens designed" /></Field>
                </div>
              ))}
            </div>

            <h2 className="pt-4 font-display text-xl text-ink">Story Elements</h2>
            <Field label="Hook (big opening statement - one line, dramatic)">
              <RichTextField value={project.hook || ''} onChange={v => update('hook', v)} placeholder="e.g. Design 94 screens. Make them feel like one product." singleLine />
            </Field>
            <Field label="Pull Quote (mid-story editorial callout)">
              <RichTextField value={project.pullQuote || ''} onChange={v => update('pullQuote', v)} placeholder="The lesson you want readers to walk away with." minHeight={100} />
            </Field>
            <Field label="Reception (short quote about how the work was received)">
              <RichTextField value={project.reception || ''} onChange={v => update('reception', v)} placeholder="e.g. Adopted unchanged - in a project this size, that's the clearest signal the architecture worked." minHeight={100} />
            </Field>

            <h2 id="editor-evidence" className="pt-4 font-display text-xl text-ink">Delivery and evidence</h2>
            <p className="text-sm text-muted">Animated counter stats shown in the dark hero strip. 3–6 recommended.</p>
            <div className="space-y-3">
              {(project.outcomeStats || []).map((s, i) => (
                <div key={i} className="grid grid-cols-12 gap-3 rounded-xl border border-line p-3">
                  <div className="col-span-3">
                    <label className="label mb-1 block text-[10px] text-muted">Value</label>
                    <input className={inputCls} value={s.value || ''} onChange={e => updateOutcomeStat(i, 'value', e.target.value)} placeholder="94" />
                  </div>
                  <div className="col-span-2">
                    <label className="label mb-1 block text-[10px] text-muted">Suffix</label>
                    <input className={inputCls} value={s.suffix || ''} onChange={e => updateOutcomeStat(i, 'suffix', e.target.value)} placeholder="+ / % / ×" />
                  </div>
                  <div className="col-span-6">
                    <label className="label mb-1 block text-[10px] text-muted">Label</label>
                    <input className={inputCls} value={s.label || ''} onChange={e => updateOutcomeStat(i, 'label', e.target.value)} placeholder="Screens designed" />
                  </div>
                  <div className="col-span-1 flex items-end">
                    <button type="button" onClick={() => removeOutcomeStat(i)}
                      className="h-[46px] w-full rounded-lg border border-line text-red-500 hover:bg-red-50">×</button>
                  </div>
                </div>
              ))}
              <button type="button" onClick={addOutcomeStat}
                className="label w-full rounded-lg border border-dashed border-line py-3 text-muted hover:border-accent hover:text-accent">
                + Add outcome stat
              </button>
            </div>

            <Field label="Deliverables (one per line - shown as a checklist)">
              <textarea className={textareaCls + ' !min-h-[200px]'} value={deliverablesStr} onChange={e => setDeliverablesStr(e.target.value)} placeholder="iOS + Android mobile applications&#10;Wallet top-up & transaction history flows&#10;Loyalty system" />
            </Field>

            {/* ── AI Generation ── */}
            <div className="rounded-xl border border-accent/30 bg-accent/5 p-5">
              <div className="mb-3 flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-accent"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <span className="label text-accent">Generate with Claude</span>
              </div>
              <p className="mb-3 text-xs text-muted">
                Describe the project in plain language - what was built, for whom, the problem, and the results. Claude will draft all narrative fields.
              </p>
              <textarea
                className={textareaCls + ' !min-h-[100px]'}
                placeholder="e.g. Redesigned the onboarding flow for a Lagos fintech app. Users were dropping off at 60% before completing sign-up. We simplified from 12 steps to 4, added progress indicators, and personalised the copy. Drop-off fell to 18% within 2 weeks of launch."
                value={brief}
                onChange={e => setBrief(e.target.value)}
              />
              {genError && <p className="mt-2 text-xs text-red-500">{genError}</p>}
              <button
                type="button"
                onClick={handleGenerate}
                disabled={generating || !brief.trim()}
                className="label mt-3 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-cream transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                {generating ? (
                  <>
                    <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" opacity=".25"/><path d="M21 12a9 9 0 00-9-9"/></svg>
                    Generating…
                  </>
                ) : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                    Generate Narrative
                  </>
                )}
              </button>
              {!generating && !genError && (
                <p className="mt-2 text-[10px] text-muted">Fields below will be overwritten. Review and edit after generating.</p>
              )}
            </div>

            <h2 className="pt-4 font-display text-xl text-ink">Narrative Sections</h2>
            <div id="editor-story" />
            <Field label="Overview">
              <RichTextField value={project.overview} onChange={v => update('overview', v)} placeholder="Project overview…" minHeight={200} />
            </Field>
            <Field label="Challenge">
              <RichTextField value={project.challenge} onChange={v => update('challenge', v)} placeholder="The design challenge…" minHeight={200} />
            </Field>
            <Field label="Approach (separate steps with --- on its own line)">
              <textarea className={textareaCls + ' !min-h-[200px]'} value={approachStr} onChange={e => setApproachStr(e.target.value)} />
            </Field>
            <Field label="Outcome">
              <RichTextField value={project.outcome} onChange={v => update('outcome', v)} placeholder="What was achieved…" minHeight={200} />
            </Field>
            <Field label="Reflection">
              <RichTextField value={project.reflection || ''} onChange={v => update('reflection', v)} placeholder="What you learned…" minHeight={160} />
            </Field>

            {/* ── Principles ── */}
            <h2 className="pt-6 font-display text-xl text-ink">Principles</h2>
            <p className="text-sm text-muted">Short rules that drove the work. Shown as a 2×2 card grid. 2–4 recommended.</p>
            <div className="space-y-3">
              {(project.principles || []).map((p, i) => (
                <div key={i} className="rounded-xl border border-line p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="label text-muted">Principle {String(i + 1).padStart(2, '0')}</span>
                    <button type="button" onClick={() => removePrinciple(i)}
                      className="rounded-lg border border-line px-3 py-1 text-xs text-red-500 hover:bg-red-50">Remove</button>
                  </div>
                  <div className="space-y-2">
                    <input
                      className={inputCls}
                      value={p.title || ''}
                      onChange={e => updatePrinciple(i, 'title', e.target.value)}
                      placeholder="Principle title (e.g. Show the place, not a placeholder.)"
                    />
                    <textarea
                      className={textareaCls + ' !min-h-[80px]'}
                      value={p.body || ''}
                      onChange={e => updatePrinciple(i, 'body', e.target.value)}
                      placeholder="Short explanation…"
                    />
                  </div>
                </div>
              ))}
              <button type="button" onClick={addPrinciple}
                className="label w-full rounded-lg border border-dashed border-line py-3 text-muted hover:border-accent hover:text-accent">
                + Add principle
              </button>
            </div>

            {/* ── Chapters ── */}
            <h2 id="editor-chapters" className="pt-6 font-display text-xl text-ink">Story chapters</h2>
            <p className="text-sm text-muted">
              Explain what you changed and why, chapter by chapter. Add a takeaway and an image or video when it helps tell the story.
            </p>
            <div className="space-y-4">
              {(project.chapters || []).map((c, i) => (
                <div key={i} className="rounded-xl border border-line bg-white/70 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="label text-muted">Chapter {c.number || String(i + 1).padStart(2, '0')}</span>
                    <button type="button" onClick={() => removeChapter(i)}
                      className="rounded-lg border border-line px-3 py-1 text-xs text-red-500 hover:bg-red-50">Remove</button>
                  </div>
                  <div className="grid gap-3 md:grid-cols-5">
                    <div className="md:col-span-1">
                      <Field label="Number">
                        <input className={inputCls} value={c.number || ''} onChange={e => updateChapter(i, 'number', e.target.value)} placeholder="01" />
                      </Field>
                    </div>
                    <div className="md:col-span-4">
                      <Field label="Title">
                        <input className={inputCls} value={c.title || ''} onChange={e => updateChapter(i, 'title', e.target.value)} placeholder="Chapter title" />
                      </Field>
                    </div>
                  </div>
                  <div className="mt-3">
                    <Field label="Body (use blank lines between paragraphs)">
                      <textarea
                        className={textareaCls + ' !min-h-[140px]'}
                        value={c.body || ''}
                        onChange={e => updateChapter(i, 'body', e.target.value)}
                        placeholder="Describe the chapter - what changed and why…"
                      />
                    </Field>
                  </div>
                  <div className="mt-3">
                    <Field label="Key takeaway (optional)"><input className={inputCls} value={c.takeaway || ''} onChange={event => updateChapter(i, 'takeaway', event.target.value)} placeholder="The decision or lesson to remember" /></Field>
                  </div>
                  <div className="mt-3">
                    <Field label="Image (shown below the chapter)">
                      <ImageFocalPoint
                        label=""
                        imageValue={c.image || ''}
                        focusValue={null}
                        onImageChange={v => updateChapter(i, 'image', v)}
                        onFocusChange={() => {}}
                      />
                    </Field>
                  </div>
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    <Field label="Video URL (optional - overrides image when set)">
                      <input className={inputCls} value={c.video || ''} onChange={e => updateChapter(i, 'video', e.target.value)} placeholder="https://…mp4" />
                    </Field>
                    <Field label="Caption (optional)">
                      <input className={inputCls} value={c.caption || ''} onChange={e => updateChapter(i, 'caption', e.target.value)} placeholder="Shown under the media" />
                    </Field>
                  </div>
                </div>
              ))}
              <button type="button" onClick={addChapter}
                className="label w-full rounded-lg border border-dashed border-line py-3 text-muted hover:border-accent hover:text-accent">
                + Add chapter
              </button>
            </div>

            {/* ── Decisions & trade-offs ── */}
            <h2 id="editor-decisions" className="pt-6 font-display text-xl text-ink">Decisions and trade-offs</h2>
            <p className="text-sm text-muted">Three-column "we chose X over Y because Z" rows. Shown as a public decisions table on the case study page.</p>
            <div className="space-y-3">
              {(project.decisions || []).map((d, i) => (
                <div key={i} className="rounded-xl border border-line p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="label text-muted">Decision {String(i + 1).padStart(2, '0')}</span>
                    <button type="button" onClick={() => removeDecision(i)}
                      className="rounded-lg border border-line px-3 py-1 text-xs text-red-500 hover:bg-red-50">Remove</button>
                  </div>
                  <div className="space-y-2">
                    <input className={inputCls} value={d.chose || ''} onChange={e => updateDecision(i, 'chose', e.target.value)} placeholder="We chose… (e.g. Photos of the real places)" />
                    <input className={inputCls} value={d.over || ''} onChange={e => updateDecision(i, 'over', e.target.value)} placeholder="Over… (e.g. Illustrations everywhere)" />
                    <textarea
                      className={textareaCls + ' !min-h-[80px]'}
                      value={d.because || ''}
                      onChange={e => updateDecision(i, 'because', e.target.value)}
                      placeholder="Because… (the reasoning)"
                    />
                  </div>
                </div>
              ))}
              <button type="button" onClick={addDecision}
                className="label w-full rounded-lg border border-dashed border-line py-3 text-muted hover:border-accent hover:text-accent">
                + Add decision
              </button>
            </div>

            {/* ── Status note ── */}
            <h2 className="pt-6 font-display text-xl text-ink">Status Framing</h2>
            <Field label="Status Note (short honest intro above the stats grid)">
              <RichTextField
                value={project.statusNote || ''}
                onChange={v => update('statusNote', v)}
                placeholder="e.g. LCA 3.0 is designed, fully prototyped and in stakeholder review. It has not shipped yet, so I'm not claiming usage numbers."
                minHeight={120}
              />
            </Field>
          </div>

        </div>
      </div>

      {/* ── Preview panel ── */}
      <div className="admin-editor-preview">
        <div className="admin-readiness"><p><span>Story essentials</span><span>{readiness.complete} / {readiness.total}</span></p><ul>{readiness.checks.map(check => <li key={check.label}><span aria-hidden="true">{check.complete ? '✓' : '○'}</span>{check.label}</li>)}</ul></div>
        <div className="border-b border-line px-5 py-4 flex items-center justify-between">
          <span className="label text-muted">Live Preview</span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] text-muted">Updates as you type</span>
          </span>
        </div>

        <div className="p-5 space-y-5">
          {/* Project card preview */}
          <div className="rounded-2xl overflow-hidden border border-line bg-white">
            <div className="relative h-52 bg-line">
              {project.cover
                ? <img src={project.cover} alt="" className="h-full w-full object-cover" />
                : <div className="flex h-full items-center justify-center text-xs text-[#555555]">No cover image</div>
              }
              {project.accent && (
                <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${project.accent}33, transparent)` }} />
              )}
              <div className="absolute top-3 left-3">
                <span className="font-mono text-xs text-white/80 bg-black/30 rounded px-2 py-1">{project.number || ' - '}</span>
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-display text-xl text-ink">{project.title || <span className="text-muted">Untitled project</span>}</h3>
              {project.tagline && <p className="mt-1 text-sm text-muted">{project.tagline}</p>}
              {previewTags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {previewTags.map(t => (
                    <span key={t} className="rounded-full border border-line px-2.5 py-0.5 text-[10px] text-muted">{t}</span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Meta details */}
          <div className="rounded-xl border border-line bg-white p-4 space-y-2.5">
            <div className="label text-[10px] text-muted uppercase tracking-widest mb-3">Details</div>
            {[['Client', project.client], ['Role', project.role], ['Timeline', project.timeline], ['Team', project.team], ['Location', project.location], ['Year', project.year]].map(([k, v]) => v ? (
              <div key={k} className="flex justify-between text-sm">
                <span className="text-muted">{k}</span>
                <span className="text-ink font-medium">{v}</span>
              </div>
            ) : null)}
          </div>

          {/* Hook */}
          {project.hook && (
            <div className="rounded-xl border border-line bg-white p-4">
              <div className="label text-[10px] text-muted uppercase tracking-widest mb-2">Hook</div>
              <p className="font-display text-lg text-ink italic">{project.hook}</p>
            </div>
          )}

          {/* Metrics */}
          {project.metrics.some(m => m.value) && (
            <div className="rounded-xl border border-line bg-white p-4">
              <div className="label text-[10px] text-muted uppercase tracking-widest mb-3">Metrics</div>
              <div className="grid grid-cols-2 gap-3">
                {project.metrics.filter(m => m.value).map((m, i) => (
                  <div key={i} className="rounded-lg p-3" style={{ background: project.accent + '15' }}>
                    <div className="font-display text-2xl font-bold" style={{ color: project.accent }}>{m.value}</div>
                    <div className="mt-0.5 text-[11px] text-muted">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Outcome stats */}
          {(project.outcomeStats || []).length > 0 && (
            <div className="rounded-xl border border-line bg-white p-4">
              <div className="label text-[10px] text-muted uppercase tracking-widest mb-3">By the Numbers</div>
              <div className="grid grid-cols-2 gap-3">
                {project.outcomeStats.map((s, i) => (
                  <div key={i} className="rounded-lg bg-ink/5 p-3">
                    <div className="font-display text-xl font-bold text-ink">{s.value}{s.suffix}</div>
                    <div className="mt-0.5 text-[11px] text-muted">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pull quote */}
          {project.pullQuote && (
            <div className="rounded-xl border-l-4 pl-4 py-3 pr-4" style={{ borderColor: project.accent }}>
              <p className="text-sm italic text-ink/80">{project.pullQuote}</p>
            </div>
          )}

          {/* Deliverables */}
          {previewDeliverables.length > 0 && (
            <div className="rounded-xl border border-line bg-white p-4">
              <div className="label text-[10px] text-muted uppercase tracking-widest mb-3">Deliverables</div>
              <ul className="space-y-1.5">
                {previewDeliverables.map((d, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-ink">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mt-0.5 shrink-0" style={{ color: project.accent }}><path d="M20 6L9 17l-5-5" /></svg>
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Narrative preview */}
          {project.overview && (
            <div className="rounded-xl border border-line bg-white p-4">
              <div className="label text-[10px] text-muted uppercase tracking-widest mb-2">Overview</div>
              <p className="text-sm leading-relaxed text-ink/80 line-clamp-5">{project.overview}</p>
            </div>
          )}

          {previewApproach.length > 0 && (
            <div className="rounded-xl border border-line bg-white p-4">
              <div className="label text-[10px] text-muted uppercase tracking-widest mb-3">Approach ({previewApproach.length} steps)</div>
              {previewApproach.map((step, i) => (
                <div key={i} className="mb-2 flex gap-2">
                  <span className="font-mono text-[10px] text-muted mt-1 shrink-0">{String(i + 1).padStart(2, '0')}</span>
                  <p className="text-sm text-ink/80 line-clamp-2">{step}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  )
}
