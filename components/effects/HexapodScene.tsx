'use client'

import { ContactShadows, Environment, Grid, Lightformer } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import type * as THREE from 'three'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { markAssetReady } from '@/lib/loading'
import { hasWebGL, isCoarsePointer } from '@/lib/webgl'
import { HexapodModel, type HexapodInteraction } from './HexapodModel'

interface HexapodSceneProps {
  /** Pauses rendering when false (e.g. hero is fully covered). */
  active: boolean
  /** Triggers the boot-up animation. */
  powered: boolean
  onActiveChange?: (active: boolean) => void
}

function GroundMarks() {
  const arcRef = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    if (arcRef.current) arcRef.current.rotation.z += delta * 0.25
  })
  return (
    <group rotation-x={-Math.PI / 2} position-y={0.004}>
      <mesh>
        <ringGeometry args={[2.62, 2.64, 128]} />
        <meshBasicMaterial color="#ff5a1f" transparent opacity={0.45} />
      </mesh>
      <mesh>
        <ringGeometry args={[3.4, 3.41, 128]} />
        <meshBasicMaterial color="#a3a3a3" transparent opacity={0.15} />
      </mesh>
      <mesh ref={arcRef}>
        <ringGeometry args={[2.72, 2.78, 64, 1, 0, Math.PI / 4]} />
        <meshBasicMaterial color="#ff5a1f" transparent opacity={0.8} />
      </mesh>
    </group>
  )
}

function Fallback() {
  useEffect(() => markAssetReady('hexapod'), [])
  return (
    <div className="flex size-full items-center justify-center">
      <p className="text-meta border border-line px-4 py-3 text-muted-foreground">
        3D VIEW UNAVAILABLE — WEBGL IS DISABLED IN THIS BROWSER
      </p>
    </div>
  )
}

const emptySubscribe = () => () => {}

export default function HexapodScene({ active, powered, onActiveChange }: HexapodSceneProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const supported = useSyncExternalStore(
    emptySubscribe,
    () => (hasWebGL() ? 'ready' : 'unsupported'),
    () => 'pending',
  )
  const coarse = useSyncExternalStore(
    emptySubscribe,
    () => isCoarsePointer(),
    () => false,
  )
  const interaction = useRef<HexapodInteraction>({
    hover: false,
    touchUntil: 0,
    pointer: { x: 0, y: 0 },
    coarse: false,
    reduced: false,
    power: 0,
  })

  useEffect(() => {
    interaction.current.coarse = coarse
    interaction.current.reduced = prefersReducedMotion()
  }, [coarse])

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const rect = wrapRef.current?.getBoundingClientRect()
      if (!rect) return
      interaction.current.pointer.x = gsap.utils.clamp(-1.5, 1.5, ((event.clientX - rect.left) / rect.width) * 2 - 1)
      interaction.current.pointer.y = gsap.utils.clamp(-1.5, 1.5, -(((event.clientY - rect.top) / rect.height) * 2 - 1))
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useEffect(() => {
    if (!powered) return
    const tween = gsap.to(interaction.current, {
      power: 1,
      duration: interaction.current.reduced ? 0.01 : 1.8,
      ease: 'power3.inOut',
      delay: 0.2,
    })
    return () => {
      tween.kill()
    }
  }, [powered])

  useEffect(() => {
    if (!coarse) return
    let timer = 0
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') return
      interaction.current.touchUntil = performance.now() + 4000
      onActiveChange?.(true)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => onActiveChange?.(false), 4000)
    }
    const el = wrapRef.current
    el?.addEventListener('pointerdown', onDown)
    return () => {
      el?.removeEventListener('pointerdown', onDown)
      window.clearTimeout(timer)
    }
  }, [coarse, onActiveChange])

  if (supported === 'pending') return <div className="size-full" aria-hidden="true" />
  if (supported === 'unsupported') return <Fallback />

  return (
    <div
      ref={wrapRef}
      className="size-full touch-pan-y"
      role="img"
      aria-label="Interactive 3D hexapod robot. Hover or tap to activate it."
      onPointerEnter={(event) => {
        if (event.pointerType !== 'mouse') return
        interaction.current.hover = true
        onActiveChange?.(true)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'mouse') return
        interaction.current.hover = false
        onActiveChange?.(false)
      }}
    >
      <Canvas
        frameloop={active ? 'always' : 'never'}
        dpr={[1, coarse ? 1.25 : 1.75]}
        camera={{ position: [6.4, 4.6, 7.8], fov: 30, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl, camera }) => {
          gl.setClearColor(0x000000, 0)
          camera.lookAt(0, 0.55, 0)
          markAssetReady('hexapod')
        }}
      >
        <ambientLight intensity={0.25} />
        <directionalLight position={[4, 8, 6]} intensity={2.4} />
        <directionalLight position={[-6, 3, -2]} intensity={0.5} color="#e5e5e5" />
        <pointLight position={[-2.8, 1.8, -3]} color="#ff5a1f" intensity={22} distance={10} decay={2} />
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={3} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
          <Lightformer form="rect" intensity={1.5} position={[6, 2, 3]} rotation-y={-Math.PI / 2} scale={[6, 2, 1]} />
          <Lightformer form="rect" color="#ff5a1f" intensity={2.5} position={[-6, 1.5, -2]} rotation-y={Math.PI / 2} scale={[4, 1, 1]} />
        </Environment>

        <HexapodModel interaction={interaction} />

        <Grid
          args={[20, 20]}
          cellSize={0.5}
          cellThickness={0.6}
          cellColor="#1c1c1c"
          sectionSize={2}
          sectionThickness={1}
          sectionColor="#333333"
          fadeDistance={15}
          fadeStrength={1.6}
          infiniteGrid
        />
        <ContactShadows position={[0, 0.006, 0]} opacity={0.75} scale={10} blur={2.2} far={3} resolution={512} color="#000000" />
        <GroundMarks />
      </Canvas>
    </div>
  )
}
