import { Link } from 'react-router-dom'

/** Per gli indirizzi che non portano a niente, per esempio un capitolo che non esiste. */
export function NonTrovata() {
  return (
    <div className="paper max-w-xl p-6">
      <h1 className="font-display text-[28px] font-semibold">Questa pagina non c’è</h1>
      <p className="mt-2 text-[17px]">L’indirizzo è sbagliato, oppure la pagina è stata spostata.</p>
      <Link to="/" className="btn btn-ink mt-5">Vai alla pagina iniziale</Link>
    </div>
  )
}
