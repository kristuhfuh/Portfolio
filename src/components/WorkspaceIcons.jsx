export function WorkspaceIcon({ name = 'frame', ...props }) {
  const paths = {
    frame: <path d="M7 3v18M17 3v18M3 7h18M3 17h18" />,
    pointer: <path d="m5 3 14 10-7 1-3 7z" />,
    layers: <path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5" />,
    process: <><rect x="3" y="4" width="6" height="6" rx="1" /><rect x="15" y="14" width="6" height="6" rx="1" /><path d="M9 7h6v10M15 17h-4" /></>,
    person: <><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 6 9 7 9-7" /></>,
    grid: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></>,
    list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  }
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name] || paths.frame}</svg>
}
export function SelectionCorners() { return <span className="selection-corners" aria-hidden="true"><i /><i /><i /><i /></span> }
export function Collaborator({ children, className = '' }) {
  return <span className={`canvas-collaborator ${className}`} aria-hidden="true"><svg viewBox="0 0 24 28" width="24" height="28"><path d="M2 2v20l6-6 5 10 4-2-5-10h9Z" fill="currentColor" stroke="var(--canvas-paper)" strokeWidth="1.5" /></svg><span>{children}</span></span>
}
