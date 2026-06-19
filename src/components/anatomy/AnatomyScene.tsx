'use client'

import { Suspense, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { AnatomyType } from '@/constants'
import type { BodyPartResult } from '@/lib/anatomy'
import HumanoidModel from './HumanoidModel'
import type { Vector3 } from 'three'

export interface RotationCoords {
  x: string
  y: string
  z: string
}

interface AnatomySceneProps {
  anatomy: AnatomyType
  markerPos: Vector3 | null
  onCoordinateClick: (localPoint: Vector3, result: BodyPartResult) => void
  onRotationChange: (coords: RotationCoords) => void
}

function SceneContent({
  anatomy,
  markerPos,
  onCoordinateClick,
  onRotationChange,
}: AnatomySceneProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null)

  useFrame(() => {
    const controls = controlsRef.current
    if (!controls) return

    onRotationChange({
      x: controls.getPolarAngle().toFixed(4),
      y: controls.getAzimuthalAngle().toFixed(4),
      z: (controls.getAzimuthalAngle() * 0.5).toFixed(4),
    })
  })

  return (
    <>
      <ambientLight intensity={1.5} />
      <directionalLight position={[5, 5, 5]} intensity={3} color="#C6A76F" />

      <Suspense fallback={null}>
        <Environment preset="city" />
        <HumanoidModel
          anatomy={anatomy}
          markerPos={markerPos}
          onCoordinateClick={onCoordinateClick}
        />
      </Suspense>

      <OrbitControls
        ref={controlsRef}
        enableZoom={false}
        autoRotate
        autoRotateSpeed={0.5}
        enablePan={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 1.5}
        target={[0, 0, 0]}
      />
    </>
  )
}

export default function AnatomyScene(props: AnatomySceneProps) {
  return (
    <Canvas
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0.5, 4], fov: 42, near: 0.1, far: 100 }}
      dpr={[1, 2]}
      style={{ background: 'transparent' }}
    >
      <SceneContent {...props} />
    </Canvas>
  )
}
