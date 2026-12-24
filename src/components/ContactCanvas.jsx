import { useRef, useState } from 'react'
import { addContact, getPageContent } from '../lib/cms.js'
import { normalizeContact } from '../lib/contact.js'
import { escapeText, safeLink, sanitizeRichText } from '../lib/richText.js'
import { Arrow } from './DesignMarks.jsx'

export default function ContactCanvas() {
  const content = getPageContent('contact'), workspace = getPageContent('workspace')
  const [form, setForm] = useState({ name: '', email: '', message: '' }), [status, setStatus] = useState(''), [sentName, setSentName] = useState('')
  const sending = useRef(false)
  const update = e => { e.target.setCustomValidity(''); setForm(v => ({ ...v, [e.target.name]: e.target.value })) }
  const clean = e => { const field = e.target.name; setForm(v => ({ ...v, [field]: normalizeContact(v)[field] })) }
  async function submit(event) {
    event.preventDefault()
    if (sending.current) return
    const cleaned = normalizeContact(form)
    setForm(cleaned)
    event.currentTarget.elements.namedItem('name').setCustomValidity(cleaned.name ? '' : 'Please enter your name.')
    event.currentTarget.elements.namedItem('message').setCustomValidity(cleaned.message ? '' : 'Please write a message.')
    if (!event.currentTarget.reportValidity()) return
    sending.current = true; setStatus('sending'); setSentName(cleaned.name.split(' ')[0])
    try { await addContact(cleaned); setStatus('sent'); setForm({ name: '', email: '', message: '' }) }
    catch { setStatus('error') }
    finally { sending.current = false }
  }
  const heading = String(content.heading || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, '')
  const description = /<[a-z]/i.test(content.description) ? sanitizeRichText(content.description) : escapeText(content.description)
  const socials = [['LinkedIn', content.linkedin], ['Twitter', content.twitter], ['Dribbble', content.dribbble]].filter(([, url]) => { try { return safeLink(url) && new URL(url).pathname !== '/' } catch { return false } })
  return <section id="contact" className="fig-contact" aria-labelledby="contact-heading">
    <h2 id="contact-heading">{heading}</h2>
    <div className="fig-contact-layout"><div className="fig-contact-intro"><p className="fig-contact-availability"><span />{content.availabilityLabel}</p><div dangerouslySetInnerHTML={{ __html: description }} /><a className="fig-contact-email" href={`mailto:${content.email}`}>{content.email}<Arrow /></a><div className="fig-contact-socials">{socials.map(([label, href]) => <a href={href} key={label} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}</div></div>
      {status === 'sent' ? <div className="fig-contact-success" role="status"><span aria-hidden="true">✓</span><h3>{content.successHeading}, {sentName}.</h3><p>{content.successDescription}</p><button type="button" className="fig-btn" onClick={() => setStatus('')}>{content.anotherMessageLabel}<Arrow /></button></div> : <form onSubmit={submit} className="fig-contact-form" aria-busy={status === 'sending'}>
        <p>{workspace.privateMessageNote}</p>
        <div className="fig-contact-fields"><label>{content.namePlaceholder}<input name="name" autoComplete="name" value={form.name} onChange={update} onBlur={clean} required /></label><label>{content.emailPlaceholder}<input name="email" type="email" autoComplete="email" value={form.email} onChange={update} onBlur={clean} required /></label></div>
        <label>{workspace.messageLabel}<textarea name="message" rows={4} placeholder={content.messagePlaceholder} value={form.message} onChange={update} onBlur={clean} required /></label>
        {status === 'error' && <p className="fig-contact-error" role="alert">{content.errorText} <a href={`mailto:${content.email}`}>{content.emailFallbackLabel}</a>.</p>}
        <p className="sr-only" role="status">{status === 'sending' ? content.sendingLabel : ''}</p><button type="submit" className="fig-btn fig-btn-primary" disabled={status === 'sending'}>{status === 'sending' ? content.sendingLabel : content.submitLabel}<Arrow /></button>
      </form>}
    </div>
  </section>
}
