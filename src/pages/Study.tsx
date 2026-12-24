import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Dumbbell, FileText, GraduationCap, Layers } from 'lucide-react'
import { startTransition, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ChapterCover } from '../components/DalCorso'
import { inline } from '../components/Md'
import { LinkDa } from '../components/Ritorna'
import { NonTrovata } from '../components/NonTrovata'
import { corso } from '../corsi/attivo'
import { readingMinutes } from '../lesson/tipi'
import { BlockView } from '../lesson/Blocks'
import { chInk, chVars, medio } from '../lib/palette'
import { readKey, useProgress } from '../lib/progress'
import { useDa } from '../lib/ritorno'

export default function Study() {
  const { n } = useParams()
  const num = Number(n)
  const lesson = corso.lessons[num]
  if (!lesson) return <NonTrovata />
  return <LessonView key={num} num={num} />
}

function LessonView({ num }: { num: number }) {
  const lesson = corso.lessons[num]
  const ch = corso.chapters[num - 1]
  const { p, patch, addXp, played } = useProgress()
  const [cur, setCur] = useState(0)
  const [open, setOpen] = useState(false)
  const [params] = useSearchParams()
  const at = Number(params.get('s') ?? 0)
  const refs = useRef<(HTMLElement | null)[]>([])
  // la prima sezione subito, le altre una alla volta appena il telefono ha un momento libero: così la pagina risponde prima
  const quante = lesson.sections.length
  const [pronte, setPronte] = useState(at || params.get('b') ? quante : 1)
  useEffect(() => {
    if (pronte >= quante) return
    const avanti = () => startTransition(() => setPronte((k) => k + 1))
    if (!('requestIdleCallback' in window)) {
      const id = setTimeout(avanti, 40)
      return () => clearTimeout(id)
    }
    const id = window.requestIdleCallback(avanti, { timeout: 250 })
    return () => window.cancelIdleCallback(id)
  }, [pronte, quante])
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
    if (!at && !params.get('b')) return
    const id = setTimeout(() => {
      const blocco = params.get('b') && document.getElementById(`blocco-${at}-${params.get('b')}`)
      if (blocco) blocco.scrollIntoView({ block: 'center' })
      else refs.current[at]?.scrollIntoView({ block: 'start' })
    }, 200)
    return () => clearTimeout(id)
  }, [at, params])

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
    setPronte(quante)
    // se la sezione non c'era ancora, il tempo di disegnarla
    requestAnimationFrame(() => requestAnimationFrame(() => refs.current[i]?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })))
  }
  const { scrollYProgress } = useScroll()
  const bar = useSpring(scrollYProgress, { stiffness: 200, damping: 40 })
  const next = corso.chapters[num]
  const doneCount = read.filter(Boolean).length
  const { da, torna } = useDa()

  const Index = (
    <ol className="flex flex-col">
      {lesson.sections.map((s, i) => (
        <li key={i}>
          <button onClick={() => go(i)} aria-current={cur === i ? 'true' : undefined} className={`flex w-full items-start gap-2.5 rounded-lg px-2 py-1.5 text-left text-[15px] leading-snug transition hover:bg-white ${cur === i ? 'font-semibold' : 'text-ink-soft'}`}>
            <span className={`mt-[1px] grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border-[1.5px] ${cur === i ? 'border-ink' : 'border-lead'}`} style={{ background: read[i] ? 'var(--accent)' : cur === i ? 'var(--color-yellow)' : '#fff', color: 'var(--on-accent)' }}>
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
      <div className="sticky top-[calc(55px+max(0.625rem,env(safe-area-inset-top)))] z-20 -mx-4 mb-4 border-b border-line bg-white sm:-mx-6 lg:top-0 lg:-mx-10 lg:-mt-8 lg:px-6 xl:hidden">
        <div className="flex items-stretch">
        {da && (
          <button type="button" onClick={torna} className="m-1 mr-0 flex shrink-0 items-center gap-1.5 rounded-lg bg-pine px-3 text-[15px] font-semibold text-white">
            <ArrowLeft size={17} aria-hidden /> <span className="max-[430px]:sr-only">Torna {da.nome}</span><span className="min-[431px]:hidden" aria-hidden>Torna</span>
          </button>
        )}
        <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-11 min-w-0 flex-1 items-center gap-3 px-4 py-2.5 text-left text-[15px] font-semibold sm:px-6">
          <span className="min-w-0 flex-1 truncate">{inline(lesson.sections[cur].title, '', false)}</span>
          <span className="shrink-0 text-ink-soft">
            {cur + 1} di {lesson.sections.length}
          </span>
          <ChevronDown size={18} className={`shrink-0 transition ${open ? 'rotate-180' : ''}`} />
        </button>
        </div>
        <motion.div className="h-1.5 origin-left" style={{ scaleX: bar, background: 'var(--accent)' }} />
        <AnimatePresence>
          {open && (
            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="absolute inset-x-0 top-full overflow-hidden border-b border-line bg-paper">
              <div className="p-3">{Index}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Link to={`/capitolo/${num}`} className="tocco inline-flex items-center gap-1.5 text-[15px] font-semibold text-ink-soft hover:text-ink">
        <ArrowLeft size={17} /> {ch.short}, pagina del capitolo
      </Link>

      <header className="mt-4 grid grid-cols-1 overflow-hidden rounded-(--radius-scheda) md:grid-cols-[minmax(0,1fr)_minmax(260px,36%)]" style={{ background: medio(chInk(num)) }}>
        <div className="relative z-10 p-6 sm:p-9 md:pb-24">
          <h1 className="font-display text-[clamp(36px,6vw,54px)] font-semibold leading-[1.12] [overflow-wrap:anywhere]">
            {ch.title}
          </h1>
          <p className="lettura mt-5 !text-[1.25rem] !leading-[1.6]">{inline(lesson.intro, '', false)}</p>
          <p className="mt-4 text-[15.5px] font-semibold">
            Circa {readingMinutes(lesson)} minuti{doneCount > 0 && `, ${doneCount} ${doneCount === 1 ? 'sezione letta' : 'sezioni lette'} su ${quante}`}
          </p>
        </div>
        <div className="relative h-44 md:h-auto">
          <ChapterCover n={num} basso className="absolute inset-0 h-full w-full" />
        </div>
      </header>

      <div className="mt-4 grid grid-cols-1 gap-x-12 xl:grid-cols-[minmax(0,46rem)_minmax(190px,250px)] xl:justify-between">
        <article className="min-w-0">
          {lesson.sections.slice(0, pronte).map((s, i) => (
            <section key={i} ref={(el) => (refs.current[i] = el)} className="scroll-mt-32 pt-10 xl:scroll-mt-6">
              <h2 className="font-display text-[clamp(26px,3.6vw,38px)] font-semibold leading-[1.12]">
                {inline(s.title, '', false)}
              </h2>
              <div className="lezione-blocchi mt-4">
                {s.blocks.map((b, j) =>
                  b.k === 'algo' ? (
                    <div key={j} id={`blocco-${i}-${j}`}>
                      <BlockView b={b} chapter={num} qui={`/studia/${num}?s=${i}&b=${j}`} />
                    </div>
                  ) : (
                    <BlockView key={j} b={b} chapter={num} />
                  ),
                )}
              </div>
            </section>
          ))}

          <section className="mt-16 rounded-2xl border-[1.5px] border-line p-6 sm:p-8" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>
            <h2 className="font-display text-[clamp(26px,3.6vw,36px)] font-semibold leading-tight">Vediamo cosa ti è rimasto</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              <LinkDa nome="alla lezione" to={`/carte?cap=${num}`} className="btn btn-ink">
                <Layers size={18} /> Carte del capitolo
              </LinkDa>
              <LinkDa nome="alla lezione" to={`/esercizi?cap=${num}`} className="btn">
                <Dumbbell size={18} /> Esercizi
              </LinkDa>
              {corso.scritto?.famiglie.some((f) => f.cap.includes(num)) && (
                <LinkDa nome="alla lezione" to={`/capitolo/${num}#compito`} className="btn">
                  <FileText size={18} /> Esercizi d’esame
                </LinkDa>
              )}
              <LinkDa nome="alla lezione" to={`/libretto/${num}`} className="btn">
                <GraduationCap size={18} /> Prova del libretto
              </LinkDa>
            </div>
          </section>
          {next && (
            <Link to={`/studia/${next.n}`} className="paper mt-8 flex items-center justify-between gap-4 p-5 transition" style={chVars(next.n)}>
              <span>
                <span className="block text-[15px] font-medium text-ink-soft">La prossima lezione</span>
                <span className="block font-display text-2xl font-semibold">{next.title}</span>
              </span>
              <ArrowRight className="shrink-0" />
            </Link>
          )}
        </article>

        <aside className="hidden xl:block" aria-label="Sezioni della lezione">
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
