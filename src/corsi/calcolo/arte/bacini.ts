import { makeRng } from '../../../lib/rng'

/*
  Bacini di attrazione del metodo di Newton per p(z) = ∏ (z − r_k).
  Siccome p'/p = Σ 1/(z − r_k), il passo è z − λ / Σ 1/(z − r_k).
  La filosofia della tavola è in arte/BACINI.md.
*/
export type C = [number, number]
export interface Tavola {
  zeri: C[]
  tinte: string[]
  passo: number
  torsione: number
  linee: number
  profondo: number
  zoom: number
  centro: C
}
export const MAX_ZERI = 8
const GIRI = 90

export const INCHIOSTRI: { nome: string; tinte: string[] }[] = [
  { nome: 'Carta nautica', tinte: ['#7dbabb', '#f4c54a', '#cf2a63', '#e9dfc4', '#5a5cab', '#2f8f63', '#ec9b56', '#14758c'] },
  { nome: 'Fondale', tinte: ['#a5d1cb', '#14758c', '#dff0e8', '#46b6ad', '#2460a8', '#c9d8f0', '#0b6970', '#8cc7a4'] },
  { nome: 'Lampone', tinte: ['#f7b3c9', '#cf2a63', '#fbe6d5', '#ec9b56', '#8c1c46', '#f4c54a', '#e3728f', '#a5561a'] },
  { nome: 'Due inchiostri', tinte: ['#f4c54a', '#1a6171', '#f8e3a6', '#30818d', '#fbefc8', '#0f4655', '#ecb12e', '#549fa6'] },
]

/** Zeri distribuiti con il seme: mai troppo vicini, a volte con una simmetria. */
export function daSeme(seme: number): { zeri: C[]; inchiostro: number } {
  const r = makeRng(seme * 7919 + 17)
  const n = r.int(3, 6)
  const inchiostro = r.int(0, INCHIOSTRI.length - 1)
  if (r.next() < 0.3) {
    const giro = r.next() * Math.PI
    const raggio = 0.75 + r.next() * 0.35
    const zeri = Array.from({ length: n }, (_, k): C => [raggio * Math.cos(giro + (2 * Math.PI * k) / n), raggio * Math.sin(giro + (2 * Math.PI * k) / n)])
    if (r.next() < 0.45) zeri.push([0, 0])
    return { zeri, inchiostro }
  }
  const zeri: C[] = []
  for (let k = 0; zeri.length < n && k < 400; k++) {
    const q: C = [(r.next() * 2 - 1) * 1.25, (r.next() * 2 - 1) * 1.25]
    if (zeri.every((z) => Math.hypot(z[0] - q[0], z[1] - q[1]) > 0.55)) zeri.push(q)
  }
  return { zeri, inchiostro }
}

/** Un passo di Newton, rilassato. */
export function passo(z: C, zeri: C[], l: C): C {
  let [a, b] = [0, 0]
  for (const [x, y] of zeri) {
    const [u, v] = [z[0] - x, z[1] - y]
    const q = u * u + v * v
    if (q < 1e-24) return z
    a += u / q
    b -= v / q
  }
  // λ / (a + ib)
  const q = a * a + b * b
  if (q < 1e-24) return [Infinity, Infinity]
  return [z[0] - (l[0] * a + l[1] * b) / q, z[1] - (l[1] * a - l[0] * b) / q]
}
export function strada(da: C, zeri: C[], l: C): { pts: C[]; arriva: number } {
  const pts = [da]
  for (let k = 0; k < GIRI; k++) {
    const z = pts[k]
    const i = zeri.findIndex((r) => Math.hypot(r[0] - z[0], r[1] - z[1]) < 1e-3)
    if (i >= 0) return { pts, arriva: i }
    const n = passo(z, zeri, l)
    if (!Number.isFinite(n[0] + n[1]) || Math.hypot(...n) > 1e4) break
    pts.push(n)
  }
  return { pts, arriva: -1 }
}

const VERT = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`
const FRAG = `#version 300 es
precision highp float;
uniform vec2 lato; uniform vec2 centro; uniform float scala; uniform vec2 l;
uniform int n; uniform vec2 r[${MAX_ZERI}]; uniform vec3 tinta[${MAX_ZERI}];
uniform float linee; uniform float profondo;
out vec4 fuori;
float grana(vec2 q) { return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
// xyz = colore, w = quota continua
vec4 leggi(vec2 px) {
  vec2 z = centro + (px - 0.5 * lato) / min(lato.x, lato.y) * scala;
  float primo = 1e9; float ultimo = 0.0; int chi = -1; int giri = 0;
  for (int k = 0; k < ${GIRI}; k++) {
    vec2 s = vec2(0.0); float vicino = 1e9; int quale = 0;
    for (int i = 0; i < n; i++) {
      vec2 d = z - r[i]; float q = max(dot(d, d), 1e-20);
      if (q < vicino) { vicino = q; quale = i; }
      s += vec2(d.x, -d.y) / q;
    }
    if (vicino < 1e-4) { chi = quale; giri = k; ultimo = vicino; break; }
    primo = vicino;
    float q = max(dot(s, s), 1e-20);
    z -= vec2(l.x * s.x + l.y * s.y, l.y * s.x - l.x * s.y) / q;
  }
  if (chi < 0) return vec4(0.05, 0.2, 0.24, 40.0);
  float f = clamp((log(primo) - log(1e-4)) / max(1e-4, log(primo) - log(max(ultimo, 1e-30))), 0.0, 1.0);
  return vec4(tinta[chi], float(giri) - 1.0 + f);
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, gl_FragCoord.y);
  vec3 c = vec3(0.0);
  for (int a = 0; a < 2; a++) for (int b = 0; b < 2; b++) {
    vec4 v = leggi(px + (vec2(float(a), float(b)) - 0.5) * 0.5);
    float h = max(v.w, 0.0);
    float buio = 1.0 - exp(-h * 0.085 * profondo);
    vec3 fondo = mix(mix(v.rgb, vec3(1.0), 0.34 * exp(-h * 0.5)), vec3(0.04, 0.19, 0.23), buio);
    float w = fwidth(h) + 1e-4;
    float d = abs(fract(h - 0.5) - 0.5) / w;
    float segno = (1.0 - smoothstep(linee * 0.5, linee * 0.5 + 1.0, d)) * smoothstep(0.75, 0.2, w) * step(0.02, linee);
    c += mix(fondo, vec3(0.05, 0.23, 0.27), segno * 0.62);
  }
  c *= 0.25;
  c += (grana(px) - 0.5) * 0.028;
  fuori = vec4(c, 1.0);
}`

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)

export interface Pittore {
  disegna: (t: Tavola) => void
  chiudi: () => void
}
/** Disegna con la scheda grafica, oppure null se non si può. */
export function pittore(c: HTMLCanvasElement): Pittore | null {
  const gl = c.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true })
  if (!gl) return null
  const prog = gl.createProgram()!
  for (const [tipo, testo] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(tipo)!
    gl.shaderSource(s, testo)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null
    gl.attachShader(prog, s)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const a = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(a)
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
  const u = (nome: string) => gl.getUniformLocation(prog, nome)
  const dove = Object.fromEntries(['lato', 'centro', 'scala', 'l', 'n', 'r', 'tinta', 'linee', 'profondo'].map((k) => [k, u(k)]))
  return {
    disegna: (t) => {
      if (gl.isContextLost()) return
      gl.viewport(0, 0, c.width, c.height)
      gl.uniform2f(dove.lato, c.width, c.height)
      gl.uniform2f(dove.centro, ...t.centro)
      gl.uniform1f(dove.scala, 3.4 / t.zoom)
      gl.uniform2f(dove.l, t.passo, t.torsione)
      gl.uniform1i(dove.n, t.zeri.length)
      gl.uniform2fv(dove.r, new Float32Array(Array.from({ length: MAX_ZERI }, (_, i) => t.zeri[i] ?? [0, 0]).flat()))
      gl.uniform3fv(dove.tinta, new Float32Array(Array.from({ length: MAX_ZERI }, (_, i) => rgb(t.tinte[i % t.tinte.length])).flat()))
      gl.uniform1f(dove.linee, t.linee)
      gl.uniform1f(dove.profondo, t.profondo)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    chiudi: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  }
}
/** Senza scheda grafica: stessi conti, un punto ogni quattro. */
export function aMano(c: HTMLCanvasElement, t: Tavola) {
  const g = c.getContext('2d')
  if (!g) return
  const n = 230
  const foglio = document.createElement('canvas')
  foglio.width = foglio.height = n
  const h = foglio.getContext('2d')!
  const d = h.createImageData(n, n)
  const col = t.zeri.map((_, i) => rgb(t.tinte[i % t.tinte.length]))
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      let z: C = [t.centro[0] + ((i + 0.5) / n - 0.5) * (3.4 / t.zoom), t.centro[1] - ((j + 0.5) / n - 0.5) * (3.4 / t.zoom)]
      let chi = -1
      let k = 0
      for (; k < 40 && chi < 0; k++) {
        chi = t.zeri.findIndex((r) => (r[0] - z[0]) ** 2 + (r[1] - z[1]) ** 2 < 1e-4)
        if (chi < 0) z = passo(z, t.zeri, [t.passo, t.torsione])
      }
      const buio = 1 - Math.exp(-k * 0.085 * t.profondo)
      const base = chi < 0 ? [0.05, 0.2, 0.24] : col[chi]
      const o = 4 * (j * n + i)
      ;[0.04, 0.19, 0.23].forEach((s, m) => (d.data[o + m] = 255 * (base[m] * (1 - buio) + s * buio)))
      d.data[o + 3] = 255
    }
  h.putImageData(d, 0, 0)
  g.imageSmoothingEnabled = true
  g.drawImage(foglio, 0, 0, c.width, c.height)
}
