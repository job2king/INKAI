'use client'

import { useMemo } from 'react'
import { Center, Float, useGLTF } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import type { AnatomyType } from '@/constants'
import { calculateBodyPart, type BodyPartResult } from '@/lib/anatomy'
import { applyObsidianMaterial } from '@/lib/obsidianMaterial'
import type { Object3D, Vector3 } from 'three'

const MODEL_PATHS = {
  male: '/male-humanoid.glb',
  female: '/female-humanoid.glb',
} as const

useGLTF.preload(MODEL_PATHS.male)
useGLTF.preload(MODEL_PATHS.female)

interface HumanoidModelProps {
  anatomy: AnatomyType
  markerPos: Vector3 | null
  onCoordinateClick: (localPoint: Vector3, result: BodyPartResult) => void
}

function HumanoidModelInner({ anatomy, markerPos, onCoordinateClick }: HumanoidModelProps) {
  const modelPath = anatomy === 'male' ? MODEL_PATHS.male : MODEL_PATHS.female
  const { scene } = useGLTF(modelPath)

  const model = useMemo(() => {
    const clone = scene.clone(true)
    applyObsidianMaterial(clone)
    return clone
  }, [scene])

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    const localPoint = model.worldToLocal(e.point.clone())
    const result = calculateBodyPart(localPoint)
    onCoordinateClick(localPoint, result)
  }

  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
      <Center top={false} scale={1.5}>
        <group>
          <primitive object={model} onClick={handleClick} />

          {markerPos && (
            <mesh position={[markerPos.x, markerPos.y, markerPos.z]}>
              <sphereGeometry args={[0.04, 16, 16]} />
              <meshBasicMaterial color="#C6A76F" />
            </mesh>
          )}
        </group>
      </Center>
    </Float>
  )
}

export default function HumanoidModel(props: HumanoidModelProps) {
  return <HumanoidModelInner key={props.anatomy} {...props} />
}
