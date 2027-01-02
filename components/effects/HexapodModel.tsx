'use client'

import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'

export interface HexapodInteraction {
  hover: boolean
  touchUntil: number
  pointer: { x: number; y: number }
  coarse: boolean
  reduced: boolean
  power: number
}

const MOUNT_RADIUS = 0.9
const COXA = 0.28
const FEMUR = 0.95
const TIBIA = 1.25
const REST_REACH = 1.02
const REST_HEIGHT = 0.735
const CROUCH_HEIGHT = 0.42
const BASE_YAW = 0.42
const LEG_ANGLES = [35, 90, 145, -35, -90, -145].map((deg) => THREE.MathUtils.degToRad(deg))

const { clamp, damp } = THREE.MathUtils

/** Two-link planar IK. `h` is horizontal reach from the femur joint, `v` is vertical offset (negative = below). */
function solveLeg(h: number, v: number) {
  const d = clamp(Math.hypot(h, v), 0.3, FEMUR + TIBIA - 0.01)
  const alpha = Math.atan2(-v, h)
  const beta = Math.acos(clamp((FEMUR * FEMUR + d * d - TIBIA * TIBIA) / (2 * FEMUR * d), -1, 1))
  const gamma = Math.acos(clamp((FEMUR * FEMUR + TIBIA * TIBIA - d * d) / (2 * FEMUR * TIBIA), -1, 1))
  return { femur: alpha - beta, tibia: Math.PI - gamma }
}

function useStaticMaterials() {
  const materials = useMemo(
    () => ({
      body: new THREE.MeshStandardMaterial({ color: '#121212', metalness: 0.85, roughness: 0.34 }),
      steel: new THREE.MeshStandardMaterial({ color: '#8d9095', metalness: 1, roughness: 0.26 }),
      steelDark: new THREE.MeshStandardMaterial({ color: '#3a3c40', metalness: 0.9, roughness: 0.42 }),
      rubber: new THREE.MeshStandardMaterial({ color: '#080808', metalness: 0.1, roughness: 0.9 }),
    }),
    [],
  )
  useEffect(() => () => Object.values(materials).forEach((m) => m.dispose()), [materials])
  return materials
}

type StaticMaterials = ReturnType<typeof useStaticMaterials>
type LegPart = 'coxa' | 'femur' | 'tibia'

interface LegRefs {
  coxa: (THREE.Group | null)[]
  femur: (THREE.Group | null)[]
  tibia: (THREE.Group | null)[]
}

function Leg({
  index,
  angle,
  materials,
  onPartRef,
  onStripRef,
}: {
  index: number
  angle: number
  materials: StaticMaterials
  onPartRef: (index: number, part: LegPart, el: THREE.Group | null) => void
  onStripRef: (key: string, mat: THREE.MeshStandardMaterial | null) => void
}) {
  return (
    <group position={[Math.sin(angle) * MOUNT_RADIUS, 0, Math.cos(angle) * MOUNT_RADIUS]} rotation-y={angle}>
      <group ref={(el) => onPartRef(index, 'coxa', el)}>
        <mesh material={materials.steelDark}>
          <cylinderGeometry args={[0.13, 0.13, 0.24, 20]} />
        </mesh>
        <mesh material={materials.steel} position-y={0.13}>
          <cylinderGeometry args={[0.07, 0.07, 0.03, 16]} />
        </mesh>
        <mesh material={materials.body} position-z={COXA / 2}>
          <boxGeometry args={[0.17, 0.13, COXA]} />
        </mesh>

        <group position-z={COXA} ref={(el) => onPartRef(index, 'femur', el)}>
          <mesh material={materials.steel} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.1, 0.1, 0.26, 20]} />
          </mesh>
          <mesh material={materials.body} position-z={FEMUR / 2}>
            <boxGeometry args={[0.12, 0.15, FEMUR]} />
          </mesh>
          <mesh position={[0, 0.078, FEMUR / 2]}>
            <boxGeometry args={[0.04, 0.012, FEMUR * 0.6]} />
            <meshStandardMaterial
              ref={(m) => onStripRef(`femur-${index}`, m)}
              color="#ff5a1f"
              emissive="#ff5a1f"
              emissiveIntensity={0.4}
              toneMapped={false}
            />
          </mesh>
          <mesh material={materials.steel} position={[0, -0.1, FEMUR / 2]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.022, 0.022, FEMUR * 0.7, 10]} />
          </mesh>

          <group position-z={FEMUR} ref={(el) => onPartRef(index, 'tibia', el)}>
            <mesh material={materials.steel} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.09, 0.09, 0.22, 20]} />
            </mesh>
            <mesh material={materials.body} position-z={TIBIA / 2} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.035, 0.075, TIBIA, 12]} />
            </mesh>
            <mesh position-z={0.18} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.078, 0.078, 0.018, 16]} />
              <meshStandardMaterial
                ref={(m) => onStripRef(`tibia-${index}`, m)}
                color="#ff5a1f"
                emissive="#ff5a1f"
                emissiveIntensity={0.4}
                toneMapped={false}
              />
            </mesh>
            <mesh material={materials.rubber} position-z={TIBIA}>
              <sphereGeometry args={[0.06, 16, 12]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  )
}

export function HexapodModel({ interaction }: { interaction: RefObject<HexapodInteraction> }) {
  const materials = useStaticMaterials()
  const rootRef = useRef<THREE.Group>(null)
  const bodyRef = useRef<THREE.Group>(null)
  const headRef = useRef<THREE.Group>(null)
  const eyeLightRef = useRef<THREE.PointLight>(null)
  const legRefs = useRef<LegRefs>({ coxa: [], femur: [], tibia: [] })
  const eyeMats = useRef<Map<string, THREE.MeshStandardMaterial>>(new Map())
  const stripMats = useRef<Map<string, THREE.MeshStandardMaterial>>(new Map())
  const activation = useRef(0)
  const gait = useRef(0)

  const handlePartRef = useCallback((index: number, part: LegPart, el: THREE.Group | null) => {
    legRefs.current[part][index] = el
  }, [])

  const handleEyeRef = useCallback((key: string, mat: THREE.MeshStandardMaterial | null) => {
    if (mat) eyeMats.current.set(key, mat)
    else eyeMats.current.delete(key)
  }, [])

  const handleStripRef = useCallback((key: string, mat: THREE.MeshStandardMaterial | null) => {
    if (mat) stripMats.current.set(key, mat)
    else stripMats.current.delete(key)
  }, [])

  useFrame((state, delta) => {
    const root = rootRef.current
    const body = bodyRef.current
    const head = headRef.current
    if (!root || !body || !head) return

    const it = interaction.current
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const touching = performance.now() < it.touchUntil
    const target = it.hover || touching ? 1 : it.coarse ? 0.25 : 0
    activation.current = damp(activation.current, target, 3, dt)

    const power = it.power
    const a = activation.current * power
    const motion = it.reduced ? 0 : 1
    const idle = (1 - a) * motion * power
    const { x: px, y: py } = it.pointer

    gait.current += dt * (0.8 + a * 4.5) * motion

    const yawTarget = BASE_YAW + px * 0.55 * (0.25 + a * 0.75) + Math.sin(t * 0.35) * 0.06 * idle
    root.rotation.y = damp(root.rotation.y, yawTarget, 2.5, dt)

    const bodyY = CROUCH_HEIGHT + (REST_HEIGHT - CROUCH_HEIGHT) * power + 0.14 * a + Math.sin(t * 1.8) * 0.012 * motion
    body.position.y = bodyY
    body.rotation.x = damp(body.rotation.x, -py * 0.08 * a, 3, dt)
    body.rotation.z = damp(body.rotation.z, px * 0.05 * a + Math.sin(gait.current * 2) * 0.015 * a, 3, dt)

    head.rotation.y = damp(head.rotation.y, px * 0.6 * (0.3 + a * 0.7) + Math.sin(t * 0.7) * 0.3 * idle, 4, dt)
    head.rotation.x = damp(head.rotation.x, -py * 0.3 * a, 4, dt)

    const flicker = 0.92 + 0.08 * Math.sin(t * 7)
    const eyeIntensity = (0.3 + 2 * power + 6 * a) * flicker
    const stripIntensity = 0.25 + 1.1 * power + 2.4 * a
    eyeMats.current.forEach((mat) => {
      mat.emissiveIntensity = eyeIntensity
    })
    stripMats.current.forEach((mat) => {
      mat.emissiveIntensity = stripIntensity
    })
    if (eyeLightRef.current) eyeLightRef.current.intensity = (0.4 + 5 * a) * power

    const legs = legRefs.current
    for (let i = 0; i < LEG_ANGLES.length; i++) {
      const coxa = legs.coxa[i]
      const femur = legs.femur[i]
      const tibia = legs.tibia[i]
      if (!coxa || !femur || !tibia) continue
      const phase = gait.current + (i % 2 === 0 ? 0 : Math.PI)
      const amp = a * motion
      coxa.rotation.y = Math.sin(phase) * 0.22 * amp
      const lift = Math.max(0, Math.cos(phase)) * 0.22 * amp
      const solved = solveLeg(REST_REACH + 0.05 * a, -bodyY + lift)
      femur.rotation.x = solved.femur
      tibia.rotation.x = solved.tibia
    }
  })

  return (
    <group ref={rootRef} rotation-y={BASE_YAW}>
      <group ref={bodyRef} position-y={CROUCH_HEIGHT}>
        <mesh material={materials.body} rotation-y={Math.PI / 6}>
          <cylinderGeometry args={[0.95, 1.05, 0.32, 6]} />
        </mesh>
        <mesh rotation-y={Math.PI / 6}>
          <cylinderGeometry args={[1.008, 1.008, 0.028, 6, 1, true]} />
          <meshStandardMaterial
            ref={(m) => handleStripRef('chassis', m)}
            color="#ff5a1f"
            emissive="#ff5a1f"
            emissiveIntensity={0.4}
            toneMapped={false}
          />
        </mesh>
        <mesh material={materials.steel} position-y={0.2} rotation-y={Math.PI / 6}>
          <cylinderGeometry args={[0.84, 0.9, 0.08, 6]} />
        </mesh>
        <mesh material={materials.steelDark} position-y={-0.21} rotation-y={Math.PI / 6}>
          <cylinderGeometry args={[0.72, 0.62, 0.1, 6]} />
        </mesh>

        <RoundedBox args={[0.72, 0.18, 0.5]} radius={0.04} position={[0, 0.32, -0.15]} material={materials.body} />
        {[-0.24, -0.08, 0.08, 0.24].map((x) => (
          <mesh key={x} material={materials.steelDark} position={[x, 0.415, -0.15]}>
            <boxGeometry args={[0.06, 0.012, 0.4]} />
          </mesh>
        ))}

        {Array.from({ length: 6 }, (_, i) => {
          const angle = (i / 6) * Math.PI * 2
          return (
            <mesh key={i} material={materials.steel} position={[Math.sin(angle) * 0.72, 0.25, Math.cos(angle) * 0.72]}>
              <cylinderGeometry args={[0.035, 0.035, 0.03, 10]} />
            </mesh>
          )
        })}

        <group position={[0.38, 0.42, -0.45]}>
          <mesh material={materials.steelDark} position-y={0.22}>
            <cylinderGeometry args={[0.012, 0.012, 0.44, 8]} />
          </mesh>
          <mesh position-y={0.46}>
            <sphereGeometry args={[0.03, 12, 10]} />
            <meshStandardMaterial
              ref={(m) => handleEyeRef('antenna', m)}
              color="#ff7838"
              emissive="#ff5a1f"
              emissiveIntensity={0.4}
              toneMapped={false}
            />
          </mesh>
        </group>

        <group ref={headRef} position={[0, 0.24, 0.82]}>
          <mesh material={materials.steelDark} position-y={0.04}>
            <cylinderGeometry args={[0.12, 0.14, 0.16, 16]} />
          </mesh>
          <RoundedBox args={[0.62, 0.3, 0.46]} radius={0.06} position={[0, 0.2, 0.1]} material={materials.body} />
          <mesh material={materials.rubber} position={[0, 0.21, 0.335]}>
            <boxGeometry args={[0.5, 0.12, 0.02]} />
          </mesh>
          {[-0.13, 0.13].map((x) => (
            <mesh key={x} position={[x, 0.21, 0.35]} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.045, 0.045, 0.02, 20]} />
              <meshStandardMaterial
                ref={(m) => handleEyeRef(`eye-${x}`, m)}
                color="#ff7838"
                emissive="#ff5a1f"
                emissiveIntensity={0.4}
                toneMapped={false}
              />
            </mesh>
          ))}
          <mesh material={materials.steel} position={[0, 0.38, 0.05]}>
            <cylinderGeometry args={[0.08, 0.08, 0.06, 20]} />
          </mesh>
          <pointLight ref={eyeLightRef} position={[0, 0.2, 0.6]} color="#ff5a1f" intensity={0} distance={3} decay={2} />
        </group>

        {LEG_ANGLES.map((angle, i) => (
          <Leg
            key={i}
            index={i}
            angle={angle}
            materials={materials}
            onPartRef={handlePartRef}
            onStripRef={handleStripRef}
          />
        ))}
      </group>
    </group>
  )
}
