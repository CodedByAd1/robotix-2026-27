'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import * as THREE from 'three'
import { GALLERY_ITEMS, type GalleryItem } from '@/data/content'
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { refreshCursor } from '@/lib/loading'
import { cn } from '@/lib/utils'
import { hasWebGL, isCoarsePointer } from '@/lib/webgl'
import {
  CORRIDOR_AHEAD,
  CORRIDOR_SPACING,
  createCorridor,
} from './Corridor'
import { GalleryIndex } from './GalleryIndex'
import { GalleryOverlay } from './GalleryOverlay'
import {
  createPanelPiece,
  type PanelPiece,
  placePiece,
  pointInPolygon,
  projectPieceOutline,
} from './GalleryPanel'

function FallbackGrid({
  items,
  selectedIndex,
  onSelect,
  onClose,
  onStep,
}: {
  items: GalleryItem[]
  selectedIndex: number | null
  onSelect: (index: number) => void
  onClose: () => void
  onStep: (delta: number) => void
}) {
  const selected = selectedIndex !== null ? items[selectedIndex] : null
  const nextItem =
    selectedIndex !== null ? items[(selectedIndex + 1) % items.length] : null

  return (
    <div className="relative min-h-[70vh] px-gutter py-12">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(idx)}
            data-cursor="gallery"
            data-cursor-label="VIEW"
            className="group flex flex-col border border-line bg-ink text-left transition-colors hover:border-primary"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-charcoal">
              <Image
                src={item.image}
                alt={item.alt}
                fill
                sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                className="object-cover grayscale transition-all duration-500 group-hover:scale-105 group-hover:grayscale-0"
              />
            </div>
            <div className="flex items-center justify-between p-4">
              <div>
                <span className="text-meta text-[10px] text-primary">
                  {String(idx + 1).padStart(2, '0')} {'//'} {item.category.toUpperCase()}
                </span>
                <p className="font-display text-lg font-bold">{item.title}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
      <GalleryOverlay
        item={selected}
        nextItem={nextItem}
        index={selectedIndex ?? 0}
        total={items.length}
        onClose={onClose}
        onPrev={() => onStep(-1)}
        onNext={() => onStep(1)}
      />
    </div>
  )
}

const emptySubscribe = () => () => {}

export function GalleryEngine() {
  const outerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const clientWebgl = useSyncExternalStore(
    emptySubscribe,
    () => (hasWebGL() ? 'ready' : 'fallback'),
    () => 'pending',
  )
  const [contextLost, setContextLost] = useState(false)
  const webglState = contextLost ? 'fallback' : clientWebgl

  const [activeIndex, setActiveIndex] = useState(0)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [walked, setWalked] = useState(false)

  const scrollCamRef = useRef(0)
  const manualOffsetRef = useRef(0)
  const inViewRef = useRef(true)

  const engineApiRef = useRef<{
    walkTo: (idx: number) => void
    step: (dir: number) => void
    open: (idx: number) => void
  } | null>(null)

  const openItem = useCallback((idx: number | null) => {
    setSelectedIndex(idx)
    setHoveredIndex(null)
    if (idx !== null) {
      setActiveIndex(idx)
      setWalked(true)
      engineApiRef.current?.open(idx)
    } else {
      engineApiRef.current?.open(-1)
    }
    refreshCursor()
  }, [])

  const stepSelected = useCallback(
    (delta: number) => {
      const current = selectedIndex ?? activeIndex
      const next = (current + delta + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
      engineApiRef.current?.walkTo(next)
      openItem(next)
    },
    [selectedIndex, activeIndex, openItem],
  )

  const jumpToIndex = useCallback(
    (idx: number) => {
      setWalked(true)
      engineApiRef.current?.walkTo(idx)
      setActiveIndex(idx)
      if (selectedIndex !== null) {
        openItem(idx)
      }
    },
    [selectedIndex, openItem],
  )

  // Keyboard navigation while viewing or focused on the gallery
  useEffect(() => {
    if (selectedIndex === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') openItem(null)
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault()
        stepSelected(1)
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        stepSelected(-1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedIndex, openItem, stepSelected])

  // ScrollTrigger pinning drives corridor walk smoothly with page scroll
  useGSAP(
    () => {
      if (webglState !== 'ready') return
      const stage = stageRef.current
      if (!stage) return

      const totalWalk = (GALLERY_ITEMS.length - 1) * CORRIDOR_SPACING
      const mm = gsap.matchMedia()
      mm.add(
        {
          desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
          mobile: '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
        },
        (ctx) => {
          const { desktop } = ctx.conditions as { desktop: boolean }
          ScrollTrigger.create({
            trigger: stage,
            start: 'top top',
            end: () => `+=${Math.round(window.innerHeight * (desktop ? 2.8 : 1.5))}`,
            pin: true,
            scrub: 0.6,
            onUpdate: (self) => {
              scrollCamRef.current = self.progress * totalWalk
              if (self.progress > 0.03) setWalked(true)
            },
          })
        },
      )

      ScrollTrigger.refresh()
      return () => mm.revert()
    },
    { scope: outerRef, dependencies: [webglState] },
  )

  // Pause WebGL render loop when gallery is scrolled offscreen
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting
      },
      { threshold: 0.01 },
    )
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  // Three.js curved corridor engine (ported from NullSignal reference)
  useEffect(() => {
    if (webglState !== 'ready') return
    const canvas = canvasRef.current
    if (!canvas) return

    const coarse = isCoarsePointer()
    const reduced = prefersReducedMotion()
    const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.25 : 1.75)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !coarse,
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      queueMicrotask(() => setContextLost(true))
      return
    }

    renderer.outputColorSpace = THREE.LinearSRGBColorSpace
    renderer.setPixelRatio(dpr)
    renderer.setClearColor(0x050505, 1)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 200)

    const corridor = createCorridor(dpr, coarse)
    scene.add(corridor.mesh)

    const segs = coarse ? 18 : 36
    const sharedGeo = new THREE.PlaneGeometry(1, 1, segs, segs)
    const loader = new THREE.TextureLoader()
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy()
    const loopLength = GALLERY_ITEMS.length * CORRIDOR_SPACING

    const pieces: PanelPiece[] = GALLERY_ITEMS.map((item, i) => {
      const piece = createPanelPiece(
        item,
        i,
        i * CORRIDOR_SPACING + CORRIDOR_AHEAD,
        sharedGeo,
        loader,
        maxAnisotropy,
      )
      scene.add(piece.mesh)
      return piece
    })

    // Subtle secondary architectural plates on opposite surfaces for corridor depth
    const decorOffsets = [1.55, 4.5, 8.5]
    const decor: PanelPiece[] = decorOffsets.map((k, n) => {
      const item = GALLERY_ITEMS[n % GALLERY_ITEMS.length]
      const pc = createPanelPiece(
        item,
        n,
        (k % GALLERY_ITEMS.length) * CORRIDOR_SPACING + CORRIDOR_AHEAD,
        sharedGeo,
        loader,
        maxAnisotropy,
        { side: n % 2 ? 'floor' : 'ceiling', ratio: 1.85, decor: true },
      )
      scene.add(pc.mesh)
      return pc
    })

    const allPieces = [...pieces, ...decor]

    // Foreground dimming veil when a piece detaches to camera
    const veilGeo = new THREE.PlaneGeometry(2, 2)
    const veilMat = new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: { uA: { value: 0 } },
      vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'uniform float uA; void main() { gl_FragColor = vec4(0.0196, 0.0196, 0.0196, uA); }',
    })
    const veil = new THREE.Mesh(veilGeo, veilMat)
    veil.frustumCulled = false
    veil.renderOrder = 5
    scene.add(veil)

    let W = 1
    let H = 1
    let cam = -5
    let active = -1
    let opened = -1
    let hover = -1
    let raf = 0
    let last = performance.now()
    let drag: { x: number; y: number; moved: number } | null = null
    const mouse = { x: 0, y: 0, sx: 0, sy: 0, px: -1, py: -1, ndcX: 0, ndcY: 0, hover: 0, hoverTarget: 0 }

    const wrap = (v: number) =>
      ((((v + CORRIDOR_SPACING) % loopLength) + loopLength) % loopLength) - CORRIDOR_SPACING

    const resize = () => {
      W = Math.max(1, canvas.clientWidth)
      H = Math.max(1, canvas.clientHeight)
      renderer.setSize(W, H, false)
      camera.aspect = W / H
      const wide = Math.tan((35 * Math.PI) / 180) * 1.45
      const v =
        (2 *
          Math.atan(
            Math.max(Math.tan((35 * Math.PI) / 180), wide / camera.aspect),
          ) *
          180) /
        Math.PI
      camera.fov = Math.min(v, 100)
      camera.updateProjectionMatrix()
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()

    const pick = (x: number, y: number): number => {
      let best = -1
      let depth = Infinity
      for (const pc of pieces) {
        const d = (pc.mat.uniforms.uCenter.value as THREE.Vector3).z
        if (d < 0.5 || d > 46 || d >= depth) continue
        if (pointInPolygon(x, y, projectPieceOutline(pc, cam, W, H, camera))) {
          best = pc.i
          depth = d
        }
      }
      return best
    }

    const getTargetCam = () => scrollCamRef.current + manualOffsetRef.current

    const walk = (delta: number) => {
      if (opened >= 0) return
      manualOffsetRef.current += delta
      setWalked(true)
    }

    engineApiRef.current = {
      walkTo(i: number) {
        const len = GALLERY_ITEMS.length
        const currentTarget = getTargetCam()
        const turns = Math.round((currentTarget / CORRIDOR_SPACING - i) / len)
        const desiredTotal = (i + turns * len) * CORRIDOR_SPACING
        manualOffsetRef.current = desiredTotal - scrollCamRef.current
      },
      step(dir: number) {
        const currentTarget = getTargetCam()
        walk(Math.round(currentTarget / CORRIDOR_SPACING + dir) * CORRIDOR_SPACING - currentTarget)
      },
      open(i: number) {
        pieces.forEach((pc) => {
          pc.to = pc.i === i ? 1 : 0
        })
        opened = i
      },
    }

    const localCoords = (e: PointerEvent): [number, number] => {
      const r = canvas.getBoundingClientRect()
      return [e.clientX - r.left, e.clientY - r.top]
    }

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return
      drag = { x: e.clientX, y: e.clientY, moved: 0 }
      try {
        canvas.setPointerCapture(e.pointerId)
      } catch {
        // Ignore capture failure on synthetic events
      }
    }

    const onMove = (e: PointerEvent) => {
      const [x, y] = localCoords(e)
      if (e.pointerType === 'mouse') {
        mouse.px = x
        mouse.py = y
        mouse.x = (x / W) * 2 - 1
        mouse.y = (y / H) * 2 - 1
        mouse.hoverTarget = 1
      }
      if (!drag) return
      const dy = e.clientY - drag.y
      const dx = e.clientX - drag.x
      drag.moved += Math.abs(dx) + Math.abs(dy)
      if (drag.moved > 5) {
        const delta =
          -(Math.abs(dy) > Math.abs(dx) ? dy : dx) *
          (e.pointerType === 'mouse' ? 0.04 : 0.065)
        walk(delta)
      }
      drag.x = e.clientX
      drag.y = e.clientY
    }

    const onUp = (e: PointerEvent) => {
      if (drag && drag.moved < 8) {
        if (opened >= 0) {
          openItem(null)
        } else {
          const [x, y] = localCoords(e)
          const hit = pick(x, y)
          if (hit >= 0) {
            openItem(hit)
          }
        }
      }
      drag = null
    }

    const onCancel = () => {
      drag = null
    }

    const onLeave = () => {
      mouse.px = -1
      mouse.x = 0
      mouse.y = 0
      mouse.hoverTarget = 0
      if (hover !== -1) {
        hover = -1
        setHoveredIndex(null)
        refreshCursor()
      }
    }

    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onCancel)
    canvas.addEventListener('pointerleave', onLeave)

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (document.hidden || !inViewRef.current) {
        last = now
        return
      }

      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const k = (rate: number) => (reduced ? 1 : 1 - Math.exp(-dt * rate))

      const target = getTargetCam()
      cam += (target - cam) * k(4.6)

      mouse.sx += (mouse.x - mouse.sx) * k(3.5)
      mouse.sy += (mouse.y - mouse.sy) * k(3.5)
      const targetNdcX = mouse.px >= 0 ? (mouse.px / W) * 2 - 1 : mouse.ndcX
      const targetNdcY = mouse.py >= 0 ? 1 - (mouse.py / H) * 2 : mouse.ndcY
      mouse.ndcX += (targetNdcX - mouse.ndcX) * k(18)
      mouse.ndcY += (targetNdcY - mouse.ndcY) * k(18)
      mouse.hover += ((opened >= 0 ? 0 : mouse.hoverTarget) - mouse.hover) * k(10)

      camera.rotation.set(-mouse.sy * 0.045, -mouse.sx * 0.075, 0, 'YXZ')
      camera.updateMatrixWorld()

      corridor.update(cam, dpr, mouse.ndcX, mouse.ndcY, mouse.hover, W / H)

      let dim = 0
      for (const pc of allPieces) {
        const d = wrap(pc.offset - cam)
        const u = pc.mat.uniforms
        u.uCam.value = cam
        ;(u.uCenter.value as THREE.Vector3).z = d

        if (pc.fly !== pc.to) {
          const step = reduced ? 1 : dt / 0.42
          pc.fly =
            pc.to > pc.fly
              ? Math.min(pc.to, pc.fly + step)
              : Math.max(pc.to, pc.fly - step)
        }
        u.uFly.value = pc.fly

        const hoverTarget = hover === pc.i && !pc.decor ? 1 : 0
        u.uHover.value += (hoverTarget - u.uHover.value) * k(12)

        pc.mesh.visible = pc.fly > 0 || d < 78
        pc.mesh.renderOrder = pc.fly > 0 ? (pc.to ? 7 : 6) : 1
        pc.mat.depthTest = pc.fly === 0
        if (pc.fly > 0) placePiece(pc, W, H, camera.fov)
        dim = Math.max(dim, pc.fly)
      }

      veilMat.uniforms.uA.value = dim * 0.72

      // Update orange glow points for nearby panels
      let n = 0
      for (const pc of pieces) {
        const d = (pc.mat.uniforms.uCenter.value as THREE.Vector3).z
        if (d > -4 && d < 55 && n < corridor.glow.length) {
          corridor.glow[n++].set(pc.at[0], pc.at[1], d, 1 - pc.fly * 0.7)
        }
      }
      while (n < corridor.glow.length) {
        corridor.glow[n++].w = 0
      }

      const len = GALLERY_ITEMS.length
      const next = ((Math.round(cam / CORRIDOR_SPACING) % len) + len) % len
      if (next !== active) {
        active = next
        setActiveIndex(next)
      }

      const nextHover =
        !coarse && opened < 0 && mouse.px >= 0 && !drag
          ? pick(mouse.px, mouse.py)
          : -1
      if (nextHover !== hover) {
        hover = nextHover
        setHoveredIndex(nextHover >= 0 ? nextHover : null)
        refreshCursor()
      }

      renderer.render(scene, camera)
    }

    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onCancel)
      canvas.removeEventListener('pointerleave', onLeave)
      engineApiRef.current = null

      corridor.dispose()
      allPieces.forEach((p) => p.dispose())
      sharedGeo.dispose()
      veilGeo.dispose()
      veilMat.dispose()
      renderer.dispose()
    }
  }, [webglState, openItem])

  if (webglState === 'fallback') {
    return (
      <FallbackGrid
        items={GALLERY_ITEMS}
        selectedIndex={selectedIndex}
        onSelect={openItem}
        onClose={() => openItem(null)}
        onStep={stepSelected}
      />
    )
  }

  const selectedItem = selectedIndex !== null ? GALLERY_ITEMS[selectedIndex] : null
  const nextItem =
    selectedIndex !== null
      ? GALLERY_ITEMS[(selectedIndex + 1) % GALLERY_ITEMS.length]
      : null
  const activeItem = GALLERY_ITEMS[activeIndex] ?? GALLERY_ITEMS[0]

  return (
    <div ref={outerRef} className="relative">
      <div
        ref={stageRef}
        className="relative h-dvh w-full overflow-hidden border-y border-line bg-background select-none"
      >
      <canvas
        ref={canvasRef}
        aria-label="3D robotics exhibition corridor"
        data-cursor={hoveredIndex !== null && selectedIndex === null ? 'gallery' : 'drag'}
        data-cursor-label={hoveredIndex !== null && selectedIndex === null ? 'VIEW' : 'DRAG'}
        className={cn(
          'absolute inset-0 size-full touch-pan-y cursor-grab active:cursor-grabbing',
          webglState === 'pending' && 'opacity-0',
        )}
      />

      {/* Top HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-gutter pt-20 md:pt-24">
        <div className="flex items-center gap-3 border border-line bg-background/80 px-3 py-1.5 backdrop-blur-sm">
          <span className="size-1.5 bg-primary" aria-hidden="true" />
          <span className="text-meta text-[10px] text-soft">
            CORRIDOR // {String(activeIndex + 1).padStart(2, '0')} OF{' '}
            {String(GALLERY_ITEMS.length).padStart(2, '0')}
          </span>
        </div>

        <span className="text-meta hidden border border-line bg-background/80 px-3 py-1.5 text-[10px] text-muted-foreground backdrop-blur-sm sm:inline-block">
          {hoveredIndex !== null && selectedIndex === null
            ? `OPEN // ${GALLERY_ITEMS[hoveredIndex].title.toUpperCase()}`
            : 'SCROLL OR DRAG CORRIDOR · CLICK FRAME TO OPEN'}
        </span>
      </div>

      {/* Bottom Active Frame Caption (hidden when detail view is open) */}
      {selectedIndex === null && (
        <div className="pointer-events-none absolute inset-x-0 bottom-6 z-20 flex flex-col gap-3 px-gutter sm:bottom-8">
          <div>
            <p className="text-meta text-[11px] text-silver">
              <strong className="text-foreground">
                {String(activeIndex + 1).padStart(2, '0')}
              </strong>{' '}
              / {String(GALLERY_ITEMS.length).padStart(2, '0')}
            </p>
            <h3 className="font-display mt-1 text-[clamp(2rem,4.8vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.035em] text-foreground">
              {activeItem.title}
            </h3>
            <p className="text-meta mt-2 flex items-center gap-2 text-[10px] text-silver">
              <span className="inline-block size-2 bg-primary" aria-hidden="true" />
              {activeItem.category.toUpperCase()} · {activeItem.date ?? 'DATE TBA'}
            </p>
          </div>

          {!walked && (
            <p className="text-meta w-fit border-l border-primary py-0.5 pl-3 text-[10px] text-muted-foreground">
              SCROLL TO WALK THE CORRIDOR · CLICK A FRAME TO OPEN IT
            </p>
          )}
        </div>
      )}

      {/* Side Index Navigation */}
      <GalleryIndex
        items={GALLERY_ITEMS}
        activeIndex={activeIndex}
        selectedIndex={selectedIndex}
        onJump={jumpToIndex}
      />

      {/* Detail Overlay */}
      <GalleryOverlay
        item={selectedItem}
        nextItem={nextItem}
        index={selectedIndex ?? 0}
        total={GALLERY_ITEMS.length}
        onClose={() => openItem(null)}
        onPrev={() => stepSelected(-1)}
        onNext={() => stepSelected(1)}
      />
      </div>
    </div>
  )
}
