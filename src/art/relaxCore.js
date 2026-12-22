// Rilassamento: arte generativa basata sull'operazione di rilassamento dei cammini minimi.
// File in JavaScript puro: viene importato dall'app (React + p5 in modalità istanza)
// e incollato così com'è nel viewer autonomo da scripts/build-art.mjs.
// Nessuna dipendenza oltre a p5.

export const RELAX_DEFAULTS = {
  seed: 20260,
  points: 1100,
  neighbors: 4,
  viscosity: 0.7,
  noiseScale: 0.0032,
  reach: 0.42,
  speed: 1,
  halftone: 5,
  maxSources: 4,
  autoSpawn: true,
  inks: ['#ff8fab', '#1c73b3', '#ffcb3d', '#7bd06a', '#ffa256', '#7550cf', '#2fa898'],
  paper: '#eff9f4',
  ink: '#17362d',
}

// p5 1.x a volte fallisce in Graphics.remove() (elenco elementi non inizializzato):
// in quel caso basta staccare il canvas e lasciare il resto al garbage collector.
function dispose(g) {
  try {
    g.remove()
  } catch {
    if (g.elt && g.elt.parentNode) g.elt.parentNode.removeChild(g.elt)
  }
}

// Coda di priorità minima (heap binario) su coppie [chiave, vertice]
function MinHeap() {
  const k = []
  const v = []
  return {
    get size() {
      return k.length
    },
    push(key, val) {
      k.push(key)
      v.push(val)
      let i = k.length - 1
      while (i > 0) {
        const p = (i - 1) >> 1
        if (k[p] <= k[i]) break
        ;[k[p], k[i]] = [k[i], k[p]]
        ;[v[p], v[i]] = [v[i], v[p]]
        i = p
      }
    },
    pop() {
      const top = v[0]
      const lk = k.pop()
      const lv = v.pop()
      if (k.length) {
        k[0] = lk
        v[0] = lv
        let i = 0
        for (;;) {
          const l = 2 * i + 1
          const r = l + 1
          let m = i
          if (l < k.length && k[l] < k[m]) m = l
          if (r < k.length && k[r] < k[m]) m = r
          if (m === i) break
          ;[k[m], k[i]] = [k[i], k[m]]
          ;[v[m], v[i]] = [v[i], v[m]]
          i = m
        }
      }
      return top
    },
  }
}

/**
 * Crea lo sketch p5 (modalità istanza).
 * hooks: { onSpawn(count), onHover(info | null) } — entrambi facoltativi.
 * Lo sketch espone su `p`: regenerate(params), spawnAt(x, y), setParam(key, value).
 */
export function relaxSketch(initial, hooks) {
  hooks = hooks || {}
  return function (p) {
    let P = Object.assign({}, RELAX_DEFAULTS, initial || {})
    let W = P.width || 900
    let H = P.height || 600
    let xs, ys, adj, grid, gcell, gcols, grows, budget, baseLayer
    let sources = []
    let inkTurn = 0
    let lastInteraction = 0
    let hoverNode = -1
    let reduced = false

    const scale = () => Math.max(0.72, Math.min(W, H) / 900)

    function rnd() {
      return p.random()
    }

    // ------------------------------------------------------------ costruzione
    function build() {
      p.randomSeed(P.seed)
      p.noiseSeed(P.seed)
      const n = Math.max(60, Math.round(P.points * ((W * H) / (1200 * 800))))
      // campionamento stratificato: una cella per punto, posizione libera nella cella
      const cell = Math.sqrt((W * H) / n)
      const cols = Math.ceil(W / cell)
      const rows = Math.ceil(H / cell)
      xs = []
      ys = []
      const m = cell * 0.18
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const x = (c + rnd()) * cell
          const y = (r + rnd()) * cell
          if (x > m && x < W - m && y > m && y < H - m) {
            xs.push(x)
            ys.push(y)
          }
        }
      // griglia spaziale per i vicini e per il puntamento
      gcell = cell
      gcols = cols
      grows = rows
      grid = Array.from({ length: cols * rows }, () => [])
      for (let i = 0; i < xs.length; i++) grid[cellOf(xs[i], ys[i])].push(i)
      // k vicini più prossimi, resi simmetrici; peso = lunghezza × terreno
      const kk = P.neighbors
      const sets = xs.map(() => new Map())
      for (let i = 0; i < xs.length; i++) {
        const cand = []
        const cx = Math.floor(xs[i] / gcell)
        const cy = Math.floor(ys[i] / gcell)
        for (let dy = -2; dy <= 2; dy++)
          for (let dx = -2; dx <= 2; dx++) {
            const gx = cx + dx
            const gy = cy + dy
            if (gx < 0 || gy < 0 || gx >= gcols || gy >= grows) continue
            for (const j of grid[gy * gcols + gx]) if (j !== i) cand.push([Math.hypot(xs[j] - xs[i], ys[j] - ys[i]), j])
          }
        cand.sort((a, b) => a[0] - b[0])
        for (let t = 0; t < Math.min(kk, cand.length); t++) {
          const [d, j] = cand[t]
          const mx = (xs[i] + xs[j]) / 2
          const my = (ys[i] + ys[j]) / 2
          const terrain = 0.35 + P.viscosity * 2.4 * Math.pow(p.noise(mx * P.noiseScale, my * P.noiseScale), 2.2)
          const w = d * terrain
          sets[i].set(j, w)
          sets[j].set(i, w)
        }
      }
      adj = sets.map((s) => Array.from(s.entries()))
      budget = Math.hypot(W, H) * P.reach * (0.6 + P.viscosity * 0.5)
      renderBase()
      sources = []
      inkTurn = 0
      // tre sorgenti iniziali deterministiche
      const starts = 3
      for (let s = 0; s < starts; s++) spawn(Math.floor(rnd() * xs.length), -s * 900)
    }

    function cellOf(x, y) {
      const c = Math.min(gcols - 1, Math.max(0, Math.floor(x / gcell)))
      const r = Math.min(grows - 1, Math.max(0, Math.floor(y / gcell)))
      return r * gcols + c
    }

    function nearest(x, y, maxD) {
      const cx = Math.floor(x / gcell)
      const cy = Math.floor(y / gcell)
      let best = -1
      let bd = maxD
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const gx = cx + dx
          const gy = cy + dy
          if (gx < 0 || gy < 0 || gx >= gcols || gy >= grows) continue
          for (const j of grid[gy * gcols + gx]) {
            const d = Math.hypot(xs[j] - x, ys[j] - y)
            if (d < bd) {
              bd = d
              best = j
            }
          }
        }
      return best
    }

    function renderBase() {
      if (baseLayer) dispose(baseLayer)
      baseLayer = p.createGraphics(W, H)
      baseLayer.pixelDensity(p.pixelDensity())
      const g = baseLayer.drawingContext
      g.clearRect(0, 0, W, H)
      g.strokeStyle = P.ink
      g.globalAlpha = 0.09
      g.lineWidth = Math.max(0.5, 0.7 * scale())
      g.beginPath()
      for (let i = 0; i < adj.length; i++)
        for (const [j] of adj[i])
          if (j > i) {
            g.moveTo(xs[i], ys[i])
            g.lineTo(xs[j], ys[j])
          }
      g.stroke()
      g.globalAlpha = 0.22
      g.fillStyle = P.ink
      g.beginPath()
      const r = Math.max(0.6, 0.9 * scale())
      for (let i = 0; i < xs.length; i++) {
        g.moveTo(xs[i] + r, ys[i])
        g.arc(xs[i], ys[i], r, 0, Math.PI * 2)
      }
      g.fill()
      g.globalAlpha = 1
    }

    // ------------------------------------------------------------ Dijkstra
    function dijkstra(s) {
      const n = xs.length
      const D = new Float64Array(n).fill(Infinity)
      const pred = new Int32Array(n).fill(-1)
      const done = new Uint8Array(n)
      const order = []
      D[s] = 0
      const h = MinHeap()
      h.push(0, s)
      while (h.size) {
        const u = h.pop()
        if (done[u]) continue // elemento obsoleto della coda
        done[u] = 1
        order.push(u)
        for (const [v, w] of adj[u]) {
          const nd = D[u] + w
          if (!done[v] && nd < D[v] && nd <= budget) {
            D[v] = nd // il gesto: rilassamento dell'arco (u, v)
            pred[v] = u
            h.push(nd, v)
          }
        }
      }
      const maxD = order.length ? D[order[order.length - 1]] : 0
      return { D, pred, order, maxD }
    }

    function spawn(node, offsetMs) {
      const ink = P.inks[inkTurn % P.inks.length]
      inkTurn++
      const res = dijkstra(node)
      sources.push({ node, ink, t0: p.millis() + (offsetMs || 0), ...res, layer: null, alpha: 1, fading: false })
      const alive = sources.filter((s) => !s.fading)
      if (alive.length > P.maxSources) alive[0].fading = true
      if (hooks.onSpawn) hooks.onSpawn(sources.length)
    }

    // ------------------------------------------------------------ disegno
    const BUCKETS = 6
    function drawSource(ctx, s, r) {
      const sc = scale()
      const lim = Math.max(1, Math.min(budget, s.maxD))
      // archi dell'albero dei cammini minimi, raggruppati per spessore
      const paths = Array.from({ length: BUCKETS }, () => [])
      for (const v of s.order) {
        const u = s.pred[v]
        if (u < 0) continue
        const du = s.D[u]
        if (du >= r) continue
        const dv = s.D[v]
        const f = Math.min(1, (r - du) / Math.max(1e-6, dv - du))
        const b = Math.min(BUCKETS - 1, Math.max(0, Math.floor((1 - dv / lim) * BUCKETS)))
        paths[b].push(xs[u], ys[u], xs[u] + (xs[v] - xs[u]) * f, ys[u] + (ys[v] - ys[u]) * f)
      }
      ctx.strokeStyle = s.ink
      ctx.lineCap = 'round'
      for (let b = 0; b < BUCKETS; b++) {
        const a = paths[b]
        if (!a.length) continue
        ctx.lineWidth = (0.55 + b * 0.62) * sc
        ctx.beginPath()
        for (let i = 0; i < a.length; i += 4) {
          ctx.moveTo(a[i], a[i + 1])
          ctx.lineTo(a[i + 2], a[i + 3])
        }
        ctx.stroke()
      }
      // retino: diametro funzione della distanza
      if (P.halftone > 0) {
        ctx.fillStyle = s.ink
        ctx.beginPath()
        for (const v of s.order) {
          const d = s.D[v]
          if (d > r) break
          const rad = P.halftone * sc * Math.pow(1 - d / lim, 1.15)
          if (rad < 0.35) continue
          ctx.moveTo(xs[v] + rad, ys[v])
          ctx.arc(xs[v], ys[v], rad, 0, Math.PI * 2)
        }
        ctx.fill()
      }
      // alone dei vertici appena rilassati, dietro al fronte
      const band = lim * 0.05
      if (r < lim + band) {
        ctx.lineWidth = 1.4 * sc
        for (const v of s.order) {
          const d = s.D[v]
          if (d > r) break
          if (d < r - band) continue
          const t = (r - d) / band
          ctx.globalAlpha = (1 - t) * 0.9
          ctx.beginPath()
          ctx.arc(xs[v], ys[v], (3 + t * 7) * sc, 0, Math.PI * 2)
          ctx.stroke()
        }
        ctx.globalAlpha = 1
      }
      // origine
      ctx.fillStyle = s.ink
      ctx.beginPath()
      ctx.arc(xs[s.node], ys[s.node], 7 * sc, 0, Math.PI * 2)
      ctx.fill()
    }

    function bake(s) {
      const g = p.createGraphics(W, H)
      g.pixelDensity(p.pixelDensity())
      const ctx = g.drawingContext
      ctx.clearRect(0, 0, W, H)
      drawSource(ctx, s, Infinity)
      s.layer = g
    }

    function radiusOf(s, now) {
      if (reduced) return Infinity
      const t = (now - s.t0) / 1000
      if (t <= 0) return 0
      return t * P.speed * Math.hypot(W, H) * 0.11
    }

    function drawHoverPath(ctx) {
      if (hoverNode < 0) return
      const now = p.millis()
      for (let k = sources.length - 1; k >= 0; k--) {
        const s = sources[k]
        if (s.fading) continue
        const d = s.D[hoverNode]
        if (!isFinite(d) || d > radiusOf(s, now)) continue
        const sc = scale()
        ctx.globalCompositeOperation = 'source-over'
        ctx.strokeStyle = P.ink
        ctx.lineWidth = 3.2 * sc
        ctx.lineJoin = 'round'
        ctx.beginPath()
        let v = hoverNode
        let hops = 0
        ctx.moveTo(xs[v], ys[v])
        while (s.pred[v] >= 0) {
          v = s.pred[v]
          ctx.lineTo(xs[v], ys[v])
          hops++
        }
        ctx.stroke()
        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.arc(xs[hoverNode], ys[hoverNode], 6 * sc, 0, Math.PI * 2)
        ctx.fill()
        ctx.lineWidth = 2.5 * sc
        ctx.stroke()
        if (hooks.onHover) hooks.onHover({ d: Math.round(d / (10 * sc)), hops, ink: s.ink, x: xs[hoverNode], y: ys[hoverNode] })
        return
      }
      if (hooks.onHover) hooks.onHover(null)
    }

    // ------------------------------------------------------------ ciclo p5
    p.setup = function () {
      const c = p.createCanvas(W, H)
      if (P.parent) c.parent(P.parent)
      p.pixelDensity(Math.min(2, window.devicePixelRatio || 1))
      reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      build()
      lastInteraction = p.millis()
    }

    p.draw = function () {
      const ctx = p.drawingContext
      const now = p.millis()
      p.background(P.paper)
      ctx.globalCompositeOperation = 'source-over'
      ctx.drawImage(baseLayer.elt, 0, 0, W, H)
      ctx.globalCompositeOperation = 'multiply'
      for (const s of sources) {
        if (s.fading) s.alpha -= 0.012
        ctx.globalAlpha = Math.max(0, s.alpha)
        if (s.layer) ctx.drawImage(s.layer.elt, 0, 0, W, H)
        else {
          const r = radiusOf(s, now)
          if (r >= Math.min(budget, s.maxD) * 1.06 + 1) bake(s)
          drawSource(ctx, s, r)
        }
      }
      ctx.globalAlpha = 1
      sources = sources.filter((s) => {
        if (s.alpha > 0) return true
        if (s.layer) dispose(s.layer)
        return false
      })
      drawHoverPath(ctx)
      ctx.globalCompositeOperation = 'source-over'
      // respiro automatico: senza interazioni, una nuova onda ogni tanto
      if (P.autoSpawn && !reduced && now - lastInteraction > 5200) {
        lastInteraction = now
        spawn(Math.floor(p.random() * xs.length), 0)
      }
    }

    function inside() {
      return p.mouseX >= 0 && p.mouseY >= 0 && p.mouseX <= W && p.mouseY <= H
    }

    p.mouseMoved = function () {
      if (!inside()) {
        if (hoverNode !== -1 && hooks.onHover) hooks.onHover(null)
        hoverNode = -1
        return
      }
      hoverNode = nearest(p.mouseX, p.mouseY, 34 * Math.max(0.6, scale()))
      if (hoverNode < 0 && hooks.onHover) hooks.onHover(null)
    }

    p.mousePressed = function () {
      if (!inside()) return
      const v = nearest(p.mouseX, p.mouseY, 80)
      if (v >= 0) {
        lastInteraction = p.millis()
        spawn(v, 0)
      }
    }

    // API esterna
    p.spawnAt = function (x, y) {
      const v = nearest(x, y, 1e9)
      if (v >= 0) spawn(v, 0)
    }
    p.regenerate = function (params) {
      P = Object.assign({}, P, params || {})
      if ((P.width && P.width !== W) || (P.height && P.height !== H)) {
        W = P.width
        H = P.height
        p.resizeCanvas(W, H)
      }
      sources.forEach((s) => s.layer && dispose(s.layer))
      build()
      lastInteraction = p.millis()
    }
    p.setParam = function (key, value) {
      P[key] = value
    }
    p.clearHover = function () {
      hoverNode = -1
    }
  }
}
