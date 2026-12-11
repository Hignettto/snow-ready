// The exercise library: names, equipment, technique cues and an easier option.
// "demo" is a search phrase for a video demonstration (opened on YouTube).

export type Category = 'legs' | 'hinge' | 'core' | 'balance' | 'mobility' | 'cardio' | 'session'

export const CATEGORY_NAMES: Record<Category, string> = {
  legs: 'Legs',
  hinge: 'Hips & hamstrings',
  core: 'Core',
  balance: 'Balance',
  mobility: 'Mobility & stretching',
  cardio: 'Cardio',
  session: 'Warm-up & cooldown',
}

export interface Exercise {
  id: string
  name: string
  equipment: string
  cues: string[]
  easier?: string
  demo: string
  category: Category
  /** Dose used when you add this exercise to a plan yourself. */
  dose: { reps?: number; seconds?: number; perSide?: boolean }
  load?: string
}

const list: Exercise[] = [
  { id: 'warmup', category: 'session', dose: { seconds: 120 }, name: 'Warm-up', equipment: 'None', cues: ['March on the spot', 'Ankle rocks', 'Hip circles', 'Easy bodyweight squats'], demo: 'lower body warm up routine 2 minutes' },
  { id: 'cooldown', category: 'session', dose: { seconds: 120 }, name: 'Cooldown', equipment: 'None', cues: ['Gentle calf stretch', 'Standing quad stretch', 'Kneeling hip-flexor stretch'], demo: 'lower body cool down stretch' },
  { id: 'goblet-squat', category: 'legs', dose: { reps: 12 }, name: 'Goblet squat', equipment: '10 kg kettlebell at chest', cues: ['Hold the bell by the horns at your chest', 'Lower over 3 seconds', 'Feet flat, knees track over toes', 'Stand tall and squeeze glutes at the top'], easier: 'Bodyweight squat to a chair', demo: 'kettlebell goblet squat form' },
  { id: 'rdl', category: 'hinge', dose: { reps: 12 }, name: 'Romanian deadlift', equipment: '10 kg kettlebell, both hands', cues: ['Soft knees', 'Push hips back, bell slides down close to legs', 'Neutral spine, stop when hamstrings are tight', 'Drive hips forward to stand'], easier: 'Bodyweight hip hinge, hands on hips', demo: 'kettlebell romanian deadlift form' },
  { id: 'sl-rdl', category: 'hinge', dose: { reps: 8, perSide: true }, name: 'Single-leg Romanian deadlift', equipment: '10 kg kettlebell in opposite hand', cues: ['Stand on one leg, knee soft', 'Hinge forward as the free leg reaches back', 'Keep hips square to the floor', 'Touch a wall for balance if needed'], easier: 'Kickstand RDL (back toe on floor)', demo: 'kettlebell single leg romanian deadlift' },
  { id: 'reverse-lunge', category: 'legs', dose: { reps: 8, perSide: true }, name: 'Reverse lunge', equipment: 'Bodyweight (10 kg goblet optional)', cues: ['Step back, lower under control', 'Front knee tracks over toes', 'Push through the front heel to return', 'Hold a wall if balance is hard'], easier: 'Shorter step, partial depth', demo: 'reverse lunge form' },
  { id: 'lateral-lunge', category: 'legs', dose: { reps: 8, perSide: true }, name: 'Lateral lunge', equipment: 'Bodyweight (10 kg goblet optional)', cues: ['Wide stance', 'Sit back into one hip, other leg stays long', 'Heels down, chest up', 'Push back to centre'], easier: 'Smaller range, hands on a chair', demo: 'lateral lunge form' },
  { id: 'suitcase-march', category: 'core', dose: { seconds: 30, perSide: true }, name: 'Suitcase march', equipment: '10 kg kettlebell in one hand', cues: ['Stand tall, do not lean toward the bell', 'Lift knees to hip height slowly', 'Brace your stomach'], easier: 'Stand still holding the bell', demo: 'kettlebell suitcase march' },
  { id: 'wall-sit', category: 'legs', dose: { seconds: 45 }, name: 'Wall sit', equipment: 'Wall', cues: ['Back flat on the wall', 'Comfortable knee angle, feet flat', 'Stop if your knees hurt'], easier: 'Sit higher on the wall', demo: 'wall sit form' },
  { id: 'plank', category: 'core', dose: { seconds: 30 }, name: 'Forearm plank', equipment: 'Floor', cues: ['Elbows under shoulders', 'Brace your stomach, squeeze glutes', 'Hips level, no sagging'], easier: 'Knees down', demo: 'forearm plank form' },
  { id: 'ankle-rocks', category: 'mobility', dose: { seconds: 45, perSide: true }, name: 'Ankle rocks', equipment: 'Wall optional', cues: ['Half-kneeling or standing', 'Drive knee forward over toes', 'Heel stays down'], demo: 'knee to wall ankle mobility' },
  { id: 'hip-90-90', category: 'mobility', dose: { seconds: 60 }, name: '90/90 hip switches', equipment: 'Floor', cues: ['Sit with both knees bent at 90°', 'Rotate knees side to side slowly', 'Use hands behind you for support'], demo: '90 90 hip switch' },
  { id: 'sl-balance', category: 'balance', dose: { seconds: 45, perSide: true }, name: 'Single-leg balance', equipment: 'Wall for support', cues: ['Soft knee', 'Stand tall, eyes forward', 'Fingertips on the wall if needed'], demo: 'single leg balance exercise' },
  { id: 'hip-flexor', category: 'mobility', dose: { seconds: 45, perSide: true }, name: 'Hip-flexor stretch', equipment: 'Floor (cushion under knee)', cues: ['Half-kneeling', 'Gently tuck your pelvis', 'Shift forward until you feel the front of the hip'], demo: 'half kneeling hip flexor stretch' },
  { id: 't-spine', category: 'mobility', dose: { seconds: 45, perSide: true }, name: 'Thoracic rotations', equipment: 'Floor', cues: ['On all fours or lying on your side', 'Rotate through the upper back', 'Follow your hand with your eyes'], demo: 'thoracic rotation mobility' },
  { id: 'calf-stretch', category: 'mobility', dose: { seconds: 45, perSide: true }, name: 'Calf stretch', equipment: 'Wall', cues: ['Hands on wall, one leg back', 'Heel down, back knee straight', 'Lean in gently'], demo: 'wall calf stretch' },
  { id: 'dead-bug', category: 'core', dose: { reps: 8, perSide: true }, name: 'Dead bug', equipment: 'Floor', cues: ['Lower back pressed into the floor', 'Lower opposite arm and leg slowly', 'Breathe out as you reach'], easier: 'Move legs only', demo: 'dead bug exercise form' },
  { id: 'get-up', category: 'legs', dose: { reps: 5 }, name: 'Floor get-ups', equipment: 'Floor', cues: ['Start sitting on the floor', 'Stand up using as little hand help as you can', 'Sit back down under control', 'Practice for getting up off the snow'], easier: 'Use a chair to push up', demo: 'sit to stand from floor exercise' },
  { id: 'march', category: 'session', dose: { seconds: 40 }, name: 'March on the spot', equipment: 'None', cues: ['Lift knees to hip height', 'Swing your arms', 'Build to a brisk pace'], demo: 'march in place warm up' },
  { id: 'leg-swings', category: 'session', dose: { seconds: 20, perSide: true }, name: 'Leg swings', equipment: 'Wall for balance', cues: ['Hold the wall, stand tall', '10 swings front to back', 'Then 10 swings side to side across your body', 'Controlled, not forced'], demo: 'leg swings warm up' },
  { id: 'hip-circles', category: 'session', dose: { seconds: 30 }, name: 'Hip circles', equipment: 'None', cues: ['Hands on hips, feet hip-width', 'Draw big slow circles with your hips', 'Change direction halfway'], demo: 'hip circles warm up' },
  { id: 'bw-squat', category: 'session', dose: { reps: 10 }, name: 'Bodyweight squats', equipment: 'None', cues: ['Arms out in front', 'Sit down and back, heels down', 'Start shallow, go deeper each rep'], demo: 'bodyweight squat form' },
  { id: 'torso-twist', category: 'session', dose: { seconds: 30 }, name: 'Torso rotations', equipment: 'None', cues: ['Feet planted, knees soft', 'Swing arms and turn your upper body side to side', 'Let your head follow'], demo: 'standing torso rotation warm up' },
  { id: 'breathing', category: 'session', dose: { seconds: 30 }, name: 'Slow breathing', equipment: 'Floor', cues: ['Lie on your back, knees bent', 'Breathe in through your nose for 4', 'Breathe out slowly for 6'], demo: 'diaphragmatic breathing lying down' },
  { id: 'quad-stretch', category: 'mobility', dose: { seconds: 30, perSide: true }, name: 'Standing quad stretch', equipment: 'Wall for balance', cues: ['Hold the wall', 'Pull your heel toward your bottom', 'Knees together, gently tuck your pelvis'], demo: 'standing quad stretch' },
  { id: 'hamstring-stretch', category: 'mobility', dose: { seconds: 30, perSide: true }, name: 'Hamstring stretch', equipment: 'None', cues: ['Front heel on the floor, toes up, leg straight', 'Back knee bent', 'Hinge forward with a flat back until you feel a stretch'], demo: 'standing hamstring stretch' },
  { id: 'figure-4', category: 'mobility', dose: { seconds: 30, perSide: true }, name: 'Figure-4 glute stretch', equipment: 'Floor', cues: ['Lie on your back', 'Cross one ankle over the other knee', 'Pull the bottom thigh toward you', 'Feel it in the outer hip'], demo: 'supine figure 4 stretch' },
  { id: 'walk', category: 'cardio', dose: { seconds: 600 }, name: 'Easy walk', equipment: 'Shoes', cues: ['Conversational pace', 'Brisk is fine if you feel good'], demo: 'brisk walking' },
  { id: 'glute-bridge', category: 'hinge', dose: { reps: 12 }, name: 'Glute bridge', equipment: 'Floor (10 kg on hips optional)', cues: ['Lie on your back, knees bent, feet flat', 'Push through heels and lift hips', 'Squeeze glutes at the top, ribs down', 'Lower slowly'], easier: 'Smaller lift', demo: 'glute bridge form' },
  { id: 'sl-glute-bridge', category: 'hinge', dose: { reps: 8, perSide: true }, name: 'Single-leg glute bridge', equipment: 'Floor', cues: ['One foot on the floor, other leg straight', 'Lift hips level, do not let them tip', 'Pause at the top'], easier: 'Two-leg glute bridge', demo: 'single leg glute bridge form' },
  { id: 'side-plank', category: 'core', dose: { seconds: 25, perSide: true }, name: 'Side plank', equipment: 'Floor', cues: ['Elbow under shoulder', 'Body in a straight line', 'Lift hips, do not let them sag'], easier: 'Bottom knee down', demo: 'side plank form' },
  { id: 'bird-dog', category: 'core', dose: { reps: 8, perSide: true }, name: 'Bird dog', equipment: 'Floor', cues: ['On hands and knees', 'Reach opposite arm and leg out long', 'Keep hips level, back flat', 'Return slowly'], easier: 'Move arm only, then leg only', demo: 'bird dog exercise form' },
  { id: 'kb-halo', category: 'core', dose: { reps: 6, perSide: true }, name: 'Kettlebell halo', equipment: '10 kg kettlebell held upside down by the horns', cues: ['Stand tall, stomach braced', 'Circle the bell slowly around your head', 'Keep it close, ribs down', 'Change direction each set'], easier: 'Smaller circles', demo: 'kettlebell halo form' },
  { id: 'calf-raise', category: 'legs', dose: { reps: 15 }, name: 'Calf raises', equipment: 'Wall for balance', cues: ['Rise onto the balls of your feet', 'Pause at the top', 'Lower slowly over 2 seconds'], easier: 'Smaller range', demo: 'standing calf raise form' },
  { id: 'step-up', category: 'legs', dose: { reps: 8, perSide: true }, name: 'Step-up', equipment: 'Bottom stair or sturdy step (10 kg optional)', cues: ['Whole foot on the step', 'Push through the top leg to stand', 'Lower slowly, do not drop'], easier: 'Lower step', demo: 'step up exercise form' },
  { id: 'split-squat', category: 'legs', dose: { reps: 8, perSide: true }, name: 'Rear-foot elevated split squat', equipment: 'Chair or sofa behind you (10 kg optional)', cues: ['Back foot laces-down on the chair', 'Lower straight down, front knee over toes', 'Push through the front heel'], easier: 'Split squat with back foot on the floor', demo: 'rear foot elevated split squat form' },
  { id: 'cossack-squat', category: 'legs', dose: { reps: 6, perSide: true }, name: 'Cossack squat', equipment: 'Bodyweight (10 kg goblet optional)', cues: ['Very wide stance', 'Sit deep into one hip', 'Other leg straight, toes up', 'Hold a chair if needed'], easier: 'Lateral lunge', demo: 'cossack squat form' },
  { id: 'stance-hold', category: 'legs', dose: { seconds: 40 }, name: 'Snowboard stance hold', equipment: 'Bodyweight', cues: ['Feet wider than shoulders, sideways stance', 'Knees and hips bent, weight even', 'Arms relaxed out front, chest up'], easier: 'Less knee bend', demo: 'snowboard squat hold exercise' },
]

export const EXERCISES: Record<string, Exercise> = Object.fromEntries(list.map((e) => [e.id, e]))

export const demoUrl = (e: Exercise) => `https://www.youtube.com/results?search_query=${encodeURIComponent(e.demo)}`
