import { motion } from 'framer-motion'
import { Check, ClipboardPaste, Copy, Download, FileUp, MoreVertical, PlusSquare, Share, Smartphone, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSearchParams } from 'react-router-dom'
import { QR_MAX, Qr } from '../components/Qr'
import { bus, celebrate } from '../lib/bus'
import { levelFor, useProgress, type Progress } from '../lib/progress'
import { appUrl, device, install, isApp, isLocal, usePwa } from '../lib/pwa'
import { known } from '../lib/ripasso'
import { decode, encode, merge } from '../lib/trasferisci'

const H2 = 'font-display text-[clamp(24px,3.6vw,36px)] font-black'

export default function Phone() {
  const [sp, setSp] = useSearchParams()
  const [incoming, setIncoming] = useState<Progress | null>(null)
  const [bad, setBad] = useState(false)
  const data = sp.get('dati')
  const kind = device()

  const receive = async (text: string) => {
    try {
      setIncoming(await decode(text))
      setBad(false)
    } catch {
      setBad(true)
    }
  }
  useEffect(() => {
    if (data) void receive(data)
  }, [data])

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-[clamp(34px,6.4vw,70px)] font-black leading-[0.93]" style={{ fontStretch: '118%' }}>
        {kind === 'desktop' ? 'Portala sul telefono' : 'ASD Lab come app'}
      </h1>
      {incoming ? (
        <Incoming
          q={incoming}
          onClose={() => {
            setIncoming(null)
            setSp({}, { replace: true })
          }}
        />
      ) : (
        bad && data && <BadCode />
      )}
      {kind === 'desktop' ? <FromDesktop /> : <InstallHere kind={kind} />}
      <Transfer onText={receive} bad={bad && !data} desktop={kind === 'desktop'} />
    </div>
  )
}

const BadCode = () => (
  <p role="alert" className="mt-5 rounded-xl border-2 border-ink bg-red-soft px-4 py-3 font-semibold">
    Questo codice non è completo. Copialo di nuovo per intero, oppure usa il file.
  </p>
)

/* ------------------------------------------------------------ dal computer */
function useCode() {
  const { p } = useProgress()
  const [code, setCode] = useState('')
  useEffect(() => {
    let on = true
    encode(p)
      .then((c) => on && setCode(c))
      .catch(() => {})
    return () => {
      on = false
    }
  }, [p])
  return code
}

function FromDesktop() {
  const { p, level } = useProgress()
  const pwa = usePwa()
  const code = useCode()
  const fits = code.length > 0 && code.length <= QR_MAX
  const [withData, setWithData] = useState(p.xp > 0)
  const both = withData && fits
  const [big, setBig] = useState(false)
  useEffect(() => {
    if (!big) return
    const on = (e: KeyboardEvent) => e.key === 'Escape' && setBig(false)
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [big])
  const label = both ? 'Codice QR con il link all’app e i tuoi progressi' : 'Codice QR con il link all’app'
  const url = both ? `${appUrl()}#/telefono?dati=` : appUrl()
  return (
    <section className="paper mt-8 grid grid-cols-1 overflow-hidden md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]" style={{ ['--shadow' as string]: '#0a6fd6' }}>
      <div className="grid content-center justify-items-center border-ink bg-yellow px-6 py-8 max-md:border-b-2 md:border-r-2">
        <div className="w-full max-w-[330px] rounded-[34px] border-[3px] border-ink bg-ink p-3 pt-7">
          <button onClick={() => setBig(true)} aria-label="Ingrandisci il codice" className="block w-full cursor-zoom-in overflow-hidden rounded-[18px] bg-white p-1.5">
            <Qr url={url} code={both ? code : ''} label={label} />
          </button>
          <div className="mx-auto mt-3 h-1.5 w-24 rounded-full bg-white/40" />
        </div>
        <p className="mt-3 text-[15px] font-semibold">{both ? 'È fitto: toccalo per ingrandirlo.' : 'Toccalo per ingrandirlo.'}</p>
        {big &&
          createPortal(
            <div role="dialog" aria-modal="true" aria-label="Codice QR ingrandito" onClick={() => setBig(false)} className="fixed inset-0 z-[99] grid cursor-zoom-out place-items-center bg-white p-4">
              <div className="w-[min(94vw,88dvh)]">
                <Qr url={url} code={both ? code : ''} label={label} />
              </div>
              <button autoFocus onClick={() => setBig(false)} aria-label="Chiudi" className="btn absolute right-4 top-4">
                <X size={18} />
              </button>
            </div>,
            document.body,
          )}
      </div>
      <div className="flex flex-col justify-center gap-6 p-6 sm:p-9">
        {isLocal() && (
          <p className="rounded-xl border-2 border-ink bg-red-soft px-4 py-3 text-[15.5px] font-semibold leading-snug">Stai usando la copia che gira sul tuo computer, e il telefono non la vede. Il codice funziona quando apri questa pagina dal sito pubblicato.</p>
        )}
        <ol className="flex flex-col gap-4 text-[18px] leading-snug">
          {['Inquadra il codice con la fotocamera del telefono.', 'Nella pagina che si apre tocca Installa.', 'ASD Lab compare tra le tue app, a schermo intero e anche senza connessione.'].map((t, i) => (
            <li key={t} className="grid grid-cols-[38px_minmax(0,1fr)] items-start gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink bg-white font-display text-lg font-black">{i + 1}</span>
              <span className="pt-1.5">{t}</span>
            </li>
          ))}
        </ol>
        {p.xp > 0 && (
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border-2 border-ink bg-paper px-4 py-3 text-[16px] font-semibold">
            <input type="checkbox" checked={both} disabled={!fits} onChange={(e) => setWithData(e.target.checked)} className="mt-1 h-5 w-5 accent-[#1d1b4b]" />
            <span>
              Metti nel codice anche i miei progressi
              <span className="block text-[14.5px] font-medium text-ink-soft">{fits ? `Livello ${level.n}, ${p.xp} XP. Restano nel codice: non passano da nessun server.` : 'Sono troppi per un codice da inquadrare. Usa il file qui sotto.'}</span>
            </span>
          </label>
        )}
        {pwa.can && (
          <p className="text-[16px] text-ink-soft">
            Puoi installarla anche su questo computer.{' '}
            <button onClick={() => void install()} className="btn btn-sm ml-1">
              <Download size={15} /> Installa qui
            </button>
          </p>
        )}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ dal telefono */
function InstallHere({ kind }: { kind: 'android' | 'ios' }) {
  const { can, installed } = usePwa()
  const box = useRef<HTMLDivElement>(null)
  if (installed || isApp())
    return (
      <p className="mt-6 flex items-center gap-3 rounded-2xl border-2 border-ink bg-green-soft px-5 py-4 text-[17px] font-semibold">
        <Check size={24} strokeWidth={3} className="shrink-0" /> {isApp() ? 'La stai usando come app: funziona anche senza connessione.' : 'Installata. Cerca ASD Lab tra le tue app.'}
      </p>
    )
  const steps =
    kind === 'android'
      ? [
          { icon: MoreVertical, t: 'In Chrome apri il menu con i tre puntini, in alto a destra.' },
          { icon: Download, t: 'Tocca Aggiungi a schermata Home, poi Installa.' },
          { icon: Smartphone, t: 'Apri ASD Lab dalla nuova icona.' },
        ]
      : [
          { icon: Share, t: 'In Safari tocca Condividi.' },
          { icon: PlusSquare, t: 'Scegli Aggiungi alla schermata Home.' },
          { icon: Smartphone, t: 'Apri ASD Lab dalla nuova icona.' },
        ]
  return (
    <section ref={box} className="paper mt-6 overflow-hidden" style={{ ['--shadow' as string]: '#ff3d9a' }}>
      <div className="p-5 sm:p-7">
        <p className="text-[17.5px] leading-snug">A schermo intero, con la sua icona e senza connessione: in treno, in aula studio, dove vuoi.</p>
        {can ? (
          <button onClick={async () => (await install()) && celebrate(box.current)} className="btn btn-pink mt-5 w-full !py-3.5 text-[19px]">
            <Download size={21} /> Installa ASD Lab
          </button>
        ) : (
          <ol className="mt-5 flex flex-col gap-3.5">
            {steps.map((s) => (
              <li key={s.t} className="grid grid-cols-[44px_minmax(0,1fr)] items-center gap-3 text-[17px] font-semibold leading-snug">
                <span className="grid h-11 w-11 place-items-center rounded-xl border-2 border-ink bg-yellow">
                  <s.icon size={21} />
                </span>
                {s.t}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}

/* --------------------------------------------------------- unisci e manda */
const summary = (p: Progress): [string, string | number][] => [
  ['Livello', levelFor(p.xp).n],
  ['XP', p.xp],
  ['Esercizi giusti', Object.values(p.topics).reduce((s, t) => s + t.correct, 0)],
  ['Sezioni lette', Object.keys(p.lette).length],
  ['Carte imparate', known(p)],
  ['Voti sul libretto', Object.keys(p.libretto).length],
]

function Incoming({ q, onClose }: { q: Progress; onClose: () => void }) {
  const { p, patch } = useProgress()
  const [done, setDone] = useState(false)
  const box = useRef<HTMLElement>(null)
  const joined = useMemo(() => merge(p, q), [p, q])
  const here = summary(p)
  const there = summary(q)
  const after = summary(joined)
  return (
    <motion.section ref={box} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="paper mt-7 p-5 sm:p-7" style={{ ['--shadow' as string]: '#00a35c' }} aria-labelledby="arrivo">
      <h2 id="arrivo" className={H2}>
        {done ? 'Progressi uniti' : 'Progressi in arrivo'}
      </h2>
      <table className="mt-4 w-full max-w-xl text-[15.5px] sm:text-[16.5px]">
        <thead>
          <tr className="border-b-2 border-ink text-left">
            <th className="py-1.5 font-bold">
              <span className="sr-only">Voce</span>
            </th>
            {(done ? ['Adesso'] : ['Qui', 'In arrivo', 'Insieme']).map((h) => (
              <th key={h} className="py-1.5 pl-3 text-right font-bold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {here.map(([k, v], i) => (
            <tr key={k} className="border-b border-rule">
              <th scope="row" className="py-1.5 text-left font-medium">
                {k}
              </th>
              {!done && <td className="text-right tabular-nums">{v}</td>}
              {!done && <td className="text-right tabular-nums">{there[i][1]}</td>}
              <td className="text-right font-bold tabular-nums">{after[i][1]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {done ? (
        <button onClick={onClose} className="btn btn-ink mt-5">
          <Check size={18} /> Fatto
        </button>
      ) : (
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            autoFocus
            onClick={() => {
              patch((cur) => merge(cur, q))
              setDone(true)
              celebrate(box.current)
              bus.emit({ type: 'sound', kind: 'win' })
            }}
            className="btn btn-green"
          >
            Unisci i progressi
          </button>
          <button onClick={onClose} className="btn">
            Lascia stare
          </button>
        </div>
      )}
    </motion.section>
  )
}

function Transfer({ onText, bad, desktop }: { onText: (t: string) => void; bad: boolean; desktop: boolean }) {
  const { p } = useProgress()
  const code = useCode()
  const [said, setSaid] = useState('')
  const [text, setText] = useState('')
  const file = useRef<HTMLInputElement>(null)
  const name = `asd-lab-${new Date().toISOString().slice(0, 10)}.txt`
  const asFile = () => new File([code], name, { type: 'text/plain' })
  const canShare = !desktop && typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File(['x'], 'x.txt', { type: 'text/plain' })] })
  const save = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(asFile())
    a.download = name
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(a.href), 4000)
    setSaid('File salvato tra i download')
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setSaid('Codice copiato')
    } catch {
      save()
    }
  }
  return (
    <section className="mt-14" aria-labelledby="passa">
      <h2 id="passa" className={H2}>
        Gli stessi progressi su due dispositivi
      </h2>
      <p className="mt-2 max-w-[62ch] text-[17px] text-ink-soft">Non c’è un account: XP, voti e carte restano su questo dispositivo. Quando vuoi allinearli, manda il codice all’altro e uniscili. Non si cancella niente, si tiene il meglio di entrambi.</p>
      <div className="mt-6 grid grid-cols-1 gap-x-10 gap-y-8 border-t-2 border-ink pt-6 md:grid-cols-2">
        <div>
          <h3 className="font-display text-xl font-black">Manda da qui</h3>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {canShare && (
              <button
                disabled={!code || p.xp === 0}
                onClick={() =>
                  navigator
                    .share({ files: [asFile()], title: 'Progressi di ASD Lab' })
                    .then(() => setSaid('Inviato'))
                    .catch(() => {})
                }
                className="btn btn-ink"
              >
                <Share size={17} /> Condividi
              </button>
            )}
            <button disabled={!code || p.xp === 0} onClick={() => void copy()} className="btn">
              <Copy size={17} /> Copia il codice
            </button>
            <button disabled={!code || p.xp === 0} onClick={save} className="btn">
              <Download size={17} /> Salva un file
            </button>
          </div>
          <p role="status" className="mt-3 min-h-6 text-[15.5px] font-semibold text-green-deep">
            {p.xp === 0 ? <span className="text-ink-soft">Qui non c’è ancora niente da mandare.</span> : said}
          </p>
        </div>
        <div>
          <h3 className="font-display text-xl font-black">Ricevi qui</h3>
          <form
            className="mt-3 flex flex-wrap gap-2.5"
            onSubmit={(e) => {
              e.preventDefault()
              onText(text)
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          >
            <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Codice dei progressi" placeholder="Incolla il codice" autoComplete="off" spellCheck={false} className="field min-w-0 flex-1" />
            <button className="btn btn-ink" disabled={!text.trim()}>
              <ClipboardPaste size={17} /> Leggi
            </button>
            <button type="button" onClick={() => file.current?.click()} className="btn">
              <FileUp size={17} /> Apri il file
            </button>
            <input
              ref={file}
              type="file"
              accept=".txt,text/plain"
              className="hidden"
              aria-hidden
              tabIndex={-1}
              onChange={async (e) => {
                const f = e.target.files?.[0]
                e.target.value = ''
                if (f && f.size < 200000) {
                  onText(await f.text())
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }
              }}
            />
          </form>
          {bad && <BadCode />}
        </div>
      </div>
    </section>
  )
}
