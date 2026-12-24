import { Check, Download, MoreVertical, PlusSquare, Share, Smartphone, ToggleRight, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSoloQui } from '../lib/soloQui'
import { Link } from 'react-router-dom'
import { Logo } from '../components/Marchio'
import { Qr } from '../components/Qr'
import { useAccount } from '../lib/account'
import { celebrate } from '../lib/bus'
import { appUrl, device, install, isApp, isLocal, usePwa, type Device } from '../lib/pwa'

export default function Phone() {
  const { conto } = useAccount()
  const kind = device()
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-[clamp(34px,6.4vw,54px)] font-semibold leading-[1.12]">
        Installa l’app
      </h1>
      {kind === 'desktop' ? (
        <>
          <SuQuestoPc />
          <FromDesktop />
        </>
      ) : (
        <>
          <InstallHere kind={kind} />
          {kind === 'android' && !isApp() && <FileAndroid />}
        </>
      )}
      <p className="mt-8 text-[17px] text-ink-soft">
        Entra come <strong className="text-ink">{conto?.nome}</strong> e ritrovi i tuoi progressi. Funziona anche senza connessione.
      </p>
      <IconaVecchia kind={kind} />
    </div>
  )
}

/* ------------------------------------------------- chi l'aveva già installata */
const CAMBIO: Record<Device, string> = {
  android: 'Aprila e poi chiudila. In un giorno o due nome e icona cambiano, e Chrome può chiederti conferma. Per averli subito, disinstallala e installala di nuovo.',
  ios: 'Su iPhone e iPad nome e icona non cambiano da soli. Togli l’app dalla schermata Home e aggiungila di nuovo da Safari.',
  desktop: 'Apri l’app, poi i tre puntini in alto e l’aggiornamento dell’app. Se la voce non c’è, disinstallala e installala di nuovo.',
}
function IconaVecchia({ kind }: { kind: Device }) {
  return (
    <section className="mt-10 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 rounded-(--radius-scheda) border border-line bg-white p-5 sm:p-7" aria-labelledby="icona">
      <Logo size={60} />
      <div>
        <h2 id="icona" className="font-display text-[clamp(21px,3vw,27px)] font-semibold leading-tight">Vedi ancora l’icona vecchia?</h2>
        <p className="mt-2 max-w-[60ch] text-[16.5px] leading-relaxed text-ink-soft">
          {CAMBIO[kind]} I progressi stanno nel tuo account, prima controlla che sia <Link to="/profilo?vista=account" className="link">tutto salvato</Link>.
        </p>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ dal computer */
function SuQuestoPc() {
  const { can, installed } = usePwa()
  return (
    <section className="paper mt-8 p-6 sm:p-9" aria-labelledby="qui">
      <h2 id="qui" className="font-display text-[clamp(24px,3.6vw,34px)] font-semibold leading-tight">
        Su questo computer
      </h2>
      {isApp() || installed ? (
        <p className="mt-3 flex items-center gap-2.5 text-[17px] font-medium">
          <Check size={22} strokeWidth={3} className="shrink-0 text-pine" /> {isApp() ? 'La stai già usando come app.' : 'Installata. Cerca Mathsterclass tra le applicazioni del computer.'}
        </p>
      ) : can ? (
        <>
          <button onClick={() => void install()} className="btn btn-pink mt-5 text-[17px]">
            <Download size={19} /> Installa qui
          </button>
        </>
      ) : (
        <p className="mt-2 max-w-[62ch] text-[17px] leading-relaxed text-ink-soft">
          Con Chrome o Edge apri il menu del browser e scegli <strong className="text-ink">Installa Mathsterclass</strong>.
        </p>
      )}
    </section>
  )
}

/** Il codice grande quanto lo schermo, per inquadrarlo da lontano. */
function CodiceGrande({ label, chiudi }: { label: string; chiudi: () => void }) {
  const finestra = useRef<HTMLDivElement>(null)
  useSoloQui(finestra)
  return createPortal(
    <div ref={finestra} role="dialog" aria-modal="true" aria-label="Codice QR ingrandito" onClick={chiudi} onKeyDown={(e) => e.key === 'Escape' && chiudi()} className="fixed inset-0 z-[99] grid cursor-zoom-out place-items-center bg-white p-4">
      <div className="w-[min(94vw,88dvh)]">
        <Qr url={appUrl()} label={label} />
      </div>
      <button autoFocus onClick={chiudi} aria-label="Chiudi" className="btn absolute right-4 top-4">
        <X size={18} />
      </button>
    </div>,
    document.body,
  )
}

function FromDesktop() {
  const [big, setBig] = useState(false)
  const label = 'Codice QR con il link all’app'
  return (
    <section className="paper mt-6 grid grid-cols-1 overflow-hidden md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="grid content-center justify-items-center border-line bg-sky px-6 py-8 max-md:border-b md:border-r">
        <div className="w-full max-w-[330px] rounded-[34px] border-[1.5px] border-line bg-ink p-3 pt-7">
          <button onClick={() => setBig(true)} aria-label="Ingrandisci il codice" className="block w-full cursor-zoom-in overflow-hidden rounded-(--radius-scheda) bg-white p-1.5">
            <Qr url={appUrl()} label={label} />
          </button>
          <div className="mx-auto mt-3 h-1.5 w-24 rounded-full bg-white/40" />
        </div>
        {big && <CodiceGrande label={label} chiudi={() => setBig(false)} />}
      </div>
      <div className="flex flex-col justify-center gap-6 p-6 sm:p-9">
        <h2 className="font-display text-[clamp(24px,3.6vw,34px)] font-semibold leading-tight">Sul telefono</h2>
        {isLocal() && (
          <p className="rounded-xl border-[1.5px] border-line bg-red-soft px-4 py-3 text-[15.5px] font-medium leading-snug">Stai usando la copia che gira sul tuo computer, e il telefono non la vede. Il codice funziona quando apri questa pagina dal sito pubblicato.</p>
        )}
        <ol className="flex flex-col gap-4 text-[18px] leading-snug">
          {['Inquadra il codice con la fotocamera.', 'Entra con il tuo account.', 'Su Android tocca Installa. Su iPhone apri Condividi e scegli Aggiungi alla schermata Home.'].map((t, i) => (
            <li key={t} className="grid grid-cols-[38px_minmax(0,1fr)] items-start gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full border-[1.5px] border-line bg-white font-display text-lg font-semibold">{i + 1}</span>
              <span className="pt-1.5">{t}</span>
            </li>
          ))}
        </ol>
        <p className="text-[16px] leading-relaxed text-ink-soft">
          Per Android c’è anche il <a href={APK} download className="link">file da installare a mano</a>.
        </p>
      </div>
    </section>
  )
}

/* ------------------------------------------------------ il file per Android */
const APK = './mathsterclass.apk'
function FileAndroid() {
  return (
    <section className="mt-6 rounded-(--radius-scheda) border border-line bg-white p-5 sm:p-7" aria-labelledby="file">
      <h2 id="file" className="font-display text-[clamp(22px,3.2vw,28px)] font-semibold leading-tight">Oppure con un file</h2>
      <p className="mt-2 max-w-[60ch] text-[17px] leading-relaxed">
        La stessa app, fuori dal Play Store. Il telefono ti chiede di permettere le installazioni da questo browser.
      </p>
      <a href={APK} download className="btn mt-4"><Download size={18} aria-hidden /> Scarica per Android</a>
      <p className="mt-3 text-[15.5px] text-ink-soft">Meno di 100 KB, da Android 7 in su.</p>
    </section>
  )
}

/* ------------------------------------------------------------ dal telefono */
function InstallHere({ kind }: { kind: 'android' | 'ios' }) {
  const { can, installed } = usePwa()
  const box = useRef<HTMLDivElement>(null)
  if (installed || isApp())
    return (
      <p className="mt-6 flex items-center gap-3 rounded-2xl border-[1.5px] border-line bg-green-soft px-5 py-4 text-[17px] font-medium">
        <Check size={24} strokeWidth={3} className="shrink-0" /> {isApp() ? 'La stai già usando come app. Funziona anche senza connessione.' : 'Installata. Cerca Mathsterclass tra le tue app.'}
      </p>
    )
  const steps =
    kind === 'android'
      ? [
          { icon: MoreVertical, t: 'In Chrome apri il menu con i tre puntini, in alto a destra.' },
          { icon: Download, t: 'Tocca Aggiungi a schermata Home, poi Installa.' },
          { icon: Smartphone, t: 'Apri Mathsterclass dalla nuova icona.' },
        ]
      : [
          { icon: Share, t: 'In Safari tocca Condividi. Se non lo vedi, è nel menu della pagina.' },
          { icon: PlusSquare, t: 'Scorri e scegli Aggiungi alla schermata Home.' },
          { icon: ToggleRight, t: 'Attiva Apri come app web e tocca Aggiungi.' },
          { icon: Smartphone, t: 'Apri Mathsterclass dalla nuova icona.' },
        ]
  return (
    <section ref={box} className="paper mt-6 overflow-hidden">
      <div className="p-5 sm:p-7">
        {can ? (
          <button onClick={async () => (await install()) && celebrate(box.current)} className="btn btn-pink w-full !py-3.5 text-[19px]">
            <Download size={21} /> Installa Mathsterclass
          </button>
        ) : (
          <ol className="flex flex-col gap-3.5">
            {steps.map((s) => (
              <li key={s.t} className="grid grid-cols-[44px_minmax(0,1fr)] items-center gap-3 text-[17px] font-medium leading-snug">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-green-soft">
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
