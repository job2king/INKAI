import type { BodyPlacement } from '@/constants'
import type { Vector3 } from 'three'

export type AnatomyZone = 'Arms' | 'Chest' | 'Core' | 'Back' | 'Legs'

export const ZONE_TO_PLACEMENT: Record<AnatomyZone, BodyPlacement> = {
  Arms: 'Forearm',
  Chest: 'Chest',
  Core: 'Shoulder',
  Back: 'Back',
  Legs: 'Calf',
}

export const PLACEMENT_TO_ZONE: Record<BodyPlacement, AnatomyZone> = {
  Forearm: 'Arms',
  Chest: 'Chest',
  Shoulder: 'Core',
  Back: 'Back',
  Calf: 'Legs',
}

export const GOLD_EMISSIVE = '#C6A76F'

export interface BodyPartResult {
  label: string
  placement: BodyPlacement
}

/** Heuristic body-region detection from a model-local click point (Center-normalized coords). */
export function calculateBodyPart(point: Vector3): BodyPartResult {
  const { x, y, z } = point

  if (z < -0.08 && y >= 0.0 && y <= 1.2) {
    return { label: 'Back', placement: 'Back' }
  }

  if (y > 1.0) {
    return { label: 'Neck / Collarbone', placement: 'Shoulder' }
  }

  if (y < 0.0) {
    return { label: 'Legs / Calves', placement: 'Calf' }
  }

  if (y >= 0.0 && y <= 1.0) {
    if (Math.abs(x) > 0.5) {
      return { label: 'Arms / Forearm', placement: 'Forearm' }
    }
    return { label: 'Chest / Core', placement: 'Chest' }
  }

  return { label: 'Chest / Core', placement: 'Chest' }
}
