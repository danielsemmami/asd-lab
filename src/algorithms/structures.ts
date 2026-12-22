import type { Algorithm, Cell, Tone, View } from '../lib/types'
import { Rec } from './common'

type SOp = { t: 'push' | 'pop'; v?: number }
export function parseSOps(s: string): SOp[] {
  const out: SOp[] = []
  const re = /(push|enqueue|ins|pop|dequeue|del)\s*\(?\s*(-?\d+)?\s*\)?/gi
  let m
  while ((m = re.exec(String(s)))) {
    const w = m[1].toLowerCase()
    if ((w === 'push' || w === 'enqueue' || w === 'ins') && m[2] !== undefined) out.push({ t: 'push', v: Number(m[2]) })
    else if (w === 'pop' || w === 'dequeue' || w === 'del') out.push({ t: 'pop' })
  }
  return out
}

export const stackQueue: Algorithm = {
  id: 'stack-queue',
  name: 'Pile e code',
  chapter: 4,
  important: true,
  blurb: 'LIFO e FIFO su array: pila con top, coda circolare con head e tail.',
  pseudo: (inp) =>
    inp.kind === 'stack'
      ? ['push(x): S[top + 1] = x; top = top + 1     ▷ O(1)', 'pop(): top = top − 1; return S[top + 1]   ▷ O(1)', 'top(): return S[top]', 'isEmpty(): return top == 0']
      : ['enqueue(x): Q[tail] = x; tail = (tail mod n) + 1   ▷ O(1)', 'dequeue(): x = Q[head]; head = (head mod n) + 1; return x', 'isEmpty(): return size == 0', '▷ array circolare: gli indici "girano" con il modulo'],
  fields: [
    { key: 'kind', label: 'Struttura', type: 'select', options: [{ value: 'stack', label: 'Pila (LIFO)' }, { value: 'queue', label: 'Coda circolare (FIFO)' }] },
    { key: 'cap', label: 'Capacità array', type: 'number', min: 3, max: 10 },
    { key: 'ops', label: 'Operazioni (push 3, pop …)', type: 'text' },
  ],
  defaults: { kind: 'queue', cap: 6, ops: 'push 4 push 8 push 15 pop push 16 push 23 pop pop push 42 push 7 push 9' },
  random: (r) => {
    const ops: string[] = []
    let size = 0
    for (let i = 0; i < r.int(8, 12); i++) {
      if (size > 0 && r.next() < 0.35) {
        ops.push('pop')
        size--
      } else if (size < 5) {
        ops.push(`push ${r.int(1, 99)}`)
        size++
      }
    }
    return { kind: r.pick(['stack', 'queue']), cap: 6, ops: ops.join(' ') }
  },
  run({ kind, cap, ops }) {
    const C = Math.max(3, Math.min(10, Number(cap) || 6))
    const arr: (number | null)[] = new Array(C).fill(null)
    const R = new Rec()
    const list = parseSOps(ops)
    let top = 0
    let head = 0
    let tail = 0
    let size = 0
    let asks = 0
    const view = (tn: Record<number, Tone> = {}, out?: number): View => {
      const cells: Cell[] = arr.map((v, i) => ({ id: `s${i}`, v: v ?? '' }))
      const ptr = kind === 'stack' ? (top > 0 ? [{ i: top - 1, label: 'top' }] : []) : head === tail ? [{ i: head, label: 'head/tail' }] : [{ i: head, label: 'head' }, { i: tail, label: 'tail' }]
      return { kind: 'stack', views: [{ kind: 'array', cells, tones: tn, pointers: ptr, showIndex: true }, ...(out !== undefined ? [{ kind: 'text' as const, lines: [`Restituito: ${out}`] }] : [])] }
    }
    R.push(view(), kind === 'stack' ? 'Pila vuota (top = 0).' : 'Coda vuota: head = tail.', 1)
    for (const o of list) {
      if (o.t === 'push') {
        if (kind === 'stack') {
          if (top === C) {
            R.push(view(), `push(${o.v}): pila piena (overflow). Con un array dinamico raddoppieremmo.`, 1)
            continue
          }
          arr[top++] = o.v!
          R.push(view({ [top - 1]: 'done' }), `push(${o.v}): top = ${top}.`, 1, { top })
        } else {
          if (size === C) {
            R.push(view(), `enqueue(${o.v}): coda piena.`, 1)
            continue
          }
          arr[tail] = o.v!
          const at = tail
          tail = (tail + 1) % C
          size++
          R.push(view({ [at]: 'done' }), `enqueue(${o.v}) in posizione ${at + 1}; tail avanza${tail === 0 ? ' e torna all’inizio (circolare)' : ''}.`, 1, { head: head + 1, tail: tail + 1, size })
        }
      } else {
        if ((kind === 'stack' && top === 0) || (kind === 'queue' && size === 0)) {
          R.push(view(), 'Struttura vuota: underflow.', 2)
          continue
        }
        const expected = kind === 'stack' ? arr[top - 1]! : arr[head]!
        const ask = asks++ < 5
        R.push(view({ [kind === 'stack' ? top - 1 : head]: 'active' }), kind === 'stack' ? 'pop()' : 'dequeue()', 2, undefined, ask ? { type: 'number', prompt: kind === 'stack' ? 'Quale valore restituisce pop()?' : 'Quale valore restituisce dequeue()?', answer: expected, hint: kind === 'stack' ? 'LIFO: l’ultimo inserito.' : 'FIFO: il primo inserito ancora presente.' } : undefined)
        if (kind === 'stack') {
          arr[--top] = null
          R.push(view({}, expected), `pop() = ${expected}; top = ${top}.`, 2, { top })
        } else {
          arr[head] = null
          head = (head + 1) % C
          size--
          R.push(view({}, expected), `dequeue() = ${expected}; head avanza.`, 2, { head: head + 1, tail: tail + 1, size })
        }
      }
    }
    return R.frames
  },
  costs: [
    { op: 'push / pop / top (pila)', worst: 'O(1)' },
    { op: 'enqueue / dequeue (coda)', worst: 'O(1)', note: 'array circolare o lista con puntatore alla coda' },
  ],
  explain: `## Pila (LIFO)
Last In, First Out. Con un array statico basta l'indice \`top\`: \`push\` e \`pop\` in \`O(1)\`. Si usa per la ricorsione, la visita DFS iterativa, la valutazione di espressioni.

## Coda (FIFO)
First In, First Out. Con un array **circolare** si tengono \`head\` (prossimo da estrarre) e \`tail\` (prossima posizione libera): gli indici avanzano con il modulo, così non serve spostare elementi. Con una **lista** servono i puntatori a testa e coda.

## Negli esercizi
Di solito ti danno una sequenza di operazioni e devi scrivere lo stato finale o i valori restituiti.`,
}

export const dynArray: Algorithm = {
  id: 'dynamic-array',
  name: 'Array dinamico e analisi ammortizzata',
  chapter: 4,
  blurb: 'Raddoppia quando è pieno, dimezza quando è a ¼: push/pop in O(1) ammortizzato.',
  pseudo: ['function push(x)', '  if size == capacity then', '    alloca un array di dimensione 2 · capacity e copia   ▷ Θ(size)', '  S[size + 1] = x; size = size + 1', 'function pop()', '  size = size − 1', '  if size ≤ capacity / 4 then', '    alloca un array di dimensione capacity / 2 e copia'],
  fields: [{ key: 'ops', label: 'Operazioni (push x, pop)', type: 'text' }],
  defaults: { ops: 'push 1 push 2 push 3 push 4 push 5 push 6 push 7 push 8 push 9 pop pop pop pop pop pop' },
  random: (r) => {
    const ops: string[] = []
    for (let i = 0; i < r.int(7, 10); i++) ops.push(`push ${r.int(1, 99)}`)
    for (let i = 0; i < r.int(3, 7); i++) ops.push('pop')
    return { ops: ops.join(' ') }
  },
  run({ ops }) {
    let cap = 1
    let data: number[] = []
    let total = 0
    let count = 0
    const R = new Rec()
    const view = (tn: Record<number, Tone> = {}): View => ({ kind: 'array', title: `capacità ${cap}`, cells: Array.from({ length: cap }, (_, i) => ({ id: `d${i}`, v: i < data.length ? data[i] : '' })), tones: tn, showIndex: true })
    R.push(view(), 'Array dinamico di capacità 1.', 1)
    let asks = 0
    for (const o of parseSOps(ops)) {
      count++
      if (o.t === 'push') {
        if (data.length === cap) {
          if (asks++ < 3) R.push(view(), `push(${o.v}) su array pieno.`, 2, undefined, { type: 'number', prompt: `Quanti elementi vanno copiati per raddoppiare l'array?`, answer: data.length, hint: 'Tutti quelli presenti.' })
          total += data.length
          cap *= 2
          R.push(view(Object.fromEntries(data.map((_, i) => [i, 'swap' as Tone]))), `Pieno: raddoppio a ${cap} e copio ${data.length} elementi.`, 3)
        }
        data.push(o.v!)
        total += 1
        R.push(view({ [data.length - 1]: 'done' }), `push(${o.v}). Costo totale finora: ${total}, medio ${(total / count).toFixed(2)} per operazione.`, 4, { size: data.length, capacity: cap })
      } else {
        if (!data.length) continue
        data = data.slice(0, -1)
        total += 1
        if (cap > 1 && data.length <= cap / 4) {
          cap = cap / 2
          total += data.length
          R.push(view(), `size ≤ capacità/4: dimezzo a ${cap} (copio ${data.length}).`, 8, { size: data.length, capacity: cap })
        } else R.push(view(), `pop(). Costo medio ${(total / count).toFixed(2)}.`, 6, { size: data.length, capacity: cap })
      }
    }
    R.push(view(), `Costo totale ${total} per ${count} operazioni: medio ${(total / Math.max(1, count)).toFixed(2)} = O(1) ammortizzato.`, 4)
    return R.frames
  },
  costs: [{ op: 'push / pop', worst: 'O(n) singola, O(1) ammortizzato' }],
  explain: `## Raddoppio
Quando l'array è pieno se ne alloca uno **di dimensione doppia** e si copiano gli elementi. Una singola push può costare \`Θ(n)\`, ma dopo una copia di \`n\` elementi servono \`n\` push "economiche" prima della prossima.

## Analisi ammortizzata
Con \`n\` push partendo da capacità 1 le copie costano \`1 + 2 + 4 + … + n/2 < n\`. Totale \`< 3n\` → **\`O(1)\` ammortizzato** per operazione.

## Perché dimezzare a ¼ e non a ½
Se dimezzassi a metà, alternando push e pop sul confine pagherei \`Θ(n)\` a ogni operazione. Con la soglia ¼ dopo un ridimensionamento l'array è pieno a metà: servono \`Θ(n)\` operazioni prima del successivo.`,
}

export const structureAlgorithms = [stackQueue, dynArray]
