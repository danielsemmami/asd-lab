import qrcode from 'qrcode-generator'
import { useMemo } from 'react'

/** Codice QR come unico tracciato SVG. */
export function Qr({ url, label }: { url: string; label: string }) {
  const { n, d } = useMemo(() => {
    const q = qrcode(0, 'M')
    q.addData(url, 'Byte')
    q.make()
    const n = q.getModuleCount()
    let d = ''
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; ) {
        let w = 0
        while (c + w < n && q.isDark(r, c + w)) w++
        if (w) d += `M${c} ${r}h${w}v1h-${w}z`
        c += w || 1
      }
    return { n, d }
  }, [url])
  return (
    <svg viewBox={`-3 -3 ${n + 6} ${n + 6}`} className="block w-full" shapeRendering="crispEdges" role="img" aria-label={label}>
      <rect x="-3" y="-3" width={n + 6} height={n + 6} fill="#fff" />
      <path d={d} fill="#15213a" />
    </svg>
  )
}
