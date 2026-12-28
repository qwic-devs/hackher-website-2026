import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, OrbitControls, useProgress } from '@react-three/drei'
import * as THREE from 'three'
import { HAIR_STYLES } from '../data/hairstyles.js'
import { makeFaceMaterial } from './faceMaterial.js'

function Head({ skinTone, eyeColor, lipColor }) {
  const { scene } = useGLTF('/models/head.glb')
  const colors = useMemo(() => ({
    uSkin: { value: new THREE.Color() },
    uEye: { value: new THREE.Color() },
    uLip: { value: new THREE.Color() },
  }), [])

  useEffect(() => {
    scene.updateWorldMatrix(true, true)
    const rootInverse = scene.matrixWorld.clone().invert()
    scene.traverse((obj) => {
      if (!obj.isMesh) return
      obj.frustumCulled = false
      obj.material = makeFaceMaterial(colors, rootInverse.clone().multiply(obj.matrixWorld))
    })
  }, [scene, colors])

  useEffect(() => {
    colors.uSkin.value.set(skinTone)
    colors.uEye.value.set(eyeColor)
    colors.uLip.value.set(lipColor)
  }, [colors, skinTone, eyeColor, lipColor])

  return <primitive object={scene} />
}

function Hair({ hairStyle, hairColor }) {
  const { scene } = useGLTF('/models/hairs_fem.glb')
  const style = HAIR_STYLES.find((s) => s.id === hairStyle) ?? HAIR_STYLES[0]

  // Centre the chosen hair on its own origin and work out its size.
  const { geometry, size } = useMemo(() => {
    const meshes = []
    scene.traverse((obj) => obj.isMesh && meshes.push(obj))
    const geometry = meshes[style.mesh].geometry.clone()
    geometry.center()
    geometry.computeBoundingBox()
    const s = geometry.boundingBox.getSize(new THREE.Vector3())
    return { geometry, size: Math.max(s.x, s.y, s.z) || 1 }
  }, [scene, style])

  return (
    <mesh geometry={geometry} position={style.pos} rotation={[0, 4.75, 0]} scale={style.scale / size} frustumCulled={false}>
      <meshStandardMaterial color={hairColor} roughness={0.42} metalness={0.06} side={THREE.DoubleSide} />
    </mesh>
  )
}

// Gentle idle sway.
function Sway({ still, children }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    ref.current.rotation.y = still ? 0 : Math.sin(clock.elapsedTime * 0.5) * 0.06
  })
  return <group ref={ref} scale={0.55}>{children}</group>
}

// `still` shows a front-facing portrait that can't be dragged.
export default function AvatarModel({ character, still = false }) {
  const { active } = useProgress()
  return (
    <>
    {active && <p className="loading" role="status">Loading…</p>}
<Canvas camera={{ position: [0, -0.15, 7], fov: 30 }} gl={{ alpha: true }} resize={{ offsetSize: true }}>      <ambientLight intensity={0.55} />
      <directionalLight position={[-2, 3, 3]} intensity={2.2} color="#fff1e0" />
      <directionalLight position={[2, -1, 2]} intensity={0.9} color="#7c3aed" />
      <directionalLight position={[0, 2, -3]} intensity={2.2} color="#ff5fc8" />

      <Suspense fallback={null}>
        <Sway still={still}>
          <group position={[-1.29, -0.28, -1.56]}>
            <Head {...character} />
            <Hair {...character} />
          </group>
        </Sway>
      </Suspense>

      {!still && <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI / 2.4}
        maxPolarAngle={Math.PI / 1.7}
        minAzimuthAngle={-0.4}
        maxAzimuthAngle={0.4}
      />}
    </Canvas>
    </>
  )
}