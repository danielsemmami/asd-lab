import { AnimatePresence, motion } from 'framer-motion'
import { BookOpen, CornerDownLeft, Dumbbell, FlaskConical, Hand, LayoutGrid, Puzzle, Search, type LucideIcon } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { perCorso } from '../corsi/attivo'

interface Item {
  label: string
  kind: string
  to: string
  icon: LucideIcon
  extra?: string
}

const voci = perCorso<Item[]>((c) => [
  ...c.chapters.map((x) => ({ label: `${x.n}. ${x.title}`, kind: 'Capitolo', to: `/capitolo/${x.n}`, icon: BookOpen, extra: x.short })),
  ...c.chapters.map((x) => ({ label: `Lezione, ${x.title}`, kind: 'Teoria', to: `/studia/${x.n}`, icon: BookOpen, extra: c.lessons[x.n].sections.map((s) => s.title.replace(/\$/g, '')).join(' ') })),
  ...c.algorithms.map((a) => ({ label: a.name, kind: c.parole.algoritmo[0].toUpperCase() + c.parole.algoritmo.slice(1), to: `/algoritmo/${a.id}?vista=prova`, icon: Hand, extra: a.blurb })),
  ...c.formati.map((f) => ({ label: f.name, kind: 'Gioco', to: f.to, icon: Puzzle, extra: f.desc })),
  { label: 'Prova della settimana', kind: 'Gioco', to: '/arena/settimana', icon: Puzzle },
  ...c.altreVoci.map((v) => ({ label: v.nome, kind: v.tipo, to: v.to, icon: Hand, extra: v.extra })),
  ...[c.principale, ...c.menu].map((v) => ({ label: v.nome, kind: 'Pagina', to: v.to, icon: v.icona, extra: v.extra })),
  ...[
    ['Domande di oggi', '/sfida', 'domanda del giorno missioni calendario esercizi'],
    ['Sfide online', '/sfide', 'duello avversario amico classifica'],
    ['Libretto', '/libretto', 'prove voto media trentesimi'],
    ['Prova d’esame', '/esame', 'voto simulazione'],
    ['Tutti gli esercizi', '/esercizi', 'domande compito scritto'],
    ['Giochi', '/arena', 'arena'],
    ['Carte da ripassare', '/carte', 'flashcard memoria teoria'],
    ['Piano di studio', '/piano', 'data esame calendario giorni'],
    ['Cambia corso', '/profilo?vista=corsi', 'materia'],
    ['Il tuo profilo', '/profilo', 'livello xp progressi traguardi'],
    ['Account', '/profilo?vista=account', 'password esci logout codice recupero elimina sincronizza salva'],
    ['Installa l’app', '/telefono', 'telefono computer pc android iphone qr'],
  ].map(([label, to, extra]) => ({ label, kind: 'Pagina', to, icon: LayoutGrid, extra })),
  ...c.laboratori.map((l) => ({ label: l.nome, kind: 'Laboratorio', to: `/laboratorio/${l.id}`, icon: FlaskConical })),
  ...(c.scritto?.famiglie ?? []).map((f) => ({ label: f.nome, kind: 'Esercizio d’esame', to: `/scritto/${f.id}`, icon: Dumbbell, extra: `compito scritto ${f.cap.map((n) => c.chapters[n - 1].title).join(' ')}` })),
  ...(c.scritto ? [{ label: 'Esercizi brevi', kind: 'Pagina', to: '/esercizi?vista=brevi', icon: Dumbbell, extra: 'veloci per capitolo' }, { label: 'Ripasso a tempo', kind: 'Pagina', to: '/esame?vista=brevi', icon: Dumbbell, extra: 'orologio veloce' }] : []),
  ...c.generators.map((g) => ({ label: g.name, kind: `Esercizio, cap. ${g.chapter}`, to: `/esercizi?tipo=${g.id}`, icon: Dumbbell })),
])

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/’/g, "'")

/** Ogni parola cercata deve comparire; valgono di più gli inizi di parola nel nome. */
export function search(q: string): Item[] {
  const words = norm(q).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return voci().map((it, i) => {
    const name = norm(it.label)
    const all = `${name} ${norm(it.extra ?? '')} ${norm(it.kind)}`
    if (!words.every((w) => all.includes(w))) return null
    const s = words.reduce((t, w) => t + (name.startsWith(w) ? 6 : new RegExp(`[^a-z0-9]${w.replace(/[^a-z0-9]/g, '\\$&')}`).test(` ${name}`) ? 4 : name.includes(w) ? 2 : 0), 0)
    return { it, s, i }
  })
    .filter((x): x is { it: Item; s: number; i: number } => !!x)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, 9)
    .map((x) => x.it)
}

const inizio = () => ['/sfida', '/arena', '/sfide', '/esercizi', '/esame', '/profilo?vista=corsi'].map((to) => voci().find((i) => i.to === to)!)

export function CommandPalette({ open, setOpen }: { open: boolean; setOpen: (o: boolean) => void }) {
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const list = useMemo(() => (q.trim() ? search(q) : inizio()), [q])
  const last = useRef<Element | null>(null)

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      const typing = t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(!open)
      } else if (e.key === '/' && !typing && !open) {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, setOpen])
  useEffect(() => {
    if (open) {
      setQ('')
      setSel(0)
    } else if (last.current instanceof HTMLElement) last.current.focus({ preventScroll: true })
  }, [open])

  const go = (it?: Item) => {
    if (!it) return
    last.current = null
    setOpen(false)
    nav(it.to)
  }
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[110] flex items-start justify-center bg-ink/45 px-4 pt-[12vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} onClick={() => setOpen(false)}>
          <motion.div role="dialog" aria-modal="true" aria-label="Cerca nell’app" initial={{ y: -16, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: -10, scale: 0.98 }} transition={{ type: 'spring', stiffness: 500, damping: 34 }} onClick={(e) => e.stopPropagation()} className="paper w-full max-w-xl overflow-hidden">
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search size={20} aria-hidden />
              <input
                autoFocus
                onFocus={(e) => {
                  if (e.relatedTarget) last.current = e.relatedTarget // dove tornare alla chiusura
                }}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value)
                  setSel(0)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    e.preventDefault()
                    if (list.length) setSel((s) => (s + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length)
                  } else if (e.key === 'Enter') go(list[sel])
                  else if (e.key === 'Escape') setOpen(false)
                  else if (e.key === 'Tab') e.preventDefault()
                }}
                placeholder="Cerca"
                aria-label="Cerca"
                role="combobox"
                aria-expanded="true"
                aria-controls="cerca-lista"
                aria-activedescendant={list.length ? `cerca-${sel}` : undefined}
                className="min-w-0 flex-1 bg-transparent py-4 text-[17px] outline-none"
              />
              <button onClick={() => setOpen(false)} className="kbd" tabIndex={-1}>
                Esc
              </button>
            </div>
            <ul id="cerca-lista" role="listbox" aria-label="Risultati" className="max-h-[52vh] overflow-y-auto p-2">
              {list.map((it, i) => (
                <li key={it.to + it.label} id={`cerca-${i}`} role="option" aria-selected={i === sel} onMouseMove={() => sel !== i && setSel(i)} onClick={() => go(it)} className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 ${i === sel ? 'bg-pine text-white' : ''}`}>
                  <it.icon size={18} className="shrink-0" />
                  <span className="min-w-0 flex-1 truncate font-medium">{it.label}</span>
                  <span className={`shrink-0 text-[13px] ${i === sel ? 'text-white/80' : 'text-lead'}`}>{it.kind}</span>
                  {i === sel && <CornerDownLeft size={15} className="shrink-0" />}
                </li>
              ))}
              {!list.length && <li className="px-3 py-6 text-ink-soft">Niente per “{q}”. Prova con una parola sola.</li>}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
