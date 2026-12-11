// Stick-figure diagrams for each exercise: start and end positions, drawn as data.
// Coordinates are in a 100 × 100 box per frame; the floor is at y = 90.
// "1" limbs are nearest the viewer (drawn bright), "2" limbs are behind (drawn dimmer).

export type P = [number, number]

export interface Pose {
  head: P
  neck: P
  hip: P
  e1: P
  w1: P
  e2: P
  w2: P
  k1: P
  a1: P
  k2: P
  a2: P
  t1?: P
  t2?: P
  kb?: P
}

export interface Diagram {
  frames: Pose[]
  labels: string[]
  /** Seen from the front: both legs drawn equally, feet point outwards. */
  front?: boolean
  wall?: number
  box?: [number, number, number, number]
  chair?: boolean
}

const STAND: Pose = {
  head: [50, 13], neck: [50, 22], hip: [50, 50],
  e1: [52, 36], w1: [53, 49], e2: [48, 36], w2: [47, 49],
  k1: [51, 70], a1: [50, 89], k2: [49, 70], a2: [49, 89],
}
const s = (p: Partial<Pose>): Pose => ({ ...STAND, ...p })
const shift = (pose: Pose, dy: number, keep: (keyof Pose)[] = []): Pose =>
  Object.fromEntries(Object.entries(pose).map(([k, v]) => [k, keep.includes(k as keyof Pose) ? v : [v[0], v[1] + dy]])) as unknown as Pose

const MARCH_NEAR = s({ k1: [67, 53], a1: [65, 71], t1: [71, 72], e1: [56, 36], w1: [62, 30], e2: [44, 36], w2: [40, 46] })
const MARCH_FAR = s({ k2: [66, 54], a2: [64, 72], t2: [70, 73], e1: [44, 36], w1: [40, 46], e2: [56, 36], w2: [62, 30] })
const SQUAT: Pose = { head: [55, 37], neck: [52, 45], hip: [40, 70], e1: [60, 54], w1: [66, 46], e2: [58, 55], w2: [64, 47], k1: [60, 70], a1: [52, 89], k2: [58, 71], a2: [51, 89] }
const QUADRUPED: Pose = { head: [79, 61], neck: [71, 64], hip: [38, 64], e1: [71, 77], w1: [71, 89], e2: [69, 77], w2: [69, 89], k1: [38, 89], a1: [20, 89], t1: [17, 89], k2: [36, 89], a2: [18, 89], t2: [15, 89] }
const CALF: Pose = { head: [74, 30], neck: [68, 37], hip: [48, 58], e1: [78, 40], w1: [86, 34], e2: [77, 41], w2: [86, 36], k1: [35, 73], a1: [22, 89], k2: [62, 72], a2: [60, 89] }
const WIDE: Pose = { head: [50, 13], neck: [50, 22], hip: [50, 50], e1: [42, 36], w1: [50, 32], e2: [58, 36], w2: [50, 32], k1: [41, 70], a1: [32, 89], k2: [59, 70], a2: [68, 89] }
const BRIDGE_DOWN: Pose = { head: [82, 82], neck: [73, 85], hip: [47, 85], e1: [63, 88], w1: [53, 89], e2: [63, 88], w2: [53, 89], k1: [34, 68], a1: [41, 88], k2: [33, 69], a2: [40, 88] }
const BRIDGE_UP: Pose = { ...BRIDGE_DOWN, hip: [51, 72], k1: [35, 64], k2: [34, 65] }

export const DIAGRAMS: Record<string, Diagram> = {
  warmup: { frames: [MARCH_NEAR, { ...SQUAT, e1: [58, 40], w1: [64, 34], e2: [57, 41], w2: [63, 35] }], labels: ['March', 'Easy squats'] },
  cooldown: {
    frames: [s({ k1: [49, 70], a1: [38, 54], t1: [34, 50], e1: [44, 40], w1: [38, 52] }), CALF],
    labels: ['Quad stretch', 'Calf stretch'],
    wall: 88,
  },
  march: { frames: [MARCH_NEAR, MARCH_FAR], labels: ['Knee up', 'Other knee'] },
  'leg-swings': {
    wall: 80,
    frames: [s({ e1: [64, 34], w1: [78, 38], k1: [62, 66], a1: [74, 82], t1: [79, 78] }), s({ e1: [64, 34], w1: [78, 38], k1: [40, 67], a1: [30, 83], t1: [33, 88] })],
    labels: ['Swing forward', 'Swing back'],
  },
  'hip-circles': {
    front: true,
    frames: [
      { head: [52, 13], neck: [51, 22], hip: [44, 50], e1: [38, 38], w1: [43, 48], e2: [62, 37], w2: [53, 48], k1: [41, 70], a1: [42, 89], k2: [53, 70], a2: [58, 89] },
      { head: [48, 13], neck: [49, 22], hip: [56, 50], e1: [38, 37], w1: [47, 48], e2: [62, 38], w2: [57, 48], k1: [47, 70], a1: [42, 89], k2: [59, 70], a2: [58, 89] },
    ],
    labels: ['Hips to one side', 'Circle round'],
  },
  'bw-squat': {
    frames: [s({ e1: [60, 32], w1: [70, 32], e2: [59, 33], w2: [69, 33] }), { ...SQUAT, e1: [62, 46], w1: [74, 46], e2: [61, 47], w2: [73, 47] }],
    labels: ['Arms forward', 'Sit down and back'],
  },
  'torso-twist': {
    front: true,
    frames: [
      { ...STAND, e1: [38, 28], w1: [25, 30], e2: [42, 32], w2: [30, 34], k1: [44, 70], a1: [42, 89], k2: [56, 70], a2: [58, 89] },
      { ...STAND, e1: [62, 28], w1: [75, 30], e2: [58, 32], w2: [70, 34], k1: [44, 70], a1: [42, 89], k2: [56, 70], a2: [58, 89] },
    ],
    labels: ['Turn one way', 'Turn the other'],
  },
  breathing: { frames: [{ ...BRIDGE_DOWN, e1: [64, 78], w1: [56, 80], e2: [64, 79], w2: [57, 81] }], labels: ['Knees bent, slow breaths'] },
  'quad-stretch': { wall: 76, frames: [s({ k1: [49, 70], a1: [38, 54], t1: [34, 50], e1: [44, 40], w1: [38, 52], e2: [62, 34], w2: [74, 38] })], labels: ['Heel to bottom, knees together'] },
  'hamstring-stretch': {
    frames: [{ head: [69, 33], neck: [62, 38], hip: [44, 56], e1: [60, 50], w1: [62, 62], e2: [59, 51], w2: [61, 63], k1: [60, 72], a1: [74, 87], t1: [77, 81], k2: [46, 72], a2: [46, 89] }],
    labels: ['Front leg straight, hinge forward'],
  },
  'figure-4': {
    frames: [{ head: [79, 82], neck: [71, 85], hip: [43, 85], e1: [58, 74], w1: [46, 68], e2: [58, 75], w2: [46, 69], k1: [52, 64], a1: [37, 66], t1: [33, 63], k2: [36, 66], a2: [24, 74], t2: [22, 69] }],
    labels: ['Ankle over knee, pull in'],
  },
  'goblet-squat': {
    frames: [s({ e1: [56, 34], w1: [59, 27], e2: [55, 35], w2: [58, 28], kb: [62, 29] }), { ...SQUAT, kb: [69, 47] }],
    labels: ['Bell at chest', 'Sit down and back'],
  },
  rdl: {
    frames: [
      s({ e1: [51, 40], w1: [53, 56], e2: [49, 40], w2: [51, 56], kb: [53, 62] }),
      { head: [72, 35], neck: [64, 38], hip: [40, 50], e1: [64, 50], w1: [64, 62], e2: [62, 50], w2: [62, 62], k1: [45, 70], a1: [48, 89], k2: [44, 70], a2: [47, 89], kb: [64, 68] },
    ],
    labels: ['Stand tall', 'Hips back, flat back'],
  },
  'sl-rdl': {
    frames: [
      s({ e2: [48, 40], w2: [48, 56], kb: [48, 62] }),
      { head: [78, 43], neck: [70, 46], hip: [46, 52], e1: [72, 56], w1: [74, 64], e2: [70, 57], w2: [70, 66], k1: [48, 71], a1: [50, 89], k2: [28, 50], a2: [12, 48], t2: [10, 54], kb: [70, 72] },
    ],
    labels: ['Stand on one leg', 'Hinge, back leg reaches'],
  },
  'reverse-lunge': {
    frames: [
      s({}),
      { head: [47, 31], neck: [47, 40], hip: [46, 68], e1: [47, 54], w1: [48, 66], e2: [46, 54], w2: [45, 66], k1: [64, 70], a1: [64, 89], k2: [38, 87], a2: [22, 85], t2: [17, 89] },
    ],
    labels: ['Stand tall', 'Step back and lower'],
  },
  'lateral-lunge': {
    front: true,
    frames: [WIDE, { head: [55, 29], neck: [56, 38], hip: [60, 64], e1: [50, 48], w1: [58, 44], e2: [64, 50], w2: [58, 44], k1: [44, 77], a1: [28, 89], k2: [74, 72], a2: [74, 89] }],
    labels: ['Wide stance (front view)', 'Sit into one hip'],
  },
  'cossack-squat': {
    front: true,
    frames: [
      { ...WIDE, k1: [38, 70], a1: [24, 89], k2: [62, 70], a2: [76, 89] },
      { head: [56, 39], neck: [57, 48], hip: [62, 74], e1: [52, 58], w1: [60, 56], e2: [66, 60], w2: [60, 56], k1: [42, 81], a1: [22, 88], t1: [20, 81], k2: [80, 70], a2: [76, 89] },
    ],
    labels: ['Very wide (front view)', 'Deep into one side, toes up'],
  },
  'suitcase-march': {
    frames: [{ ...MARCH_NEAR, e1: [50, 37], w1: [50, 51], kb: [50, 57] }, { ...MARCH_FAR, e1: [50, 37], w1: [50, 51], kb: [50, 57] }],
    labels: ['Knee up, stay tall', 'Other knee'],
  },
  'wall-sit': {
    wall: 30,
    frames: [{ head: [37, 30], neck: [36, 39], hip: [36, 66], e1: [44, 52], w1: [52, 62], e2: [43, 52], w2: [51, 63], k1: [56, 66], a1: [56, 89], k2: [54, 67], a2: [54, 89] }],
    labels: ['Back flat on the wall, hold'],
  },
  plank: {
    frames: [{ head: [82, 66], neck: [74, 70], hip: [46, 78], e1: [72, 89], w1: [86, 89], e2: [70, 89], w2: [84, 89], k1: [30, 82], a1: [14, 86], t1: [12, 90], k2: [30, 83], a2: [14, 87], t2: [12, 90] }],
    labels: ['Straight line, hold'],
  },
  'side-plank': {
    front: true,
    frames: [{ head: [79, 59], neck: [71, 64], hip: [44, 76], e1: [60, 66], w1: [52, 72], e2: [71, 88], w2: [82, 88], k1: [28, 82], a1: [12, 87], t1: [12, 87], k2: [28, 83], a2: [12, 88], t2: [12, 88] }],
    labels: ['Hips lifted, hold'],
  },
  'ankle-rocks': {
    frames: [
      { head: [47, 33], neck: [46, 42], hip: [44, 70], e1: [54, 56], w1: [62, 66], e2: [53, 57], w2: [61, 67], k1: [62, 70], a1: [62, 89], k2: [40, 89], a2: [22, 89] },
      { head: [53, 33], neck: [52, 42], hip: [50, 70], e1: [62, 57], w1: [69, 68], e2: [61, 58], w2: [68, 69], k1: [70, 72], a1: [62, 89], k2: [42, 89], a2: [24, 89] },
    ],
    labels: ['Half kneel', 'Knee forward, heel down'],
  },
  'hip-90-90': {
    front: true,
    frames: [
      { head: [50, 47], neck: [50, 56], hip: [50, 84], e1: [40, 70], w1: [34, 86], e2: [60, 70], w2: [66, 86], k1: [66, 72], a1: [80, 86], k2: [60, 76], a2: [70, 89] },
      { head: [50, 47], neck: [50, 56], hip: [50, 84], e1: [40, 70], w1: [34, 86], e2: [60, 70], w2: [66, 86], k1: [34, 72], a1: [20, 86], k2: [40, 76], a2: [30, 89] },
    ],
    labels: ['Seated, knees to one side', 'Rotate to the other side'],
  },
  'sl-balance': {
    wall: 76,
    frames: [s({ e1: [62, 34], w1: [74, 38], k2: [64, 56], a2: [62, 74], t2: [68, 75] })],
    labels: ['Soft knee, fingertips on wall'],
  },
  'hip-flexor': {
    frames: [{ head: [49, 33], neck: [49, 42], hip: [49, 70], e1: [44, 56], w1: [49, 64], e2: [44, 56], w2: [49, 64], k1: [41, 89], a1: [23, 89], k2: [67, 70], a2: [67, 89] }],
    labels: ['Back knee down, hips forward'],
  },
  't-spine': {
    frames: [QUADRUPED, { ...QUADRUPED, e1: [72, 52], w1: [73, 40] }],
    labels: ['Hands and knees', 'Rotate, arm to the ceiling'],
  },
  'bird-dog': {
    frames: [QUADRUPED, { ...QUADRUPED, e1: [83, 62], w1: [95, 60], k2: [22, 63], a2: [6, 61], t2: [4, 66] }],
    labels: ['Hands and knees', 'Opposite arm and leg long'],
  },
  'calf-stretch': { wall: 88, frames: [CALF], labels: ['Back heel down, lean in'] },
  'dead-bug': {
    frames: [
      { head: [79, 82], neck: [71, 85], hip: [43, 85], e1: [71, 73], w1: [71, 61], e2: [69, 73], w2: [69, 61], k1: [43, 66], a1: [25, 66], t1: [25, 60], k2: [41, 66], a2: [23, 66], t2: [23, 60] },
      { head: [79, 82], neck: [71, 85], hip: [43, 85], e1: [82, 80], w1: [94, 78], e2: [69, 73], w2: [69, 61], k1: [43, 66], a1: [25, 66], t1: [25, 60], k2: [25, 82], a2: [8, 82], t2: [6, 77] },
    ],
    labels: ['Back flat, arms and knees up', 'Opposite arm and leg lower'],
  },
  'glute-bridge': { frames: [BRIDGE_DOWN, BRIDGE_UP], labels: ['Knees bent, feet flat', 'Lift hips, squeeze'] },
  'sl-glute-bridge': {
    frames: [{ ...BRIDGE_DOWN, k1: [30, 81], a1: [12, 77], t1: [11, 72] }, { ...BRIDGE_UP, k1: [33, 67], a1: [15, 62], t1: [13, 57] }],
    labels: ['One leg straight', 'Lift hips level'],
  },
  'get-up': {
    frames: [{ head: [46, 51], neck: [44, 60], hip: [40, 87], e1: [50, 72], w1: [56, 72], e2: [49, 73], w2: [55, 73], k1: [56, 70], a1: [62, 89], k2: [54, 71], a2: [60, 89] }, STAND],
    labels: ['Sit on the floor', 'Stand up, few hands'],
  },
  walk: {
    frames: [
      s({ k1: [56, 70], a1: [60, 89], k2: [46, 70], a2: [38, 87], t2: [44, 89], e1: [46, 36], w1: [42, 48], e2: [55, 36], w2: [59, 47] }),
      s({ k2: [56, 70], a2: [60, 89], k1: [46, 70], a1: [38, 87], t1: [44, 89], e2: [46, 36], w2: [42, 48], e1: [55, 36], w1: [59, 47] }),
    ],
    labels: ['Easy stride', 'Swing arms'],
  },
  'kb-halo': {
    frames: [s({ e1: [58, 30], w1: [60, 21], e2: [57, 31], w2: [59, 22], kb: [63, 17] }), s({ e1: [58, 18], w1: [48, 6], e2: [57, 19], w2: [47, 7], kb: [41, 6] })],
    labels: ['Bell in front of face', 'Circle behind head'],
  },
  'calf-raise': {
    wall: 76,
    frames: [s({ e1: [62, 34], w1: [74, 34], e2: [61, 35], w2: [74, 36] }), { ...shift(s({ e1: [62, 34], w1: [74, 34], e2: [61, 35], w2: [74, 36] }), -5), t1: [56, 89], t2: [55, 89] }],
    labels: ['Stand tall', 'Up on toes'],
  },
  'step-up': {
    box: [56, 75, 28, 15],
    frames: [
      s({ head: [49, 15], neck: [48, 24], hip: [46, 52], k1: [62, 58], a1: [63, 74], t1: [69, 74], k2: [46, 71], a2: [46, 89] }),
      { head: [66, 1], neck: [66, 10], hip: [66, 37], e1: [67, 23], w1: [68, 36], e2: [65, 23], w2: [64, 36], k1: [67, 56], a1: [66, 74], t1: [72, 74], k2: [58, 56], a2: [54, 72], t2: [58, 76] },
    ],
    labels: ['Foot on the step', 'Drive up to stand'],
  },
  'split-squat': {
    chair: true,
    frames: [
      { head: [51, 15], neck: [51, 24], hip: [50, 52], e1: [52, 38], w1: [53, 51], e2: [49, 38], w2: [48, 51], k1: [56, 71], a1: [58, 89], k2: [40, 69], a2: [24, 71], t2: [20, 73] },
      { head: [50, 29], neck: [50, 38], hip: [48, 66], e1: [51, 52], w1: [52, 64], e2: [48, 52], w2: [47, 64], k1: [66, 68], a1: [64, 89], k2: [40, 84], a2: [24, 71], t2: [20, 73] },
    ],
    labels: ['Back foot on a chair', 'Lower straight down'],
  },
  'stance-hold': {
    front: true,
    frames: [{ head: [50, 26], neck: [50, 35], hip: [50, 62], e1: [39, 47], w1: [31, 55], e2: [61, 47], w2: [69, 55], k1: [37, 74], a1: [30, 89], k2: [63, 74], a2: [70, 89] }],
    labels: ['Knees bent, weight even, hold'],
  },
}
