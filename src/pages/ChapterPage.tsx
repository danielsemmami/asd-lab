import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, BookOpen, Check, Dumbbell, Eye, FlaskConical, GraduationCap, Hand, Layers, Puzzle, Star } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { ChapterCover } from '../components/ChapterCover'
import { inline } from '../components/Md'
import { T } from '../components/Tex'
import { chapterAlgos, chapters } from '../content/chapters'
import { LESSONS } from '../content/lessons'
import { directPrereqs, unlocks } from '../content/map'
import { PUZZLES } from '../content/puzzles'
import { gensForChapter } from '../exercises'
import { chInk, chInk2, chOnInk, chVars, medio } from '../lib/palette'
import { chapterMastery } from '../lib/mastery'
import { mastery, readKey, useProgress } from '../lib/progress'
import { Anteprima } from '../viz/Mini'

export const LABS_FOR: Record<number, { id: string; label: string }[]> = {
  3: [
    { id: 'gara', label: 'Gara degli ordinamenti' },
    { id: 'pivot', label: 'Cambia il pivot di QuickSort' },
  ],
  5: [{ id: 'strutture', label: 'Costruisci un albero di ricerca' }],
  6: [{ id: 'strutture', label: 'Costruisci un albero AVL' }],
  7: [{ id: 'hash', label: 'Riempi una tabella hash' }],
  8: [{ id: 'strutture', label: 'Costruisci uno heap' }],
  9: [{ id: 'strutture', label: 'Unisci gli insiemi' }],
  11: [{ id: 'grafi', label: 'Disegna un grafo' }],
  12: [{ id: 'grafi', label: 'Disegna un grafo ed esploralo con BFS e DFS' }],
  13: [{ id: 'grafi', label: 'Disegna un grafo e prova Kruskal e Prim' }],
  14: [{ id: 'grafi', label: 'Disegna un grafo e cerca la strada più corta' }],
}

function Near({ title, ns }: { title: string; ns: number[] }) {
  return (
    <p className="flex flex-wrap items-center gap-1.5">
      {title}
      {ns.map((n) => (
        <Link key={n} to={`/capitolo/${n}`} className="rounded-md border-[1.5px] border-line px-1.5 text-[14px] font-semibold transition" style={{ background: chInk(n), color: chOnInk(n) }}>
          {chapters[n - 1].short}
        </Link>
      ))}
    </p>
  )
}

export default function ChapterPage() {
  const { n } = useParams()
  const num = Number(n)
  const ch = chapters.find((c) => c.n === num)
  const { p } = useProgress()
  if (!ch) return <div className="paper p-6">Capitolo non trovato.</div>
  const algos = chapterAlgos(num)
  const gens = gensForChapter(num)
  const prev = chapters.find((c) => c.n === num - 1)
  const next = chapters.find((c) => c.n === num + 1)
  const avg = chapterMastery(p, num).m
  const lesson = LESSONS[num]
  const read = lesson.sections.map((_, i) => !!p.lette[readKey(num, i)])
  const firstNew = read.indexOf(false)
  const started = read.some(Boolean)
  const labs = LABS_FOR[num] ?? []
  const voto = p.libretto[num]
  const before = directPrereqs(num)
  const after = unlocks(num)

  return (
    <div style={chVars(num)}>
      {/* testata */}
      <header className="overflow-hidden rounded-[18px]" style={{ background: medio(chInk(num)) }}>
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(300px,42%)]">
          <div className="relative z-10 p-6 sm:p-8 md:pb-24">
            <h1 className="font-display text-[clamp(34px,5.4vw,54px)] font-semibold leading-[1.12] [overflow-wrap:anywhere]">
              {num}. {ch.title}
            </h1>
            <p className="mt-3 max-w-[56ch] text-lg">{ch.hook}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link to={`/studia/${num}${started && firstNew > 0 ? `?s=${firstNew}` : ''}`} className="btn btn-ink text-[16px]">
                <BookOpen size={18} /> {started ? (firstNew < 0 ? 'Rileggi la lezione' : 'Continua a leggere') : 'Leggi la lezione'}
              </Link>
              <Link to={`/esercizi?cap=${num}`} className="btn text-[16px]">
                <Dumbbell size={18} /> Prova gli esercizi
              </Link>
              <Link to={`/libretto/${num}`} className="btn text-[16px]">
                <GraduationCap size={18} /> {voto ? `Prova superata con ${voto.lode ? '30 e lode' : voto.v}` : 'Fai la prova'}
              </Link>
            </div>
            <div className="mt-6 max-w-md">
              <p className="flex justify-between text-[14.5px] font-semibold">
                Quanto lo sai <span>{avg}%</span>
              </p>
              <div className="mt-1.5 h-4 overflow-hidden rounded-full border-[1.5px] border-line bg-white" role="progressbar" aria-valuenow={avg} aria-valuemin={0} aria-valuemax={100} aria-label="Quanto sai di questo capitolo">
                <motion.div className="h-full border-line" style={{ background: chInk(num), borderRightWidth: avg ? 2 : 0 }} initial={false} animate={{ width: `${avg}%` }} />
              </div>
            </div>
          </div>
          <div className="relative max-md:h-52">
            <ChapterCover n={num} basso className="absolute inset-0 h-full w-full" />
          </div>
        </div>
      </header>
      <div className="mt-4 flex flex-wrap gap-x-7 gap-y-2 text-[15px] text-ink-soft">
        {before.length > 0 && <Near title="Prima conviene vedere" ns={before} />}
        {after.length > 0 && <Near title="Dopo puoi passare a" ns={after} />}
      </div>

      <section className="mt-10 grid grid-cols-1 gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_300px]" aria-labelledby="lez">
        <div>
          <h2 id="lez" className="font-display text-3xl font-semibold">
            La lezione
          </h2>
          <ol className="mt-3 border-t border-line">
            {lesson.sections.map((s, i) => (
              <li key={i} className="border-b border-rule">
                <Link to={`/studia/${num}?s=${i}`} className="group flex items-center gap-4 py-3 transition hover:bg-white">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-[1.5px] border-line transition group-hover:translate-x-1" style={{ background: read[i] ? 'var(--accent)' : '#fff', color: 'var(--on-accent)' }}>
                    {read[i] && <Check size={15} strokeWidth={3.5} aria-label="letta" />}
                  </span>
                  <span className="min-w-0 flex-1 text-[1.2rem] leading-snug transition group-hover:translate-x-1" style={{ fontFamily: 'var(--font-read)' }}>
                    {inline(s.title, '', false)}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
        <Link to={`/carte?cap=${num}`} className="salta group relative self-start rounded-3xl p-6 lg:mt-[52px]" style={{ background: medio(chInk2(num)) }}>
          <Layers size={30} className="transition " />
          <span className="mt-3 block font-display text-[26px] font-semibold leading-tight">{lesson.cards.length} carte da ricordare</span>
          <span className="mt-1 block text-[16px] leading-snug">Domande brevi su quello che hai letto. Quelle che non ricordi tornano prima delle altre.</span>
        </Link>
      </section>

      {algos.length > 0 && (
        <section className="mt-10" aria-labelledby="anim">
          <h2 id="anim" className="font-display text-3xl font-semibold">
            Da guardare e da rifare
          </h2>
          <div className={'mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 ' + (algos.length === 2 ? '' : 'xl:grid-cols-3')}>
            {algos.map((a) => {
              const st = p.topics[`algo:${a.id}`]
              const pz = PUZZLES.find((x) => x.algo === a.id)
              return (
                <article key={a.id} className={`paper salta flex flex-col p-5 ${algos.length === 1 ? 'md:flex-row md:items-center md:gap-7' : ''} ${algos.length === 1 ? 'sm:col-span-2 xl:col-span-3' : ''}`}>
                  <Link to={`/algoritmo/${a.id}`} tabIndex={-1} aria-hidden className={`mb-4 block overflow-hidden rounded-2xl px-2 py-2 ${algos.length === 1 ? 'md:mb-0 md:w-[380px] md:shrink-0' : ''}`} style={{ background: `color-mix(in srgb, ${medio(chInk(num))} 34%, #fff)` }}>
                    <Anteprima algo={a} />
                  </Link>
                  <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className={`font-display font-semibold leading-tight ${algos.length === 1 ? 'text-3xl' : 'text-xl'}`}>
                      <Link to={`/algoritmo/${a.id}`} className="decoration-[var(--accent)] decoration-4 underline-offset-4 hover:underline">
                        {a.name}
                      </Link>
                    </h3>
                    {a.important && (
                      <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-md bg-yellow px-1.5 py-0.5 text-[12.5px] font-semibold" title="Tra quelli che conviene conoscere bene">
                        <Star size={12} className="fill-ink" /> da sapere
                      </span>
                    )}
                  </div>
                  <p className={`mt-1.5 flex-1 text-ink-soft ${algos.length === 1 ? 'max-w-[62ch] text-[17px]' : 'text-[15px] leading-snug'}`}><T s={a.blurb} /></p>
                  {st && (
                    <p className="mt-2 text-[13.5px] font-medium text-ink-soft">
                      {st.correct} mosse giuste al primo colpo su {st.tries}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Link to={`/algoritmo/${a.id}?vista=prova`} className="btn btn-sm" style={{ ['--btn-bg' as string]: chInk(num), ['--btn-fg' as string]: chOnInk(num) }}>
                      <Hand size={15} /> Prova tu
                    </Link>
                    <Link to={`/algoritmo/${a.id}?vista=guarda`} className="btn btn-sm">
                      <Eye size={15} /> Guarda
                    </Link>
                    {pz && (
                      <Link to={`/arena/pezzi?algo=${pz.id}`} className="btn btn-sm">
                        <Puzzle size={15} /> Ricomponi
                      </Link>
                    )}
                  </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      )}

      {labs.length > 0 && (
        <section className="mt-8 flex flex-wrap gap-3" aria-label="Per sperimentare">
          {labs.map((l) => (
            <Link key={l.label} to={`/laboratorio/${l.id}`} className="btn btn-green max-w-full !whitespace-normal text-left">
              <FlaskConical size={17} className="shrink-0" /> {l.label}
            </Link>
          ))}
        </section>
      )}

      <section className="mt-12" aria-labelledby="tipi">
          <h2 id="tipi" className="font-display text-3xl font-semibold">
            Tipi di esercizio
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {gens.map((g) => {
              const m = mastery(p.topics[g.id])
              return (
                <li key={g.id}>
                  <Link to={`/esercizi?tipo=${g.id}`} className="paper-flat salta block px-3.5 py-3 text-sm">
                    <div className="flex justify-between gap-2 font-medium">
                      <span>{g.name}</span>
                      <span className="flex shrink-0 items-center gap-0.5" role="img" aria-label={`difficoltà ${g.level} su 3`}>
                        {[1, 2, 3].map((k) => (
                          <span key={k} className="h-2.5 w-2.5 rounded-full border-[1.5px] border-line" style={{ background: k <= g.level ? chInk(num) : '#fff' }} />
                        ))}
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper-deep">
                      <div className="h-full rounded-full" style={{ width: `${m}%`, background: chInk(num) }} />
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
      </section>

      <nav className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2" aria-label="Altri capitoli">
        {prev ? (
          <Link to={`/capitolo/${prev.n}`} className="paper salta group flex items-center gap-3 p-4" style={chVars(prev.n)}>
            <ArrowLeft className="transition group-hover:-translate-x-1" />
            <span>
              <span className="block text-xs font-semibold text-lead">Capitolo {prev.n}</span>
              <span className="block font-display text-lg font-semibold">{prev.title}</span>
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={`/capitolo/${next.n}`} className="paper salta group flex items-center justify-end gap-3 p-4 text-right" style={chVars(next.n)}>
            <span>
              <span className="block text-xs font-semibold text-lead">Capitolo {next.n}</span>
              <span className="block font-display text-lg font-semibold">{next.title}</span>
            </span>
            <ArrowRight className="transition group-hover:translate-x-1" />
          </Link>
        )}
      </nav>
    </div>
  )
}
