import { Canvas, useLoader } from '@react-three/fiber'
import { useGLTF, Environment, OrbitControls, useTexture } from '@react-three/drei'
import { Suspense, useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader'

function Scene() {
  const house = useGLTF('/house_final.glb')
  const backdrop = useGLTF('/studio_backdrop.glb')

  const roofMap = useTexture('/textures/rubber_tiles_diff_2k.jpg')
  const roofNormal = useLoader(EXRLoader, '/textures/rubber_tiles_nor_gl_2k.exr')
  const roofRough = useLoader(EXRLoader, '/textures/rubber_tiles_rough_2k.exr')

  const wallMap = useTexture('/textures/synthetic_wood_diff_2k.jpg')
  const wallNormal = useLoader(EXRLoader, '/textures/synthetic_wood_nor_gl_2k.exr')
  const wallRough = useLoader(EXRLoader, '/textures/synthetic_wood_rough_2k.exr')

  useEffect(() => {
    const exrTextures = [roofNormal, roofRough, wallNormal, wallRough]
    exrTextures.forEach((t) => {
      if (t) {
        t.type = THREE.HalfFloatType
        t.needsUpdate = true
      }
    })

    
    if (roofMap && roofNormal && roofRough) {
      ;[roofMap, roofNormal, roofRough].forEach((t) => {
        t.wrapS = t.wrapT = THREE.RepeatWrapping
        t.repeat.set(2, 2) 
        t.generateMipmaps = true
        t.minFilter = THREE.LinearMipmapLinearFilter
        t.anisotropy = 16 
      })
    }

    if (wallMap && wallNormal && wallRough) {
      ;[wallMap, wallNormal, wallRough].forEach((t) => {
        t.wrapS = t.wrapT = THREE.RepeatWrapping
        t.repeat.set(4, 4) 
        t.generateMipmaps = true
        t.minFilter = THREE.LinearMipmapLinearFilter
        t.anisotropy = 16
      })
    }
  }, [roofMap, roofNormal, roofRough, wallMap, wallNormal, wallRough])

  const roofMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      map: roofMap,
      normalMap: roofNormal,
      normalScale: new THREE.Vector2(0.4, 0.4), 
      roughnessMap: roofRough,
      roughness: 1.0,
      metalness: 0.0,
      color: new THREE.Color('#ffffff')
    })
  }, [roofMap, roofNormal, roofRough])

  const wallMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      map: wallMap,
      normalMap: wallNormal,
      roughnessMap: wallRough,
      roughness: 1.0,
      metalness: 0.0,
      color: new THREE.Color('#ffffff')
    })
  }, [wallMap, wallNormal, wallRough])

  useEffect(() => {
    if (!house.scene) return

    house.scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true
        child.receiveShadow = true

        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach((mat, index) => {
              const matName = mat.name.toLowerCase()
              if (matName.includes('roof')) child.material[index] = roofMaterial
              if (matName.includes('siding') || matName.includes('facade')) child.material[index] = wallMaterial
            })
          } else {
            const matName = child.material.name.toLowerCase()
            if (matName.includes('roof')) child.material = roofMaterial
            if (matName.includes('siding') || matName.includes('facade')) child.material = wallMaterial
          }
        }
      }
    })
  }, [house, roofMaterial, wallMaterial])

  useEffect(() => {
    if (backdrop.scene) {
      backdrop.scene.traverse((child) => {
        if (child.isMesh) child.receiveShadow = true
      })
    }
  }, [backdrop])

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight 
        position={[20, 30, 20]} 
        intensity={2.2} 
        castShadow 
        shadow-mapSize={[2048, 2048]} 
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-15, 15, -15]} intensity={0.5} />

      <primitive object={house.scene} position={[0, 0, 0]} />
      <primitive object={backdrop.scene} position={[0, 0, 0]} />

      <Environment files="/golden_gate_hills_4k.exr" background={false} />
      <OrbitControls 
  enableDamping={true} 
  dampingFactor={0.05} 
  minDistance={5} 
  maxDistance={60} 
  minPolarAngle={0} 
  maxPolarAngle={Math.PI / 2.1} 
  enablePan={false}
/>
    </>
  )
}

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', backgroundColor: '#1a1a1a' }}>
      <Canvas 
        camera={{ position: [20, 15, 30], fov: 45 }} 
        shadows={{ type: THREE.PCFShadowMap }} 
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  )
}