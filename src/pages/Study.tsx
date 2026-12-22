import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Dumbbell, GraduationCap, Layers } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ChapterCover } from '../components/ChapterCover'
import { inline } from '../components/Md'
import { chapters } from '../content/chapters'
import { LESSONS, readingMinutes } from '../content/lessons'
import { BlockView } from '../lesson/Blocks'
import { chVars } from '../lib/palette'
import { readKey, useProgress } from '../lib/progress'

export default function Study() {
  const { n } = useParams()
  const num = Number(n)
  const lesson = LESSONS[num]
  if (!lesson) return <div className="paper p-6">Lezione non trovata.</div>
  return <LessonView key={num} num={num} />
}

function LessonView({ num }: { num: number }) {
  const lesson = LESSONS[num]
  const ch = chapters[num - 1]
  const { p, patch, addXp, played } = useProgress()
  const [cur, setCur] = useState(0)
  const [open, setOpen] = useState(false)
  const [params] = useSearchParams()
  const at = Number(params.get('s') ?? 0)
  const refs = useRef<(HTMLElement | null)[]>([])
  const read = lesson.sections.map((_, i) => !!p.lette[readKey(num, i)])
  const readRef = useRef(read)
  readRef.current = read

  const markRead = useCallback(
    (i: number) => {
      if (readRef.current[i]) return
      readRef.current = readRef.current.map((x, j) => x || j === i)
      patch((q) => ({ lette: { ...q.lette, [readKey(num, i)]: Date.now() } }))
      addXp(5)
      played('lettura')
    },
    [num, patch, addXp, played],
  )

  // arrivo da un segnalibro: si apre alla sezione giusta
  useEffect(() => {
    if (!at) return
    const id = setTimeout(() => refs.current[at]?.scrollIntoView({ block: 'start' }), 120)
    return () => clearTimeout(id)
  }, [at])

  // sezione corrente e sezioni lette: basta sapere dove sono i loro bordi
  useEffect(() => {
    const t0 = Date.now()
    let raf = 0
    const look = () => {
      raf = 0
      const line = window.innerHeight * 0.35
      let c = 0
      refs.current.forEach((el, i) => {
        if (!el) return
        const b = el.getBoundingClientRect()
        if (b.top <= line) c = i
        // letta: la fine è passata e la pagina non è appena stata aperta
        if (b.bottom < window.innerHeight * 0.75 && Date.now() - t0 > 4000) markRead(i)
      })
      setCur(c)
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(look)
    }
    window.addEventListener('scroll', on, { passive: true })
    look()
    return () => {
      window.removeEventListener('scroll', on)
      cancelAnimationFrame(raf)
    }
  }, [markRead])

  const go = (i: number) => {
    setOpen(false)
    refs.current[i]?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  }
  const { scrollYProgress } = useScroll()
  const bar = useSpring(scrollYProgress, { stiffness: 200, damping: 40 })
  const next = chapters[num]
  const doneCount = read.filter(Boolean).length

  const Index = (
    <ol className="flex flex-col">
      {lesson.sections.map((s, i) => (
        <li key={i}>
          <button onClick={() => go(i)} aria-current={cur === i ? 'true' : undefined} className={`flex w-full items-start gap-2.5 rounded-lg px-2 py-1.5 text-left text-[15px] leading-snug transition hover:bg-white ${cur === i ? 'font-bold' : 'text-ink-soft'}`}>
            <span className={`mt-[1px] grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border-2 ${cur === i ? 'border-ink' : 'border-lead'}`} style={{ background: read[i] ? 'var(--accent)' : cur === i ? '#ffd60a' : '#fff', color: 'var(--on-accent)' }}>
              {read[i] && <Check size={11} strokeWidth={4} aria-label="letta" />}
            </span>
            <span className="min-w-0">{inline(s.title, '', false)}</span>
          </button>
        </li>
      ))}
    </ol>
  )

  return (
    <div style={chVars(num)}>
      {/* segnalibro del telefono: resta sotto la testata */}
      <div className="sticky top-[57px] z-20 -mx-4 mb-4 border-b-2 border-ink bg-white sm:-mx-6 lg:hidden">
        <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[15px] font-bold sm:px-6">
          <span className="min-w-0 flex-1 truncate">{inline(lesson.sections[cur].title, '', false)}</span>
          <span className="shrink-0 text-ink-soft">
            {cur + 1} di {lesson.sections.length}
          </span>
          <ChevronDown size={18} className={`shrink-0 transition ${open ? 'rotate-180' : ''}`} />
        </button>
        <motion.div className="h-1.5 origin-left" style={{ scaleX: bar, background: 'var(--accent)' }} />
        <AnimatePresence>
          {open && (
            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="absolute inset-x-0 top-full overflow-hidden border-b-2 border-ink bg-paper">
              <div className="p-3">{Index}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Link to={`/capitolo/${num}`} className="inline-flex items-center gap-1.5 text-[15px] font-bold text-ink-soft hover:text-ink">
        <ArrowLeft size={17} /> {ch.short}, pagina del capitolo
      </Link>

      <header className="mt-4 grid grid-cols-1 items-end gap-6 border-b-[3px] border-ink pb-7 md:grid-cols-[minmax(0,1fr)_260px]">
        <div>
          <h1 className="font-display text-[clamp(38px,6vw,74px)] font-black leading-[0.92] [overflow-wrap:anywhere]" style={{ fontStretch: '118%' }}>
            {ch.title}
          </h1>
          <p className="lettura mt-5 !text-[1.25rem] !leading-[1.6]">{inline(lesson.intro, '', false)}</p>
          <p className="mt-4 text-[15.5px] font-semibold text-ink-soft">
            Ci vogliono circa {readingMinutes(lesson)} minuti. Le figure si possono muovere. {doneCount > 0 && `Hai letto ${doneCount} sezioni su ${lesson.sections.length}.`}
          </p>
        </div>
        <div className="relative hidden h-52 overflow-hidden rounded-2xl border-2 border-ink md:block" style={{ background: 'var(--accent-soft)' }}>
          <ChapterCover n={num} className="absolute inset-0 h-full w-full p-4" />
        </div>
      </header>

      <div className="mt-4 grid grid-cols-1 gap-x-12 lg:grid-cols-[minmax(0,46rem)_minmax(190px,250px)] lg:justify-between">
        <article className="min-w-0">
          {lesson.sections.map((s, i) => (
            <section key={i} ref={(el) => (refs.current[i] = el)} className="scroll-mt-32 pt-10 lg:scroll-mt-6">
              <h2 className="font-display text-[clamp(26px,3.6vw,38px)] font-black leading-[1.05]" style={{ fontStretch: '112%' }}>
                {inline(s.title, '', false)}
              </h2>
              <div className="lezione-blocchi mt-4">
                {s.blocks.map((b, j) => (
                  <BlockView key={j} b={b} chapter={num} />
                ))}
              </div>
            </section>
          ))}

          <section className="mt-16 rounded-2xl border-2 border-ink p-6 sm:p-8" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>
            <h2 className="font-display text-[clamp(26px,3.6vw,36px)] font-black leading-tight">Ripassa il capitolo</h2>
            <p className="mt-2 max-w-[52ch] text-[17px] font-semibold">Prova a rispondere alle {lesson.cards.length} carte senza riguardare la lezione, poi passa agli esercizi.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to={`/carte?cap=${num}`} className="btn btn-ink">
                <Layers size={18} /> Carte del capitolo
              </Link>
              <Link to={`/esercizi?cap=${num}`} className="btn">
                <Dumbbell size={18} /> Esercizi
              </Link>
              <Link to={`/libretto/${num}`} className="btn">
                <GraduationCap size={18} /> Prova del libretto
              </Link>
            </div>
          </section>
          {next && (
            <Link to={`/studia/${next.n}`} className="paper mt-8 flex items-center justify-between gap-4 p-5 transition hover:-translate-y-1" style={chVars(next.n)}>
              <span>
                <span className="block text-[15px] font-semibold text-ink-soft">La prossima lezione</span>
                <span className="block font-display text-2xl font-black">{next.title}</span>
              </span>
              <ArrowRight className="shrink-0" />
            </Link>
          )}
        </article>

        <aside className="hidden lg:block" aria-label="Sezioni della lezione">
          <div className="sticky top-6 pt-10">
            <div className="mb-3 h-2 overflow-hidden rounded-full bg-paper-deep">
              <motion.div className="h-full origin-left rounded-full" style={{ scaleX: bar, background: 'var(--accent)' }} />
            </div>
            {Index}
          </div>
        </aside>
      </div>
    </div>
  )
}
