import { Mesh, MeshPhysicalMaterial, Object3D, SkinnedMesh } from 'three'

export function createObsidianMaterial(): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({
    color: '#2A2A2A',
    metalness: 0.9,
    roughness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.5,
    emissive: '#000000',
    emissiveIntensity: 0,
  })
}

export function applyObsidianMaterial(root: Object3D): void {
  root.traverse((child) => {
    if (child instanceof Mesh || child instanceof SkinnedMesh) {
      child.material = createObsidianMaterial()
    }
  })
}
