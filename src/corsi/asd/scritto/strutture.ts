import { distinctInts } from '../../../lib/rng'
import type { Rng } from '../../../lib/types'
import { inord, post, pre } from '../../../scritto/correggi'
import type { Famiglia, Nodo, Passo, Svolgimento } from '../../../scritto/tipi'
import { BST, avlDelete, avlInsert, bf, imbalanceType, predecessor, recomputeHeights, type BNode, type Imb } from '../algorithms/trees'
import { UF } from '../algorithms/unionfind'
import { alto, daBst, elenco, forma, mescola, progetto, riga, vista } from './comune'

/* ================================================= tabelle hash */
interface Op {
  t: 'insert' | 'delete'
  k: number
}
type Sonda = { nome: string; tex: string; h: (k: number, i: number, m: number) => number }
const SONDE: Record<string, Sonda> = {
  quadratica: { nome: 'ispezione quadratica', tex: "h(k, i) = (h'(k) + i^2) \\bmod m", h: (k, i, m) => ((k % m) + i * i) % m },
  lineare: { nome: 'ispezione lineare', tex: "h(k, i) = (h'(k) + i) \\bmod m", h: (k, i, m) => ((k % m) + i) % m },
  tre: { nome: 'ispezione a passi di 3', tex: "h(k, i) = (h'(k) + 3i) \\bmod m", h: (k, i, m) => ((k % m) + 3 * i) % m },
}
/** Esegue le operazioni e dice, per ognuna, in quale casella si è fermata e dopo quante ispezioni. */
export function eseguiHash(ops: Op[], m: number, s: Sonda) {
  const T: (number | 'D' | null)[] = new Array(m).fill(null)
  const L: number[][] = Array.from({ length: m }, () => [])
  const passi = ops.map((o) => {
    let i = 0
    if (o.t === 'insert') {
      while (i < m && typeof T[s.h(o.k, i, m)] === 'number') i++
      if (i < m) T[s.h(o.k, i, m)] = o.k
      L[o.k % m].unshift(o.k)
    } else {
      while (i < m && T[s.h(o.k, i, m)] !== null && T[s.h(o.k, i, m)] !== o.k) i++
      if (i < m && T[s.h(o.k, i, m)] === o.k) T[s.h(o.k, i, m)] = 'D'
      else i = m
      const c = L[o.k % m]
      c.splice(c.indexOf(o.k), 1)
    }
    return { ...o, i, dove: i < m ? s.h(o.k, i, m) : -1, T: [...T] }
  })
  return { passi, T, L }
}
function hash(r: Rng): Svolgimento {
  const m = r.pick([11, 11, 11, 13, 7])
  const s = SONDE[m === 7 ? r.pick(['tre', 'lineare']) : r.pick(['quadratica', 'quadratica', 'quadratica', 'lineare'])]
  const cancella = r.next() < 0.6
  let ops: Op[] = []
  let e!: ReturnType<typeof eseguiHash>
  for (;;) {
    const n = m === 7 ? 4 : r.int(5, 6)
    const chiavi: number[] = []
    while (chiavi.length < n) {
      // spesso una chiave cade dove ce n'è già una, così le collisioni ci sono davvero
      const k = chiavi.length && r.next() < 0.55 ? (r.pick(chiavi) % m) + m * r.int(0, Math.floor(48 / m)) : r.int(2, 50)
      if (k > 1 && !chiavi.includes(k)) chiavi.push(k)
    }
    ops = chiavi.map((k) => ({ t: 'insert' as const, k }))
    if (cancella) {
      const via = r.int(2, n - 2)
      const nuova = (chiavi[via] % m) + m * r.int(0, 4)
      if (nuova < 2 || chiavi.includes(nuova)) continue
      ops = [...ops.slice(0, n - 1), { t: 'delete', k: chiavi[via] }, { t: 'insert', k: nuova }]
      if (via === n - 1) continue
    }
    e = eseguiHash(ops, m, s)
    const giri = e.passi.reduce((t, p) => t + p.i, 0)
    if (e.passi.every((p) => p.dove >= 0) && giri >= 4 && giri <= 16 && e.L.some((x) => x.length > 1)) break
  }
  const occupate = e.T.filter((x) => typeof x === 'number').length
  const conD = e.passi.some((p) => p.t === 'delete')
  const dove = e.passi.map((p) => `- \`${p.t} ${p.k}\`. ${Array.from({ length: p.i + 1 }, (_, i) => `$h(${p.k}, ${i}) = ${s.h(p.k, i, m)}$`).join(', ')}. ${p.t === 'delete' ? `Trovata in ${p.dove}, ci si scrive D.` : p.i ? `Le prime ${p.i === 1 ? 'è occupata' : `${p.i} sono occupate`}, va in **${p.dove}**.` : `Va in **${p.dove}**.`}`.replace('Le prime è', 'La prima è'))
  const ultima: Passo = conD
    ? { k: 'scelta', t: 'Perché nella casella cancellata si scrive D e non la si lascia vuota?', ...mescola(r, ['Perché una ricerca si ferma alla prima casella vuota, e non troverebbe le chiavi messe più avanti', 'Perché quella casella non si può più usare', 'Per ricordare quante chiavi sono state tolte', 'Perché la funzione hash cambia dopo una cancellazione']), punti: 1, perche: 'La ricerca segue la stessa sequenza dell’inserimento e si ferma a una casella vuota. Una D dice di proseguire, e un nuovo inserimento può comunque riusarla.' }
    : { k: 'scelta', t: 'Qual è alla fine il fattore di carico?', ...mescola(r, [`$${occupate}/${m}$`, `$${m}/${occupate}$`, `$${m - occupate}/${m}$`, `$${occupate + 1}/${m}$`]), punti: 1, perche: `Le chiavi in tabella sono ${occupate} e le caselle ${m}, quindi $\\alpha = n/m = ${occupate}/${m}$.` }
  return {
    titolo: 'Una tabella hash, due modi di gestire le collisioni',
    testo: `Considera una tabella hash $T$ di dimensione $m = ${m}$, inizialmente vuota, con $h'(k) = k \\bmod m$. Si eseguono in ordine queste operazioni.\n\n${ops.map((o, i) => `${i + 1}. \`${o.t} ${o.k}\``).join('\n')}\n\nMostra lo stato di $T$ alla fine, prima con **indirizzamento aperto** e ${s.nome} $${s.tex}$, poi con **concatenamento**.`,
    passi: [
      { k: 'celle', t: `Indirizzamento aperto. Per ogni operazione scrivi $h'(k)$ e la casella in cui ci si ferma.`, angolo: 'operazione', colonne: e.passi.map((p) => `${p.t === 'insert' ? 'ins' : 'del'} ${p.k}`), righe: [{ nome: "$h'(k)$", ok: e.passi.map((p) => String(p.k % m)) }, { nome: 'casella', ok: e.passi.map((p) => String(p.dove)) }], punti: 2.5, aiuto: `Si prova $i = 0, 1, 2, \\dots$ finché la casella è libera. ${s === SONDE.quadratica ? 'Lo spostamento è $i^2$, quindi 1, 4, 9 e 16 oltre $h\'(k)$, sempre modulo $m$.' : s === SONDE.tre ? 'Lo spostamento è 3, 6, 9, sempre modulo $m$.' : 'Ci si sposta di una casella alla volta.'}${conD ? ' Una casella con D si può riusare.' : ''}`, perche: `${e.passi.filter((p) => p.i).map((p) => `Per ${p.k} servono ${p.i + 1} tentativi e ci si ferma in ${p.dove}.`).join(' ')}` },
      { k: 'celle', t: 'Scrivi il contenuto finale della tabella. Lascia vuote le caselle libere.', colonne: Array.from({ length: m }, (_, i) => String(i)), righe: [{ nome: '', ok: e.T.map((x) => (x === null ? '' : String(x))) }], tasti: conD ? ['D'] : undefined, punti: 2.5, perche: conD ? (e.T.includes('D') ? 'La casella della chiave cancellata resta segnata con D.' : 'La casella segnata con D è stata riusata dall’ultimo inserimento.') : 'Basta copiare le posizioni trovate prima.' },
      { k: 'liste', t: 'Ora il concatenamento. Scrivi le liste alla fine, dalla testa in poi, separando le chiavi con una virgola. Si inserisce in testa.', ok: e.L.map((x) => x.map(String)), punti: 2, aiuto: "Ogni chiave va nella lista $h'(k)$, e l’ultima arrivata sta davanti.", perche: 'Con l’inserimento in testa l’ultima chiave arrivata è la prima della lista. La cancellazione toglie davvero il nodo, qui non servono segni.' },
      ultima,
    ],
    soluzione: `**Indirizzamento aperto.** Si prova $${s.tex}$ per $i = 0, 1, 2, \\dots$ fino alla prima casella libera.\n\n${dove.join('\n')}\n\nAlla fine\n\n| ${e.T.map((_, i) => i).join(' | ')} |\n|${'---|'.repeat(m)}\n| ${e.T.map((x) => x ?? '/').join(' | ')} |\n\n**Concatenamento.** Ogni chiave va in testa alla lista $h'(k)$.\n\n${e.L.map((x, i) => (x.length ? `- casella ${i}, lista ${elenco(x)}` : '')).filter(Boolean).join('\n')}`,
  }
}

/* ================================================= alberi AVL */
const TIPI: Record<Imb, string> = { SS: 'SS, sinistra e sinistra', DD: 'DD, destra e destra', SD: 'SD, sinistra e poi destra', DS: 'DS, destra e poi sinistra' }
const CURA = (t: Imb, u: number, v: number) => (t === 'SS' ? `una rotazione a destra su ${u}` : t === 'DD' ? `una rotazione a sinistra su ${u}` : t === 'SD' ? `prima una rotazione a sinistra su ${v}, poi a destra su ${u}` : `prima una rotazione a destra su ${v}, poi a sinistra su ${u}`)
const tipoPasso = (r: Rng, t: Imb, u: number, punti: number, perche: string): Passo => ({ k: 'scelta', t: `Che tipo di sbilanciamento ha ${u}?`, ...mescola(r, [TIPI[t], ...(Object.keys(TIPI) as Imb[]).filter((x) => x !== t).map((x) => TIPI[x])]), punti, aiuto: 'La prima lettera dice da che lato di quel nodo l’albero è troppo alto. La seconda guarda, nel figlio da quel lato, quale dei due sottoalberi è più alto.', perche })

interface Passaggio {
  u: number // nodo sbilanciato
  v: number // suo figlio dal lato alto
  tipo: Imb
}
/** Applica un'operazione su un AVL e tiene da parte tutto quello che serve raccontare. */
export function operaAvl(T: BST, o: Op): { grezzo: Nodo; dopo: Nodo; passaggi: Passaggio[]; pred?: number } {
  const copia = (n: BNode | null, p: BNode | null = null): BNode | null => {
    if (!n) return null
    const x: BNode = { ...n, parent: p }
    x.left = copia(n.left, x)
    x.right = copia(n.right, x)
    return x
  }
  // l'albero com'è subito dopo l'operazione, prima di ribilanciare
  const G = new BST()
  G.root = copia(T.root)
  let pred: number | undefined
  if (o.t === 'insert') G.insert(o.k)
  else {
    let v = G.search(o.k)!
    if (v.left && v.right) {
      const u = predecessor(v)!
      pred = u.key
      v.key = u.key
      v = u
    }
    const c = v.right ?? v.left
    if (c) c.parent = v.parent
    if (!v.parent) G.root = c
    else if (v.parent.left === v) v.parent.left = c
    else v.parent.right = c
  }
  const passaggi: Passaggio[] = []
  const su = (tipo: string, dato: unknown) => {
    if (tipo !== 'unbalanced') return
    const n = dato as BNode
    recomputeHeights(T.root)
    passaggi.push({ u: n.key, v: (bf(n) > 0 ? n.left! : n.right!).key, tipo: imbalanceType(n) })
  }
  if (o.t === 'insert') avlInsert(T, o.k, su)
  else avlDelete(T, o.k, su)
  recomputeHeights(T.root)
  return { grezzo: daBst(G.root)!, dopo: daBst(T.root)!, passaggi, pred }
}
export const bilanciato = (n?: Nodo): boolean => !n || (Math.abs(alto(n.s) - alto(n.d)) < 2 && bilanciato(n.s) && bilanciato(n.d))
function avlCasuale(r: Rng, n: number, max: number) {
  const T = new BST()
  for (const k of distinctInts(r, n, 1, max)) avlInsert(T, k)
  recomputeHeights(T.root)
  return T
}
const rotazioni = (p: Passaggio[]) => p.map((x) => `il nodo ${x.u} è sbilanciato di tipo ${x.tipo} e serve ${CURA(x.tipo, x.u, x.v)}`).join('. Poi ')

function avlOperazioni(r: Rng): Svolgimento {
  for (;;) {
    const T = avlCasuale(r, r.int(10, 14), 40)
    const partenza = daBst(T.root)!
    const chiavi = inord(partenza) as number[]
    const prova = (o: Op) => {
      const C = new BST()
      const rico = (n?: Nodo, p: BNode | null = null): BNode | null => {
        if (!n) return null
        const x = C.make(Number(n.k))
        x.parent = p
        x.left = rico(n.s, x)
        x.right = rico(n.d, x)
        return x
      }
      C.root = rico(daBst(T.root)!)
      recomputeHeights(C.root)
      return operaAvl(C, o)
    }
    const ins = r.shuffle(Array.from({ length: 45 }, (_, i) => i + 1).filter((k) => !chiavi.includes(k))).find((k) => prova({ t: 'insert', k }).passaggi.length === 1)
    if (ins === undefined) continue
    const o1: Op = { t: 'insert', k: ins }
    const a = operaAvl(T, o1)
    const del = r.shuffle((inord(a.dopo) as number[]).filter((k) => k !== ins)).find((k) => prova({ t: 'delete', k }).passaggi.length >= 1)
    if (del === undefined) continue
    const o2: Op = { t: 'delete', k: del }
    const b = operaAvl(T, o2)
    const p1 = a.passaggi[0]
    const p2 = b.passaggi[0]
    return {
      titolo: 'Inserire e cancellare in un albero AVL',
      testo: `Sull’albero AVL in figura esegui, in quest’ordine,\n\n1. \`insert ${ins}\`\n2. \`delete ${del}\`\n\nMostra l’albero dopo ogni operazione e indica quali rotazioni servono. Quando si cancella un nodo con due figli, al suo posto va il **predecessore**.`,
      figura: vista(partenza),
      passi: [
        { k: 'numero', t: `Inserisci ${ins} come in un normale albero di ricerca e risali verso la radice. Qual è il primo nodo sbilanciato?`, ok: p1.u, punti: 1, aiuto: `${ins} scende dalla radice e si ferma come foglia. Risalendo, controlla in ogni nodo la differenza fra le altezze dei due sottoalberi. Deve restare al massimo 1.`, perche: `Risalendo da ${ins}, il primo nodo con altezze che differiscono di 2 è ${p1.u}.` },
        tipoPasso(r, p1.tipo, p1.u, 1, `Il lato alto di ${p1.u} porta a ${p1.v}, ed è ${p1.tipo}. Serve ${CURA(p1.tipo, p1.u, p1.v)}.`),
        { k: 'albero', t: `Questo è l’albero appena inserito ${ins}. Ruota i nodi giusti per ribilanciarlo.`, ok: a.dopo, parti: a.grezzo, chiavi: [], ruota: true, punti: 2, aiuto: `Serve ${CURA(p1.tipo, p1.u, p1.v)}.`, perche: `Dopo ${CURA(p1.tipo, p1.u, p1.v)} l’albero è di nuovo un AVL. Con un inserimento basta sempre un solo ribilanciamento.` },
        { k: 'numero', t: `Ora cancella ${del}${b.pred !== undefined ? `, che ha due figli, quindi al suo posto sale il predecessore ${b.pred}` : ''}. Risalendo dal punto in cui è sparito un nodo, qual è il primo sbilanciato?`, ok: p2.u, punti: 1, perche: `Il sottoalbero in cui è sparito il nodo si è abbassato, e il primo a risentirne è ${p2.u}.` },
        tipoPasso(r, p2.tipo, p2.u, 1, `Qui serve ${CURA(p2.tipo, p2.u, p2.v)}. Quando i due sottoalberi del figlio sono alti uguali si tratta come un caso ${p2.tipo[0]}${p2.tipo[0]}.`),
        { k: 'albero', t: `Ribilancia l’albero. ${b.passaggi.length > 1 ? 'Attento, qui non basta un solo intervento.' : 'Con le cancellazioni conviene ricontrollare fino alla radice.'}`, ok: b.dopo, parti: b.grezzo, chiavi: [], ruota: true, punti: 2, aiuto: `In ordine, ${rotazioni(b.passaggi)}.`, perche: `In ordine, ${rotazioni(b.passaggi)}.${b.passaggi.length > 1 ? ' La prima rotazione ha abbassato il sottoalbero e lo sbilanciamento si è spostato più in alto.' : ''}` },
      ],
      soluzione: `**insert ${ins}.** La chiave diventa una foglia. Risalendo, ${rotazioni(a.passaggi)}. Risulta l’albero ${riga(a.dopo)}.\n\n**delete ${del}.** ${b.pred !== undefined ? `Il nodo ha due figli, quindi lo si sostituisce con il predecessore ${b.pred} e si stacca il nodo da cui ${b.pred} è salito.` : 'Il nodo ha al più un figlio, quindi si stacca e basta.'} Risalendo, ${rotazioni(b.passaggi)}. Risulta l’albero ${riga(b.dopo)}.\n\nFra parentesi ci sono i due figli di ogni nodo, e / indica un figlio che manca. In alcune soluzioni il fattore di bilanciamento è scritto con il segno opposto, altezza destra meno sinistra. Il tipo e le rotazioni non cambiano.`,
    }
  }
}
function avlSequenza(r: Rng): Svolgimento {
  for (;;) {
    const chiavi = distinctInts(r, r.int(6, 7), 1, 60)
    const T = new BST()
    const storia = chiavi.map((k) => ({ k, ...operaAvl(T, { t: 'insert', k }) }))
    const con = storia.filter((x) => x.passaggi.length)
    if (con.length < 2 || con.length > 3) continue
    const fine = daBst(T.root)!
    return {
      titolo: 'Un albero AVL da zero',
      testo: `Parti da un albero AVL vuoto e inserisci in ordine le chiavi\n\n**${elenco(chiavi)}**\n\nDisegna l’albero dopo ogni operazione, indicando le rotazioni.`,
      passi: [
        { k: 'numero', t: 'Quale inserimento è il primo a richiedere un ribilanciamento?', ok: con[0].k, punti: 1.5, aiuto: 'Con tre chiavi in fila sullo stesso lato l’albero è già sbilanciato.', perche: `Fino a lì tutte le altezze differiscono al massimo di 1. Con ${con[0].k} il nodo ${con[0].passaggi[0].u} arriva a una differenza di 2.` },
        tipoPasso(r, con[0].passaggi[0].tipo, con[0].passaggi[0].u, 1.5, `Serve ${CURA(con[0].passaggi[0].tipo, con[0].passaggi[0].u, con[0].passaggi[0].v)}.`),
        { k: 'albero', t: 'Costruisci l’albero. Metti le chiavi nell’ordine dato e ruota ogni volta che serve.', ok: fine, chiavi, inOrdine: true, ruota: true, punti: 4, aiuto: `I ribilanciamenti sono ${con.length}. ${con.map((x) => `Dopo ${x.k}, ${CURA(x.passaggi[0].tipo, x.passaggi[0].u, x.passaggi[0].v)}`).join('. ')}.`, perche: con.map((x) => `Dopo ${x.k} serve ${CURA(x.passaggi[0].tipo, x.passaggi[0].u, x.passaggi[0].v)}.`).join(' ') },
        { k: 'numero', t: 'Quanti ribilanciamenti sono serviti in tutto?', ok: con.length, punti: 1, perche: `Sono stati ${con.length}, dopo ${elenco(con.map((x) => x.k))}.` },
      ],
      soluzione: storia.map((x) => `- \`insert ${x.k}\`. ${x.passaggi.length ? `Si sbilancia, ${rotazioni(x.passaggi)}. ` : ''}Albero ${riga(x.dopo)}.`).join('\n') + '\n\nFra parentesi ci sono i due figli di ogni nodo, e / indica un figlio che manca.',
    }
  }
}
function avlCascata(r: Rng): Svolgimento {
  for (let giro = 0; ; giro++) {
    const T = avlCasuale(r, r.int(12, 17), 40)
    const chiavi = r.shuffle(inord(daBst(T.root)) as number[])
    const prima = daBst(T.root)!
    const k = chiavi[0]
    const e = operaAvl(T, { t: 'delete', k })
    if (e.passaggi.length < (giro < 400 ? 2 : 1)) continue
    const [p, s] = e.passaggi
    return {
      titolo: 'Un AVL sbilanciato da una rimozione',
      testo: `L’albero in figura era un AVL, poi è stato rimosso il nodo ${k} e ora non lo è più. Individua i nodi sbilanciati e ribilancia l’albero con le rotazioni, indicando ogni volta il tipo di sbilanciamento.`,
      figura: vista(e.grezzo),
      passi: [
        { k: 'numero', t: 'Qual è il nodo sbilanciato **più in basso**?', ok: p.u, punti: 1.5, aiuto: 'Parti dalle foglie. Per ogni nodo confronta le altezze dei due sottoalberi, contando −1 per quello vuoto.', perche: `Nel nodo ${p.u} le altezze dei due sottoalberi differiscono di 2.` },
        tipoPasso(r, p.tipo, p.u, 1.5, `Serve ${CURA(p.tipo, p.u, p.v)}.`),
        ...(s ? [{ k: 'numero' as const, t: 'Dopo aver sistemato quel nodo, se ne sbilancia un altro più in alto. Quale?', ok: s.u, punti: 1.5, aiuto: 'La rotazione ha abbassato di uno quel sottoalbero. Risali e ricontrolla.', perche: `Il sottoalbero appena sistemato è più basso di prima, e ora si sbilancia ${s.u}, di tipo ${s.tipo}.` }] : []),
        { k: 'albero', t: 'Ruota i nodi fino ad avere di nuovo un AVL.', ok: e.dopo, parti: e.grezzo, chiavi: [], ruota: true, punti: s ? 3.5 : 5, aiuto: `In ordine, ${rotazioni(e.passaggi)}.`, perche: `In ordine, ${rotazioni(e.passaggi)}.` },
      ],
      soluzione: `Si parte dal basso. ${rotazioni(e.passaggi)[0].toUpperCase()}${rotazioni(e.passaggi).slice(1)}.\n\n${s ? 'La prima rotazione abbassa di uno il sottoalbero, e per questo lo sbilanciamento passa a un antenato. Dopo una cancellazione bisogna sempre risalire fino alla radice.\n\n' : ''}Risulta l’albero ${riga(e.dopo)}, dove fra parentesi ci sono i due figli di ogni nodo.\n\nPrima della rimozione l’albero era ${riga(prima)}.`,
    }
  }
}

/* ================================================= ricostruire un albero dalle visite */
function visite(r: Rng): Svolgimento {
  const ricerca = r.next() < 0.6
  for (;;) {
    const n = r.int(8, 10)
    let albero: Nodo
    if (ricerca) {
      const doppi = r.next() < 0.45
      const T = new BST()
      const ch = Array.from({ length: n }, () => r.int(1, doppi ? 7 : 30))
      if (!doppi && new Set(ch).size < n) continue
      ch.forEach((k) => T.insert(k))
      albero = daBst(T.root)!
    } else albero = forma(r, distinctInts(r, n, 1, 20))!
    const [A, B] = [pre(albero) as number[], post(albero) as number[]]
    if (!albero.s || !albero.d || alto(albero) > 4 || albero.s.k === albero.d.k || B.filter((x) => x === albero.d!.k).length > 1 || A.filter((x) => x === albero.d!.k).length > 1) continue
    const sin = pre(albero.s) as number[]
    if (sin.length < 2 || sin.length > n - 3) continue
    const soli = conta1(albero)
    const doppioni = new Set(A).size < n
    const finale: Passo = ricerca
      ? { k: 'scelta', t: 'Che cosa si legge visitandolo in-ordine?', ...mescola(r, ['Le chiavi in ordine crescente', 'Le chiavi in ordine decrescente', 'La stessa sequenza del pre-ordine', 'Prima le foglie e poi i nodi interni']), punti: 1, perche: `In un albero di ricerca l’in-ordine è sempre ordinato. Qui è ${elenco(inord(albero))}. È anche un buon modo per controllare di aver costruito bene l’albero.` }
      : { k: 'scelta', t: 'Con questo pre-ordine e questo post-ordine, l’albero è l’unico possibile?', ...mescola(r, soli ? ['No, un figlio unico può stare a sinistra o a destra', 'Sì, è sempre unico'] : ['Sì, ogni nodo interno ha due figli', 'No, si possono scambiare i sottoalberi']), punti: 1, perche: soli ? 'Pre-ordine e post-ordine non dicono da che parte sta un figlio unico, quindi ci sono più alberi compatibili. Va bene uno qualsiasi.' : 'L’ambiguità nasce solo dai figli unici. Qui non ce ne sono, quindi l’albero è uno solo.' }
    return {
      titolo: ricerca ? 'L’albero di ricerca nascosto in due visite' : 'L’albero nascosto in due visite',
      testo: `Visitando un albero binario${ricerca ? ' di ricerca' : ' (non di ricerca)'} si ottengono queste sequenze.\n\n- pre-ordine **${A.join('  ')}**\n- post-ordine **${B.join('  ')}**\n\nDisegna un albero compatibile con le due visite e spiega come l’hai trovato.${doppioni ? ' Attento, alcune chiavi si ripetono.' : ''}`,
      passi: [
        { k: 'numero', t: 'Qual è la radice?', ok: A[0], punti: 1, perche: `È la prima chiave del pre-ordine e l’ultima del post-ordine, quindi ${A[0]}.` },
        { k: 'fila', t: 'Quali sono i figli della radice? Scrivi prima il sinistro e poi il destro.', ok: [albero.s.k, albero.d.k], punti: 1.5, aiuto: 'Nel pre-ordine subito dopo la radice viene la radice del sottoalbero sinistro. Nel post-ordine subito prima della radice viene quella del destro.', perche: `Il secondo del pre-ordine è ${albero.s.k}, il penultimo del post-ordine è ${albero.d.k}. Sono diversi, quindi la radice ha due figli.` },
        { k: 'fila', t: 'Quali chiavi stanno nel sottoalbero sinistro? Scrivile nell’ordine in cui le incontra il pre-ordine.', ok: sin, punti: 1.5, aiuto: `Nel pre-ordine il sottoalbero sinistro finisce dove comincia il destro, cioè prima di ${albero.d.k}.`, perche: `Nel pre-ordine, fra la radice e ${albero.d.k} ci sono ${elenco(sin)}. Lo stesso ragionamento si ripete dentro ogni sottoalbero.` },
        { k: 'albero', t: 'Costruisci l’albero.', ok: albero, chiavi: [...A].sort((a, b) => a - b), visite: { pre: A, post: B }, ricerca, punti: 3, aiuto: `Il sottoalbero sinistro ha pre-ordine ${elenco(sin)} e post-ordine ${elenco(post(albero.s))}. Ripeti lì dentro gli stessi tre passi.`, perche: `L’albero è ${riga(albero)}, con i due figli di ogni nodo fra parentesi.${soli && !ricerca ? ' Dove c’è un figlio unico andava bene anche dall’altra parte.' : ''}` },
        finale,
      ],
      soluzione: `La radice è ${A[0]}, prima chiave del pre-ordine e ultima del post-ordine. Dopo la radice il pre-ordine passa al figlio sinistro, che è ${albero.s.k}. Prima della radice il post-ordine ha appena finito il figlio destro, che è ${albero.d.k}. Le due chiavi sono diverse, quindi la radice ha due figli.\n\nSi separano le chiavi dei due sottoalberi.\n\n- Sinistro, pre-ordine ${elenco(sin)} e post-ordine ${elenco(post(albero.s))}.\n- Destro, pre-ordine ${elenco(pre(albero.d))} e post-ordine ${elenco(post(albero.d))}.\n\nSu ognuno si ripete lo stesso ragionamento${ricerca ? ', e quando resta un figlio solo è la proprietà di ricerca a dire da che parte va' : ''}. Alla fine si ottiene ${riga(albero)}, dove fra parentesi ci sono i due figli di ogni nodo.`,
    }
  }
}
const conta1 = (n?: Nodo): number => (n ? (!!n.s !== !!n.d ? 1 : 0) + conta1(n.s) + conta1(n.d) : 0)

/* ================================================= union-find */
function insiemi(r: Rng): Svolgimento {
  for (;;) {
    const n = 8
    const u = new UF(n, 'qur')
    const ops: [number, number][] = []
    const stati: { a: number; b: number; A: number; B: number; p: number[]; rango: number[] }[] = []
    while (ops.length < 5) {
      const a = r.int(1, n)
      const b = r.int(1, n)
      const [A, B] = [u.find(a).root, u.find(b).root]
      if (A === B) continue
      u.union(A, B)
      ops.push([a, b])
      stati.push({ a, b, A, B, p: u.parent.slice(1), rango: u.rank.slice(1) })
    }
    const maxR = Math.max(...stati.at(-1)!.rango)
    if (maxR < 2) continue
    const profondo = Array.from({ length: n }, (_, i) => i + 1).reduce((x, y) => (u.find(y).path.length > u.find(x).path.length ? y : x))
    const fine = stati.at(-1)!
    return {
      titolo: 'Insiemi disgiunti con QuickUnion',
      testo: `Una struttura Union-Find contiene all’inizio i singoletti $\\{1\\}, \\{2\\}, \\dots, \\{${n}\\}$. È realizzata con **QuickUnion ed euristica sul rango**, e a parità di rango la radice del secondo insieme diventa figlia di quella del primo. Si eseguono\n\n${ops.map(([a, b], i) => `${i + 1}. \`union(find(${a}), find(${b}))\``).join('\n')}\n\nMostra come cambia la struttura.`,
      passi: [
        { k: 'celle', t: 'Per ogni operazione scrivi le due radici che si uniscono e quella che resta radice.', angolo: 'operazione', colonne: ops.map((_, i) => String(i + 1)), righe: [{ nome: '`find` del primo', ok: stati.map((s) => String(s.A)) }, { nome: '`find` del secondo', ok: stati.map((s) => String(s.B)) }, { nome: 'radice dopo', ok: stati.map((s) => String(s.p[s.A - 1] === s.A ? s.A : s.B)) }], punti: 3, aiuto: 'Resta radice quella di rango maggiore. Se i ranghi sono uguali resta la prima, e il suo rango sale di 1.', perche: 'Attaccare l’albero più basso sotto quello più alto non fa crescere l’altezza. Cresce solo quando i ranghi sono uguali.' },
        { k: 'celle', t: 'Scrivi il padre di ogni elemento alla fine. Una radice è padre di sé stessa.', colonne: Array.from({ length: n }, (_, i) => String(i + 1)), righe: [{ nome: 'padre', ok: fine.p.map(String) }], punti: 3, perche: 'Ogni `union` cambia un solo puntatore, quello della radice che scende.' },
        { k: 'numero', t: `Quanti passaggi da figlio a padre fa \`find(${profondo})\`?`, ok: u.find(profondo).path.length - 1, punti: 1, perche: `Risale lungo ${u.find(profondo).path.join(', ')}.` },
        { k: 'scelta', t: 'Con questa euristica quanto costa al massimo una `find` su $n$ elementi?', ...mescola(r, ['$O(\\log n)$', '$O(1)$', '$O(n)$', '$O(n \\log n)$']), punti: 1, perche: 'Un albero di rango $k$ ha almeno $2^k$ nodi, quindi l’altezza non supera $\\log_2 n$.' },
      ],
      soluzione: `${stati.map((s, i) => `${i + 1}. \`union(find(${s.a}), find(${s.b}))\` unisce le radici ${s.A} e ${s.B}. Resta radice ${s.p[s.A - 1] === s.A ? s.A : s.B}.`).join('\n')}\n\nAlla fine i padri sono\n\n| ${fine.p.map((_, i) => i + 1).join(' | ')} |\n|${'---|'.repeat(n)}\n| ${fine.p.join(' | ')} |\n\nCon l’euristica sul rango un albero di rango $k$ contiene almeno $2^k$ nodi, quindi le \`find\` costano $O(\\log n)$ e le \`union\` fra radici $O(1)$.`,
    }
  }
}
function vincoli(r: Rng): Svolgimento {
  const n = 6
  const u = new UF(n, 'qur')
  const ug: [number, number][] = []
  while (ug.length < 4) {
    const [a, b] = r.sample([1, 2, 3, 4, 5, 6], 2)
    if (ug.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) continue
    ug.push([a, b])
    u.union(u.find(a).root, u.find(b).root)
  }
  const voglio = r.next() < 0.5
  const coppie = [1, 2, 3, 4, 5, 6].flatMap((a) => [1, 2, 3, 4, 5, 6].filter((b) => b > a).map((b) => [a, b] as [number, number]))
  const insieme = (a: number, b: number) => u.find(a).root === u.find(b).root
  const fuori = coppie.filter(([a, b]) => !insieme(a, b))
  const dentro = coppie.filter(([a, b]) => insieme(a, b) && !ug.some(([x, y]) => (x === a && y === b) || (x === b && y === a)))
  const no = !voglio && dentro.length ? [r.pick(dentro), ...(fuori.length ? [r.pick(fuori)] : [])] : r.sample(fuori, Math.min(2, fuori.length))
  const ok = no.every(([a, b]) => !insieme(a, b))
  const gruppi = [1, 2, 3, 4, 5, 6].filter((x) => u.find(x).root === x).length
  const scritti = (a: [number, number][], s: string) => (a.length ? a.map(([x, y]) => `$x_${x} ${s} x_${y}$`).join(', ') : 'nessuno')
  return progetto(r, {
    titolo: 'Uguali, diverse, oppure impossibile',
    testo: `Ci sono $n$ variabili $x_1, \\dots, x_n$ e due liste di vincoli, una di uguaglianze $x_i = x_j$ e una di disuguaglianze $x_i \\ne x_j$, date come coppie di indici. Progetta un algoritmo che dice se si possono soddisfare tutti insieme.\n\nPer esempio $x_1 = x_2$, $x_2 = x_3$ e $x_1 \\ne x_3$ non si possono soddisfare.`,
    idea: { t: 'Quale struttura dati aiuta di più?', opz: ['Union-Find, con un insieme per ogni gruppo di variabili uguali', 'Un max-heap con le variabili ordinate', 'Un albero AVL con gli indici come chiavi', 'Una pila con i vincoli ancora da controllare'], perche: 'L’uguaglianza è transitiva, quindi divide le variabili in gruppi. Union-Find serve a unire gruppi e a chiedere se due elementi stanno insieme.' },
    prove: [
      { k: 'numero', t: `Prova con $n = 6$ e le uguaglianze ${scritti(ug, '=')}. Quanti gruppi restano?`, ok: gruppi, punti: 0, perche: 'Si parte da 6 gruppi, e ogni unione fra gruppi diversi ne toglie uno.' },
      { k: 'scelta', t: `Con le disuguaglianze ${scritti(no, '\\ne')}, si può soddisfare tutto?`, ...mescola(r, ok ? ['Sì', 'No'] : ['No', 'Sì']), punti: 0, perche: ok ? 'Ogni disuguaglianza mette a confronto variabili di gruppi diversi.' : `Almeno una disuguaglianza riguarda due variabili dello stesso gruppo, che quindi devono essere uguali.` },
    ],
    righe: ['function Verifica(Int n, Lista uguali, Lista diverse) → Bool', '  UnionFind UF', '  for i = 1, …, n do', '    [[0]]', '  for each (i, j) ∈ uguali do', '    [[1]]', '  for each (i, j) ∈ diverse do', '    if [[2]] then', '      return false', '  return true'],
    buchi: [['UF.makeSet(i)', 'UF.union(i, i + 1)', 'UF.find(i)'], ['UF.union(UF.find(i), UF.find(j))', 'UF.union(i, j)', 'UF.find(i) = UF.find(j)'], ['UF.find(i) = UF.find(j)', 'UF.find(i) ≠ UF.find(j)', 'i = j']],
    spiega: '`union` vuole due rappresentanti, quindi prima servono le `find`. Le uguaglianze vanno elaborate tutte prima di guardare le disuguaglianze.',
    costi: [{ t: 'Con QuickUnion ed euristica sul rango, $u$ uguaglianze e $d$ disuguaglianze, quanto costa?', opz: ['$O(n + (u + d) \\log n)$', '$O(n \\cdot u \\cdot d)$', '$O(n + u + d)$', '$O(n^2)$'], perche: 'Le `makeSet` costano $\\Theta(n)$ e ogni `find` $O(\\log n)$, quindi in tutto $O(n + (u + d)\\log n)$.' }],
    racconto: 'Le variabili uguali fra loro formano dei gruppi, perché l’uguaglianza è transitiva. Si rappresentano con una struttura Union-Find sugli indici. All’inizio ogni indice è in un insieme a sé. Per ogni vincolo $x_i = x_j$ si uniscono gli insiemi di $i$ e $j$. Alla fine si controllano le disuguaglianze. Se per un vincolo $x_i \\ne x_j$ i due indici sono nello stesso insieme, i vincoli non si possono soddisfare. In caso contrario basta dare a ogni gruppo un valore diverso.',
  })
}

export const famiglieStrutture: Famiglia[] = [
  { id: 'hash', tipo: 2, nome: 'Tabelle hash', cap: [7], algo: 'hash', varianti: [hash] },
  { id: 'avl', tipo: 2, nome: 'Alberi AVL', cap: [6, 5], algo: 'avl', varianti: [avlOperazioni, avlCascata, avlSequenza] },
  { id: 'visite', tipo: 2, nome: 'Albero dalle visite', cap: [5], algo: 'tree-visits', varianti: [visite] },
  { id: 'insiemi', tipo: 2, nome: 'Union-Find', cap: [9], algo: 'union-find', varianti: [insiemi, vincoli] },
]
