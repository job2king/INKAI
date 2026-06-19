'use client'

import { useCallback, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import type { AnatomyType, BodyPlacement } from '@/constants'
import { PLACEMENT_TO_ZONE, type BodyPartResult } from '@/lib/anatomy'
import AnatomyToggle from './AnatomyToggle'
import type { RotationCoords } from './AnatomyScene'
import { Vector3 } from 'three'

const AnatomyScene = dynamic(() => import('./AnatomyScene'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[280px] items-center justify-center">
      <p className="font-mono text-[0.5rem] tracking-[0.45em] text-white/15 uppercase animate-pulse">
        Initializing Hologram
      </p>
    </div>
  ),
})

interface AnatomyCanvasProps {
  anatomy: AnatomyType
  onAnatomyChange: (anatomy: AnatomyType) => void
  placement: BodyPlacement
  onPlacementChange: (placement: BodyPlacement) => void
}

export default function AnatomyCanvas({
  anatomy,
  onAnatomyChange,
  placement,
  onPlacementChange,
}: AnatomyCanvasProps) {
  const [coords, setCoords] = useState<RotationCoords>({
    x: '0.0000',
    y: '0.0000',
    z: '0.0000',
  })
  const [markerPos, setMarkerPos] = useState<Vector3 | null>(null)
  const [regionLabel, setRegionLabel] = useState<string | null>(null)

  useEffect(() => {
    setMarkerPos(null)
    setRegionLabel(null)
  }, [anatomy])

  const handleCoordinateClick = useCallback(
    (localPoint: Vector3, result: BodyPartResult) => {
      setMarkerPos(localPoint.clone())
      setRegionLabel(result.label)
      onPlacementChange(result.placement)
    },
    [onPlacementChange],
  )

  const activeZone = PLACEMENT_TO_ZONE[placement]

  return (
    <div className="relative isolate h-[min(42vh,360px)] w-full overflow-hidden lg:h-[320px]">
      <AnatomyToggle anatomy={anatomy} onChange={onAnatomyChange} />

      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 50% 60% at 50% 55%, rgba(120,75,160,0.12) 0%, transparent 70%)',
        }}
      />

      <div className="relative h-full w-full">
        <AnatomyScene
          key={anatomy}
          anatomy={anatomy}
          markerPos={markerPos}
          onCoordinateClick={handleCoordinateClick}
          onRotationChange={setCoords}
        />
      </div>

      <div className="pointer-events-none absolute bottom-3 left-0 font-mono text-[0.45rem] leading-relaxed tracking-[0.2em] text-white/20 tabular-nums">
        <p>θ {coords.x}</p>
        <p>φ {coords.y}</p>
        <p>ψ {coords.z}</p>
        {regionLabel && <p className="mt-2 text-[#C6A76F]/60">{regionLabel}</p>}
      </div>

      <div className="pointer-events-none absolute bottom-3 right-0 text-right">
        <p className="font-mono text-[0.45rem] tracking-[0.35em] text-white/25 uppercase">
          {activeZone}
        </p>
        <p className="mt-1 font-mono text-[0.4rem] tracking-[0.25em] text-white/15 uppercase">
          {anatomy} · {placement}
        </p>
      </div>
    </div>
  )
}
