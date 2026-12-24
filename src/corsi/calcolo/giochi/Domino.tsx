import { AnimatePresence, motion } from 'framer-motion'
import { Check, RotateCw, Undo2 } from 'lucide-react'
import { useCallback, useMemo, useRef, useState } from 'react'
import { FormatArt } from '../../../components/DalCorso'
import { GameOver, Intro, TimeBar } from '../../../components/GameKit'
import { M } from '../../../components/Tex'
import { bus, celebrate } from '../../../lib/bus'
import { makeRng } from '../../../lib/rng'
import { catenaLunga, LUNGHEZZE, manoDomino, puntiCatena, type Mano } from './logica'
import { Esito, Testa, useMassimo, useTempo } from './pezzi'

const INK = '#f0b429'
const TEMPO = 240

/** Due numeri e un nome. Girata vuol dire trasposta. */
function Pezzo({ nome, a, b, girata, stretta }: { nome: string; a: number; b: number; girata: boolean; stretta?: boolean }) {
  return (
    <span className={`relative grid grid-cols-2 items-center rounded-[10px] border-[1.5px] border-ink bg-white text-center font-[KaTeX_Main] ${stretta ? 'h-[58px] w-[86px] text-[27px]' : 'h-[72px] w-full text-[32px]'}`}>
      <span>{a}</span>
      <span>{b}</span>
      <span aria-hidden className="absolute inset-y-2.5 left-1/2 border-l-2 border-dotted border-edge" />
      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded bg-ink px-1.5 text-[14px] leading-[19px] text-white"><M>{`${nome}${girata ? '^T' : ''}`}</M></span>
    </span>
  )
}

function Tavolo({ mano, chiudi, avanti, ultima }: { mano: Mano; chiudi: (lunga: number) => void; avanti: () => void; ultima: boolean }) {
  const [gira, setGira] = useState<boolean[]>(() => mano.tessere.map(() => false))
  const [via, setVia] = useState<number[]>([])
  const [no, setNo] = useState<{ i: number; k: number } | null>(null)
  const [dice, setDice] = useState('')
  const [fatto, setFatto] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const t = mano.tessere
  const lato = (i: number): [number, number] => (gira[i] ? [t[i].b, t[i].a] : [t[i].a, t[i].b])
  const coda = via.length ? lato(via[via.length - 1])[1] : mano.r
  const pronta = via.length > 0 && coda === mano.c
  const metti = (i: number) => {
    if (fatto) return
    const [a, b] = lato(i)
    if (a !== coda) {
      setNo({ i, k: Date.now() })
      setDice(b === coda ? `Così non va, serve un ${coda} a sinistra. Prova a girarla.` : `Qui serve un ${coda}, e questa ha ${a} e ${b}.`)
      bus.emit({ type: 'sound', kind: 'ko' })
      return
    }
    setVia([...via, i])
    setDice('')
    bus.emit({ type: 'sound', kind: 'tick' })
  }
  const formula = via.map((i) => `${t[i].nome}${gira[i] ? '^T' : ''}`).join('\\,')
  const chiudiCatena = () => {
    if (!pronta || fatto) return
    setFatto(true)
    chiudi(via.length)
    celebrate(box.current, via.length === mano.migliore ? 1.3 : 0.7)
    bus.emit({ type: 'sound', kind: 'ok' })
  }
  const meglio = useMemo(() => {
    if (!fatto || via.length === mano.migliore) return ''
    let qui = mano.r
    return catenaLunga(t, mano.r, mano.c).map((i) => {
      const giro = t[i].a !== qui
      qui = giro ? t[i].a : t[i].b
      return `${t[i].nome}${giro ? '^T' : ''}`
    }).join('\\,')
  }, [fatto, via.length, mano, t])

  return (
    <div ref={box} className="paper overflow-hidden">
      <div className="bg-(--t-notte) p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <p className="text-[17px]">Il prodotto deve essere <b className="font-display text-[24px] font-semibold"><M>{`${mano.r} \\times ${mano.c}`}</M></b></p>
          <p className="text-[16px]" aria-live="polite">{via.length ? <>Adesso è <b><M>{`${mano.r} \\times ${coda}`}</M></b></> : 'La catena è ancora vuota'}</p>
        </div>
        <ol className="mt-4 flex min-h-[86px] flex-wrap items-center gap-y-5 pt-2" aria-label="Catena">
          <li className="grid h-[58px] w-9 place-items-center rounded-l-[10px] border-[1.5px] border-r-0 border-dashed border-ink/60 font-[KaTeX_Main] text-[25px]" aria-label={`Si parte da ${mano.r}`}>{mano.r}</li>
          <AnimatePresence initial={false}>
            {via.map((i, k) => {
              const [a, b] = lato(i)
              return (
                <motion.li key={i} initial={{ opacity: 0, y: 36, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24 }} transition={{ type: 'spring', stiffness: 420, damping: 30 }} className="relative ml-1.5">
                  <span aria-hidden className="absolute -left-[9px] top-1/2 z-10 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-white" style={{ background: 'var(--color-segno)' }} />
                  <Pezzo nome={t[i].nome} a={a} b={b} girata={gira[i]} stretta />
                  <span className="sr-only">{`${t[i].nome}${gira[i] ? ' trasposta' : ''}, posto ${k + 1}`}</span>
                </motion.li>
              )
            })}
          </AnimatePresence>
          {!pronta && <li aria-hidden className="mx-1.5 min-w-8 flex-1 border-t-[3px] border-dotted border-ink/45 sm:max-w-40" />}
          <li className={`${pronta ? 'ml-1.5' : ''} grid h-[58px] w-9 place-items-center rounded-r-[10px] border-[1.5px] border-l-0 border-dashed font-[KaTeX_Main] text-[25px] ${pronta ? 'border-pine bg-pine text-white' : 'border-ink/60'}`} aria-label={`Si finisce con ${mano.c}`}>{mano.c}</li>
        </ol>
      </div>
      <div className="p-4 sm:p-6">
        {fatto ? (
          <Esito bene={via.length === mano.migliore} titolo={via.length === mano.migliore ? `${via.length} tessere, più lunga non si può` : `${via.length} tessere, si arrivava a ${mano.migliore}`} testo={`Le dimensioni interne sono sparite a due a due e sono rimaste la prima e l’ultima, $${formula}$ è $${mano.r} \\times ${mano.c}$.${meglio ? ` Una catena più lunga era $${meglio}$.` : ''}`} avanti={avanti} ultimo={ultima} />
        ) : (
          <>
            <p className="min-h-[26px] text-[16px]" aria-live="polite">{dice || 'Tocca una tessera per metterla in coda. Più la catena è lunga, più vale.'}</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4">
              {t.map((q, i) => {
                const [a, b] = lato(i)
                const usata = via.includes(i)
                return (
                  <motion.li key={q.nome} animate={no?.i === i ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }} transition={{ duration: 0.35 }} className={`flex items-stretch gap-1.5 ${usata ? 'opacity-25' : ''}`}>
                    <button type="button" disabled={usata} onClick={() => metti(i)} className="min-w-0 flex-1 rounded-[10px] outline-offset-4 transition-transform enabled:hover:-translate-y-0.5 enabled:active:translate-y-0" aria-label={`Metti ${q.nome}${gira[i] ? ' trasposta' : ''}, ${a} per ${b}`}>
                      <motion.span key={String(gira[i])} initial={{ rotateY: 90 }} animate={{ rotateY: 0 }} transition={{ duration: 0.18 }} className="block">
                        <Pezzo nome={q.nome} a={a} b={b} girata={gira[i]} />
                      </motion.span>
                    </button>
                    <button type="button" disabled={usata} onClick={() => { setGira(gira.map((v, k) => (k === i ? !v : v))); setDice('') }} className="grid w-11 shrink-0 place-items-center rounded-[10px] text-ink-soft hover:bg-paper-deep hover:text-ink" aria-label={`Gira ${q.nome}, cioè trasponila`} title="Trasponi">
                      <RotateCw size={19} aria-hidden />
                    </button>
                  </motion.li>
                )
              })}
            </ul>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <button type="button" onClick={chiudiCatena} disabled={!pronta} className="btn btn-ink !px-6 !py-3 text-lg">
                <Check size={18} aria-hidden /> Moltiplica
              </button>
              <button type="button" onClick={() => { setVia(via.slice(0, -1)); setDice('') }} disabled={!via.length} className="btn">
                <Undo2 size={17} aria-hidden /> Togli l’ultima
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function Domino() {
  const [mani, setMani] = useState<Mano[]>([])
  const [voti, setVoti] = useState<{ l: number; m: number }[]>([])
  const [n, setN] = useState(-1)
  const [punti, setPunti] = useState(0)
  const massimo = useMassimo()
  const giocando = n >= 0 && n < LUNGHEZZE.length
  const tempo = useTempo(TEMPO, giocando && voti.length === n, () => setN(LUNGHEZZE.length))
  const via = () => {
    const g = makeRng()
    setMani(LUNGHEZZE.map((_, l) => manoDomino(g, l)))
    setVoti([])
    setPunti(0)
    tempo.ricarica()
    setN(0)
  }
  const chiudi = useCallback((l: number) => {
    const m = mani[n].migliore
    setVoti((v) => [...v, { l, m }])
    setPunti((p) => p + puntiCatena(l, m))
    massimo('dominoCatena', l)
  }, [mani, n, massimo])
  if (n < 0)
    return (
      <Intro title="Domino di matrici" ink={INK} art={<FormatArt id="domino" play />} onStart={via}>
        Due matrici si possono moltiplicare quando le colonne della prima sono quante le righe della seconda. Metti le tessere in fila rispettando questa regola e arriva alle dimensioni richieste. Una tessera girata è la trasposta. Hai quattro minuti per cinque catene.
      </Intro>
    )
  if (!giocando) {
    const extra = voti.length === LUNGHEZZE.length ? Math.round(tempo.resta) : 0
    return <GameOver game="domino" unit="punti" score={punti + extra} onAgain={via} detail={`${voti.length} catene chiuse, la più lunga di ${Math.max(0, ...voti.map((v) => v.l))} tessere.${extra ? ` ${extra} punti vengono dal tempo rimasto.` : ''}`} />
  }
  return (
    <div>
      <Testa titolo="Domino di matrici" quanti={LUNGHEZZE.length} voti={voti.map((v) => v.l / v.m)} punti={punti} nome="Catena" />
      <div className="mb-4"><TimeBar left={tempo.resta} total={TEMPO} ink={INK} /></div>
      <Tavolo key={n} mano={mani[n]} chiudi={chiudi} avanti={() => setN(n + 1)} ultima={n === LUNGHEZZE.length - 1} />
    </div>
  )
}
