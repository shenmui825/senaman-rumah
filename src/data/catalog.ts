// Vocabulary used by exercises.json, with the Malay labels shown in the UI.

export const EQUIPMENT = {
  dumbbell: 'Dumbbell',
  none: 'Tanpa alat',
} as const

export const FOCUS = {
  arm: { label: 'Lengan', hint: 'Bisep & trisep' },
  shoulder: { label: 'Bahu', hint: 'Depan, sisi & belakang' },
  back: { label: 'Belakang', hint: 'Atas & bawah belakang' },
  chest: { label: 'Dada', hint: 'Otot dada' },
  abs: { label: 'Perut', hint: 'Perut & sisi pinggang' },
  leg: { label: 'Kaki', hint: 'Paha, punggung & betis' },
} as const

export const MUSCLES = {
  biceps: 'Bisep',
  triceps: 'Trisep',
  forearm: 'Lengan bawah',
  'front-deltoids': 'Bahu depan',
  'back-deltoids': 'Bahu belakang',
  trapezius: 'Trapezius',
  'upper-back': 'Belakang atas',
  'lower-back': 'Belakang bawah',
  chest: 'Dada',
  abs: 'Perut',
  obliques: 'Sisi pinggang',
  gluteal: 'Glut',
  quadriceps: 'Kuadrisep',
  hamstring: 'Hamstring',
  calves: 'Betis',
} as const

export type Equipment = keyof typeof EQUIPMENT
export type Focus = keyof typeof FOCUS
export type Muscle = keyof typeof MUSCLES

export const FOCUS_IDS = Object.keys(FOCUS) as Focus[]

/** Drops ids this version does not know, e.g. from an edited backup file. */
export const knownFocus = (focus: readonly string[]) =>
  FOCUS_IDS.filter((id) => focus.includes(id))
