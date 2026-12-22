import { Component, type ReactNode } from 'react'

/** Se una pagina va in errore mostra un messaggio invece di svuotare tutta l'app. */
export class ErrorBoundary extends Component<{ children: ReactNode; resetKey?: string }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  componentDidUpdate(prev: { resetKey?: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null })
  }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div role="alert" className="paper mx-auto max-w-xl p-6" style={{ ['--shadow' as string]: '#dc2434' }}>
        <h1 className="font-display text-2xl font-black">Questa pagina si è bloccata</h1>
        <p className="mt-2 text-ink-soft">Qualcosa è andato storto mentre la disegnavo. I tuoi progressi sono salvati: ricarica la pagina o torna alla home.</p>
        <pre className="mt-3 overflow-x-auto rounded-lg bg-paper p-2 text-xs">{this.state.error.message}</pre>
        <div className="mt-4 flex gap-2">
          <button onClick={() => window.location.reload()} className="btn btn-ink">
            Ricarica
          </button>
          <a href="#/" className="btn">
            Home
          </a>
        </div>
      </div>
    )
  }
}
