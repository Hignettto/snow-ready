// Which muscles each exercise works (or stretches), for the muscle map.

export type Muscle =
  | 'shoulders' | 'chest' | 'abs' | 'obliques' | 'hipFlexors' | 'quads' | 'adductors' | 'shins'
  | 'upperBack' | 'lowerBack' | 'glutes' | 'gluteMed' | 'hamstrings' | 'calves'

export const MUSCLE_NAMES: Record<Muscle, string> = {
  shoulders: 'Shoulders', chest: 'Chest', abs: 'Abs', obliques: 'Obliques', hipFlexors: 'Hip flexors',
  quads: 'Quads', adductors: 'Inner thighs', shins: 'Shins', upperBack: 'Upper back', lowerBack: 'Lower back',
  glutes: 'Glutes', gluteMed: 'Outer hips', hamstrings: 'Hamstrings', calves: 'Calves',
}

export interface MuscleUse {
  main: Muscle[]
  also: Muscle[]
  /** True for stretches: the muscles are lengthened, not worked. */
  stretch?: boolean
}

const m = (main: Muscle[], also: Muscle[] = [], stretch = false): MuscleUse => ({ main, also, stretch })

export const MUSCLES: Record<string, MuscleUse> = {
  march: m(['hipFlexors', 'quads'], ['abs']),
  'leg-swings': m(['hipFlexors', 'hamstrings'], ['adductors', 'gluteMed'], true),
  'hip-circles': m(['gluteMed', 'obliques'], ['lowerBack']),
  'bw-squat': m(['quads', 'glutes'], ['abs']),
  'torso-twist': m(['obliques'], ['upperBack']),
  breathing: m(['abs']),
  'quad-stretch': m(['quads', 'hipFlexors'], [], true),
  'hamstring-stretch': m(['hamstrings'], ['calves'], true),
  'figure-4': m(['glutes', 'gluteMed'], [], true),
  'goblet-squat': m(['quads', 'glutes'], ['abs', 'adductors', 'upperBack']),
  rdl: m(['hamstrings', 'glutes'], ['lowerBack', 'upperBack']),
  'sl-rdl': m(['hamstrings', 'glutes'], ['gluteMed', 'abs']),
  'reverse-lunge': m(['quads', 'glutes'], ['hamstrings', 'gluteMed']),
  'lateral-lunge': m(['adductors', 'glutes', 'quads'], ['gluteMed']),
  'cossack-squat': m(['adductors', 'quads', 'glutes'], ['hamstrings']),
  'suitcase-march': m(['obliques', 'abs'], ['gluteMed', 'hipFlexors', 'upperBack']),
  'wall-sit': m(['quads'], ['glutes']),
  plank: m(['abs'], ['shoulders', 'glutes']),
  'side-plank': m(['obliques', 'gluteMed'], ['abs', 'shoulders']),
  'ankle-rocks': m(['calves'], ['shins'], true),
  'hip-90-90': m(['glutes', 'gluteMed'], ['hipFlexors', 'adductors'], true),
  'sl-balance': m(['gluteMed', 'calves'], ['abs', 'shins']),
  'hip-flexor': m(['hipFlexors'], ['quads'], true),
  't-spine': m(['upperBack', 'obliques'], [], true),
  'calf-stretch': m(['calves'], [], true),
  'dead-bug': m(['abs'], ['hipFlexors']),
  'get-up': m(['quads', 'glutes'], ['abs', 'adductors']),
  walk: m(['calves', 'quads'], ['glutes', 'hamstrings']),
  'glute-bridge': m(['glutes', 'hamstrings'], ['abs']),
  'sl-glute-bridge': m(['glutes', 'hamstrings'], ['gluteMed', 'abs']),
  'bird-dog': m(['abs', 'lowerBack'], ['glutes', 'upperBack']),
  'kb-halo': m(['shoulders', 'abs'], ['upperBack', 'obliques']),
  'calf-raise': m(['calves'], ['shins']),
  'step-up': m(['quads', 'glutes'], ['gluteMed', 'calves']),
  'split-squat': m(['quads', 'glutes'], ['hipFlexors', 'gluteMed']),
  'stance-hold': m(['quads', 'glutes'], ['adductors', 'abs', 'calves']),
}
