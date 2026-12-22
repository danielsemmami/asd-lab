import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import './index.css'
import { Layout } from './components/Layout'
import { Sync } from './components/Sync'
import { AccountProvider, useAccount } from './lib/account'
import { ProgressProvider } from './lib/progress'
import { startPwa } from './lib/pwa'
import Accesso from './pages/Accesso'
import Home from './pages/Home'

const ChapterPage = lazy(() => import('./pages/ChapterPage'))
const Study = lazy(() => import('./pages/Study'))
const Cards = lazy(() => import('./pages/Cards'))
const Plan = lazy(() => import('./pages/Plan'))
const Phone = lazy(() => import('./pages/Phone'))
const Algorithms = lazy(() => import('./pages/Algorithms'))
const AlgorithmPage = lazy(() => import('./pages/AlgorithmPage'))
const Practice = lazy(() => import('./pages/Practice'))
const Daily = lazy(() => import('./pages/Daily'))
const Exam = lazy(() => import('./pages/Exam'))
const Costs = lazy(() => import('./pages/Costs'))
const Games = lazy(() => import('./pages/Games'))
const Arena = lazy(() => import('./pages/Arena'))
const Libretto = lazy(() => import('./pages/Libretto'))
const Labs = lazy(() => import('./pages/Labs'))
const Art = lazy(() => import('./pages/Art'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Account = lazy(() => import('./pages/Account'))

function Loading() {
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status">
      <div className="flex items-center gap-2 font-display text-lg font-semibold">
        <span className="h-4 w-4 animate-bounce rounded-full bg-pink [animation-delay:-0.2s]" />
        <span className="h-4 w-4 animate-bounce rounded-full bg-blue [animation-delay:-0.1s]" />
        <span className="h-4 w-4 animate-bounce rounded-full bg-yellow" />
        <span className="sr-only">Caricamento</span>
      </div>
    </div>
  )
}

/** Senza account non si passa; cambiando account si riparte da capo con i suoi dati. */
function Cancello({ children }: { children: React.ReactNode }) {
  const { conto } = useAccount()
  if (!conto) return <Accesso />
  return (
    <ProgressProvider key={conto.id} conto={conto.id}>
      <Sync />
      {children}
    </ProgressProvider>
  )
}

startPwa()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <AccountProvider>
        <Cancello>
        <HashRouter>
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="capitolo/:n" element={<ChapterPage />} />
                <Route path="studia/:n" element={<Study />} />
                <Route path="carte" element={<Cards />} />
                <Route path="piano" element={<Plan />} />
                <Route path="telefono" element={<Phone />} />
                <Route path="algoritmi" element={<Algorithms />} />
                <Route path="algoritmo/:id" element={<AlgorithmPage />} />
                <Route path="esercizi" element={<Practice />} />
                <Route path="sfida" element={<Daily />} />
                <Route path="esame" element={<Exam />} />
                <Route path="costi" element={<Costs />} />
                <Route path="arena" element={<Arena />} />
                <Route path="arena/:id" element={<Arena />} />
                <Route path="libretto" element={<Libretto />} />
                <Route path="libretto/:n" element={<Libretto />} />
                <Route path="giochi" element={<Games />} />
                <Route path="giochi/:id" element={<Games />} />
                <Route path="laboratorio" element={<Labs />} />
                <Route path="laboratorio/:id" element={<Labs />} />
                <Route path="arte" element={<Art />} />
                <Route path="account" element={<Account />} />
                <Route path="progressi" element={<Dashboard />} />
                <Route path="*" element={<Home />} />
              </Route>
            </Routes>
          </Suspense>
        </HashRouter>
        </Cancello>
      </AccountProvider>
    </MotionConfig>
  </StrictMode>,
)
