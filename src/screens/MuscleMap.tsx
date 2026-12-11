// A small front-and-back body chart with the worked muscles highlighted.

import { MUSCLE_NAMES, MUSCLES, type Muscle } from '../engine/muscles'

type Shape = { m: Muscle | null; el: 'e' | 'r'; a: number[] }
// Front body centred on x = 50, back body on x = 150. e = ellipse [cx, cy, rx, ry], r = rect [x, y, w, h, radius].
const SHAPES: Shape[] = [
  // silhouettes (neutral)
  { m: null, el: 'e', a: [50, 14, 9, 10] },
  { m: null, el: 'e', a: [150, 14, 9, 10] },
  { m: null, el: 'r', a: [21, 40, 8, 48, 4] },
  { m: null, el: 'r', a: [71, 40, 8, 48, 4] },
  { m: null, el: 'r', a: [121, 40, 8, 48, 4] },
  { m: null, el: 'r', a: [171, 40, 8, 48, 4] },
  { m: null, el: 'r', a: [33, 34, 34, 64, 8] },
  { m: null, el: 'r', a: [133, 34, 34, 64, 8] },
  { m: null, el: 'r', a: [34, 96, 15, 98, 6] },
  { m: null, el: 'r', a: [51, 96, 15, 98, 6] },
  { m: null, el: 'r', a: [134, 96, 15, 98, 6] },
  { m: null, el: 'r', a: [151, 96, 15, 98, 6] },
  // front
  { m: 'shoulders', el: 'e', a: [31, 40, 6, 7] },
  { m: 'shoulders', el: 'e', a: [69, 40, 6, 7] },
  { m: 'chest', el: 'e', a: [43, 47, 7, 6] },
  { m: 'chest', el: 'e', a: [57, 47, 7, 6] },
  { m: 'abs', el: 'r', a: [44, 56, 12, 32, 4] },
  { m: 'obliques', el: 'e', a: [38, 72, 3.5, 13] },
  { m: 'obliques', el: 'e', a: [62, 72, 3.5, 13] },
  { m: 'hipFlexors', el: 'e', a: [42, 98, 5, 5] },
  { m: 'hipFlexors', el: 'e', a: [58, 98, 5, 5] },
  { m: 'quads', el: 'e', a: [40, 126, 6, 20] },
  { m: 'quads', el: 'e', a: [60, 126, 6, 20] },
  { m: 'adductors', el: 'e', a: [47, 118, 2.5, 12] },
  { m: 'adductors', el: 'e', a: [53, 118, 2.5, 12] },
  { m: 'shins', el: 'e', a: [41, 168, 3.5, 15] },
  { m: 'shins', el: 'e', a: [59, 168, 3.5, 15] },
  // back
  { m: 'shoulders', el: 'e', a: [131, 40, 6, 7] },
  { m: 'shoulders', el: 'e', a: [169, 40, 6, 7] },
  { m: 'upperBack', el: 'e', a: [150, 54, 14, 13] },
  { m: 'lowerBack', el: 'r', a: [144, 70, 12, 20, 4] },
  { m: 'gluteMed', el: 'e', a: [137, 95, 4, 6] },
  { m: 'gluteMed', el: 'e', a: [163, 95, 4, 6] },
  { m: 'glutes', el: 'e', a: [143, 104, 7, 8] },
  { m: 'glutes', el: 'e', a: [157, 104, 7, 8] },
  { m: 'hamstrings', el: 'e', a: [142, 132, 6, 17] },
  { m: 'hamstrings', el: 'e', a: [158, 132, 6, 17] },
  { m: 'calves', el: 'e', a: [142, 166, 5.5, 13] },
  { m: 'calves', el: 'e', a: [158, 166, 5.5, 13] },
]

const BASE = '#2a4256'
const MUSCLE_BASE = '#35536b'
const MAIN = '#8fe3c8'
const ALSO = '#4f9f8a'
const STRETCH = '#7fb6ff'
const STRETCH_ALSO = '#4d77a6'

export function MuscleMap({ id }: { id: string }) {
  const use = MUSCLES[id]
  if (!use) return null
  const main = new Set(use.main)
  const also = new Set(use.also)
  const fill = (mm: Muscle | null) => {
    if (!mm) return BASE
    if (main.has(mm)) return use.stretch ? STRETCH : MAIN
    if (also.has(mm)) return use.stretch ? STRETCH_ALSO : ALSO
    return MUSCLE_BASE
  }
  const names = (list: Muscle[]) => list.map((x) => MUSCLE_NAMES[x]).join(', ')
  return (
    <div className="muscles">
      <svg viewBox="15 0 170 196" role="img" aria-label={`${use.stretch ? 'Stretches' : 'Works'}: ${names(use.main)}`}>
        {SHAPES.map((s, i) =>
          s.el === 'e' ? (
            <ellipse key={i} cx={s.a[0]} cy={s.a[1]} rx={s.a[2]} ry={s.a[3]} fill={fill(s.m)} />
          ) : (
            <rect key={i} x={s.a[0]} y={s.a[1]} width={s.a[2]} height={s.a[3]} rx={s.a[4]} fill={fill(s.m)} />
          ),
        )}
        <text x={50} y={195} textAnchor="middle" fontSize={9} fill="#a6bccb">front</text>
        <text x={150} y={195} textAnchor="middle" fontSize={9} fill="#a6bccb">back</text>
      </svg>
      <div className="small-print">
        <div>
          <span className={use.stretch ? 'dot stretch' : 'dot work'} /> <strong>{use.stretch ? 'Stretches' : 'Works'}:</strong> {names(use.main)}
        </div>
        {use.also.length > 0 && (
          <div className="muted">
            <span className={use.stretch ? 'dot stretch-also' : 'dot also'} /> Also: {names(use.also)}
          </div>
        )}
      </div>
    </div>
  )
}
