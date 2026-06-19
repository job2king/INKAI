const TATTOO_STYLES = [
  'Micro-Realism',
  'Neo-Tribal / Sigilism',
  'Traditional',
  'Trash Polka / Complex Blackwork',
  'BiomechanicalChaos',
] as const

const BODY_PLACEMENTS = [
  'Forearm',
  'Back',
  'Chest',
  'Shoulder',
  'Calf',
] as const

export type TattooStyle = (typeof TATTOO_STYLES)[number]
export type BodyPlacement = (typeof BODY_PLACEMENTS)[number]
export type AnatomyType = 'male' | 'female'

export { TATTOO_STYLES, BODY_PLACEMENTS }
