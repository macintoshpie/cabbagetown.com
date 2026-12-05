import { useRef } from 'react'

/* A picture you can tap to see whole. The small one may be cropped; the big one never is.
   Built on <dialog>, so Escape, focus and the screen-reader behaviour come from the browser. */
export default function Zoom({ src, label, className = '' }: { src: string; label: string; className?: string }) {
  const dlg = useRef<HTMLDialogElement>(null)
  const close = () => {
    const d = dlg.current
    if (!d?.open) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return d.close()
    d.dataset.closing = ''
    setTimeout(() => { delete d.dataset.closing; d.close() }, 140) // matches the fade in theme.css
  }
  return (
    <>
      <button type="button" className={`zoom ${className}`} aria-label={`${label}, see it larger`} onClick={() => dlg.current?.showModal()}>
        <img src={src} alt="" />
      </button>
      <dialog ref={dlg} className="lightbox" aria-label={label} onClick={close} onCancel={ev => { ev.preventDefault(); close() }}>
        <img src={src} alt={label} />
        <button type="button" className="lightbox-x" aria-label="Close">×</button>
      </dialog>
    </>
  )
}
