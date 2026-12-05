import { useEffect, useState } from 'react'
import { FONTS, PALETTES } from '../theme'

const read = (k: string, d: string) => { try { return localStorage.getItem(k) ?? d } catch { return d } }
const write = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* fine without it */ } }

/** Two pickers for trying font sets and palettes on the real pages. */
export default function Tuner() {
  const [font, setFont] = useState(() => read('ct-font', 'slab'))
  const [pal, setPal] = useState(() => read('ct-pal', 'brick'))
  const [open, setOpen] = useState(() => read('ct-open', '0') === '1')
  useEffect(() => { document.documentElement.dataset.font = font; write('ct-font', font) }, [font])
  useEffect(() => { document.documentElement.dataset.pal = pal; write('ct-pal', pal) }, [pal])
  useEffect(() => write('ct-open', open ? '1' : '0'), [open])
  useEffect(() => { if (!FONTS.some(x => x.id === font)) setFont('slab'); if (!PALETTES.some(x => x.id === pal)) setPal('brick') }, [font, pal])
  const f = FONTS.find(x => x.id === font) ?? FONTS[0], p = PALETTES.find(x => x.id === pal) ?? PALETTES[0]
  return (
    <aside className="tuner" aria-label="Design pickers">
      <button className="tuner-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide' : `${f.name} · ${p.name}`}</button>
      {open && (
        <>
          <div className="tuner-group">
            <div className="tuner-label">Fonts <span>{f.note}</span></div>
            <div className="tuner-row">
              {FONTS.map(x => <button key={x.id} aria-pressed={x.id === font} onClick={() => setFont(x.id)} style={{ fontFamily: `${x.head}, serif` }}>{x.name}</button>)}
            </div>
          </div>
          <div className="tuner-group">
            <div className="tuner-label">Palette <span>{p.name}</span></div>
            <div className="tuner-row">
              {PALETTES.map(x => (
                <button key={x.id} className="tuner-pal" aria-pressed={x.id === pal} aria-label={x.name} title={x.name} onClick={() => setPal(x.id)}>
                  {x.sw.map((c, i) => <i key={i} style={{ background: c }} />)}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </aside>
  )
}
