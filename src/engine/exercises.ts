// The exercise library: names, equipment, technique cues and an easier option.
// "demo" is a search phrase for a video demonstration (opened on YouTube).

export interface Exercise {
  id: string
  name: string
  equipment: string
  cues: string[]
  easier?: string
  demo: string
}

const list: Exercise[] = [
  { id: 'warmup', name: 'Warm-up', equipment: 'None', cues: ['March on the spot', 'Ankle rocks', 'Hip circles', 'Easy bodyweight squats'], demo: 'lower body warm up routine 2 minutes' },
  { id: 'cooldown', name: 'Cooldown', equipment: 'None', cues: ['Gentle calf stretch', 'Standing quad stretch', 'Kneeling hip-flexor stretch'], demo: 'lower body cool down stretch' },
  { id: 'goblet-squat', name: 'Goblet squat', equipment: '10 kg kettlebell at chest', cues: ['Hold the bell by the horns at your chest', 'Lower over 3 seconds', 'Feet flat, knees track over toes', 'Stand tall and squeeze glutes at the top'], easier: 'Bodyweight squat to a chair', demo: 'kettlebell goblet squat form' },
  { id: 'rdl', name: 'Romanian deadlift', equipment: '10 kg kettlebell, both hands', cues: ['Soft knees', 'Push hips back, bell slides down close to legs', 'Neutral spine, stop when hamstrings are tight', 'Drive hips forward to stand'], easier: 'Bodyweight hip hinge, hands on hips', demo: 'kettlebell romanian deadlift form' },
  { id: 'sl-rdl', name: 'Single-leg Romanian deadlift', equipment: '10 kg kettlebell in opposite hand', cues: ['Stand on one leg, knee soft', 'Hinge forward as the free leg reaches back', 'Keep hips square to the floor', 'Touch a wall for balance if needed'], easier: 'Kickstand RDL (back toe on floor)', demo: 'kettlebell single leg romanian deadlift' },
  { id: 'reverse-lunge', name: 'Reverse lunge', equipment: 'Bodyweight (10 kg goblet optional)', cues: ['Step back, lower under control', 'Front knee tracks over toes', 'Push through the front heel to return', 'Hold a wall if balance is hard'], easier: 'Shorter step, partial depth', demo: 'reverse lunge form' },
  { id: 'lateral-lunge', name: 'Lateral lunge', equipment: 'Bodyweight (10 kg goblet optional)', cues: ['Wide stance', 'Sit back into one hip, other leg stays long', 'Heels down, chest up', 'Push back to centre'], easier: 'Smaller range, hands on a chair', demo: 'lateral lunge form' },
  { id: 'suitcase-march', name: 'Suitcase march', equipment: '10 kg kettlebell in one hand', cues: ['Stand tall, do not lean toward the bell', 'Lift knees to hip height slowly', 'Brace your stomach'], easier: 'Stand still holding the bell', demo: 'kettlebell suitcase march' },
  { id: 'wall-sit', name: 'Wall sit', equipment: 'Wall', cues: ['Back flat on the wall', 'Comfortable knee angle, feet flat', 'Stop if your knees hurt'], easier: 'Sit higher on the wall', demo: 'wall sit form' },
  { id: 'plank', name: 'Forearm plank', equipment: 'Floor', cues: ['Elbows under shoulders', 'Brace your stomach, squeeze glutes', 'Hips level, no sagging'], easier: 'Knees down', demo: 'forearm plank form' },
  { id: 'ankle-rocks', name: 'Ankle rocks', equipment: 'Wall optional', cues: ['Half-kneeling or standing', 'Drive knee forward over toes', 'Heel stays down'], demo: 'knee to wall ankle mobility' },
  { id: 'hip-90-90', name: '90/90 hip switches', equipment: 'Floor', cues: ['Sit with both knees bent at 90°', 'Rotate knees side to side slowly', 'Use hands behind you for support'], demo: '90 90 hip switch' },
  { id: 'sl-balance', name: 'Single-leg balance', equipment: 'Wall for support', cues: ['Soft knee', 'Stand tall, eyes forward', 'Fingertips on the wall if needed'], demo: 'single leg balance exercise' },
  { id: 'hip-flexor', name: 'Hip-flexor stretch', equipment: 'Floor (cushion under knee)', cues: ['Half-kneeling', 'Gently tuck your pelvis', 'Shift forward until you feel the front of the hip'], demo: 'half kneeling hip flexor stretch' },
  { id: 't-spine', name: 'Thoracic rotations', equipment: 'Floor', cues: ['On all fours or lying on your side', 'Rotate through the upper back', 'Follow your hand with your eyes'], demo: 'thoracic rotation mobility' },
  { id: 'calf-stretch', name: 'Calf stretch', equipment: 'Wall', cues: ['Hands on wall, one leg back', 'Heel down, back knee straight', 'Lean in gently'], demo: 'wall calf stretch' },
  { id: 'dead-bug', name: 'Dead bug', equipment: 'Floor', cues: ['Lower back pressed into the floor', 'Lower opposite arm and leg slowly', 'Breathe out as you reach'], easier: 'Move legs only', demo: 'dead bug exercise form' },
  { id: 'get-up', name: 'Floor get-ups', equipment: 'Floor', cues: ['Start sitting on the floor', 'Stand up using as little hand help as you can', 'Sit back down under control', 'Practice for getting up off the snow'], easier: 'Use a chair to push up', demo: 'sit to stand from floor exercise' },
  { id: 'walk', name: 'Easy walk', equipment: 'Shoes', cues: ['Conversational pace', 'Brisk is fine if you feel good'], demo: 'brisk walking' },
]

export const EXERCISES: Record<string, Exercise> = Object.fromEntries(list.map((e) => [e.id, e]))

export const demoUrl = (e: Exercise) => `https://www.youtube.com/results?search_query=${encodeURIComponent(e.demo)}`
