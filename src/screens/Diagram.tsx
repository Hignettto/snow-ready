// Draws an exercise's stick-figure diagram (start → end), or nothing if there is none.

import { DIAGRAMS, type P, type Pose } from '../engine/diagrams'

const NEAR = '#eef5fa'
const FAR = '#6f93ab'
const KB = '#f0c060'
const PROP = '#3a5468'

function Figure({ pose, front, x }: { pose: Pose; front?: boolean; x: number }) {
  const at = (p: P) => [p[0] + x, p[1]] as const
  const line = (a: P, b: P, color: string, w = 4.5) => {
    const [x1, y1] = at(a)
    const [x2, y2] = at(b)
    return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" />
  }
  const legColor2 = front ? NEAR : FAR
  const toe1: P = pose.t1 ?? (front ? [pose.a1[0] - 5, pose.a1[1]] : [pose.a1[0] + 6, pose.a1[1]])
  const toe2: P = pose.t2 ?? (front ? [pose.a2[0] + 5, pose.a2[1]] : [pose.a2[0] + 6, pose.a2[1]])
  const [hx, hy] = at(pose.head)
  return (
    <g>
      {/* behind: far arm and leg */}
      {line(pose.neck, pose.e2, legColor2)}
      {line(pose.e2, pose.w2, legColor2)}
      {line(pose.hip, pose.k2, legColor2)}
      {line(pose.k2, pose.a2, legColor2)}
      {line(pose.a2, toe2, legColor2, 3.5)}
      {/* body */}
      {line(pose.hip, pose.neck, NEAR, 5.5)}
      <circle cx={hx} cy={hy} r={6.5} fill={NEAR} />
      {line(pose.hip, pose.k1, NEAR)}
      {line(pose.k1, pose.a1, NEAR)}
      {line(pose.a1, toe1, NEAR, 3.5)}
      {pose.kb && (
        <g>
          <circle cx={pose.kb[0] + x} cy={pose.kb[1] + 2} r={5} fill={KB} />
          <path d={`M ${pose.kb[0] + x - 3} ${pose.kb[1] - 1} q 3 -6 6 0`} stroke={KB} strokeWidth={2} fill="none" />
        </g>
      )}
      {line(pose.neck, pose.e1, NEAR)}
      {line(pose.e1, pose.w1, NEAR)}
    </g>
  )
}

export function Diagram({ id, compact }: { id: string; compact?: boolean }) {
  const d = DIAGRAMS[id]
  if (!d) return null
  const n = d.frames.length
  const W = n * 100 + (n - 1) * 14
  return (
    <figure className={`diagram ${compact ? 'compact' : ''}`}>
      <svg viewBox={`0 -8 ${W} 100`} role="img" aria-label={`Diagram: ${d.labels.join(', then ')}`}>
        {d.frames.map((pose, i) => {
          const x = i * 114
          return (
            <g key={i}>
              <line x1={x + 2} y1={90.5} x2={x + 98} y2={90.5} stroke={PROP} strokeWidth={2} />
              {d.wall != null && <rect x={x + d.wall} y={-4} width={6} height={94} fill={PROP} />}
              {d.box && <rect x={x + d.box[0]} y={d.box[1]} width={d.box[2]} height={d.box[3]} rx={2} fill={PROP} />}
              {d.chair && (
                <g fill={PROP}>
                  <rect x={x + 8} y={72} width={22} height={4} rx={1.5} />
                  <rect x={x + 8} y={44} width={4} height={46} />
                  <rect x={x + 26} y={74} width={3} height={16} />
                </g>
              )}
              <Figure pose={pose} front={d.front} x={x} />
              {i < n - 1 && <path d={`M ${x + 101} 40 l 10 0 m -4 -4 l 4 4 l -4 4`} stroke="#8fe3c8" strokeWidth={2.5} fill="none" strokeLinecap="round" />}
            </g>
          )
        })}
      </svg>
      {!compact && (
        <figcaption>
          {d.labels.map((l, i) => (
            <span key={i}>
              {n > 1 ? `${i + 1}. ` : ''}
              {l}
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  )
}
