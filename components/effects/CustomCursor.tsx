'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap, isFinePointer } from '@/lib/gsap'
import { CURSOR_REFRESH_EVENT } from '@/lib/loading'

type CursorState = 'default' | 'button' | 'project' | 'gallery' | 'image' | 'drag'
const STATES: CursorState[] = ['default', 'button', 'project', 'gallery', 'image', 'drag']

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => setEnabled(isFinePointer())
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const root = rootRef.current
    const dot = dotRef.current
    const ring = ringRef.current
    const label = labelRef.current
    if (!enabled || !root || !dot || !ring || !label) return

    const html = document.documentElement
    html.classList.add('has-custom-cursor')

    const dotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3.out' })
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3.out' })
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3.out' })
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3.out' })

    let lastTarget: Element | null = null
    let currentLabel = ''

    const evaluate = () => {
      const host = lastTarget?.closest<HTMLElement>('[data-cursor]')
      let state = (host?.dataset.cursor as CursorState | undefined) ?? 'default'
      if (!STATES.includes(state)) state = 'default'
      if (!host && lastTarget?.closest('a, button, [role="button"], input, textarea, select, label')) state = 'button'
      root.dataset.state = state
      const nextLabel = host?.dataset.cursorLabel ?? ''
      if (nextLabel !== currentLabel) {
        currentLabel = nextLabel
        label.textContent = nextLabel
      }
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      root.dataset.visible = 'true'
      dotX(event.clientX)
      dotY(event.clientY)
      ringX(event.clientX)
      ringY(event.clientY)
      lastTarget = event.target as Element
      evaluate()
    }
    const onLeave = () => {
      root.dataset.visible = 'false'
    }
    const onDown = () => {
      root.dataset.pressed = 'true'
    }
    const onUp = () => {
      root.dataset.pressed = 'false'
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    window.addEventListener(CURSOR_REFRESH_EVENT, evaluate)
    document.documentElement.addEventListener('mouseleave', onLeave)

    return () => {
      html.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener(CURSOR_REFRESH_EVENT, evaluate)
      document.documentElement.removeEventListener('mouseleave', onLeave)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-state="default"
      data-visible="false"
      data-pressed="false"
      className="group/cursor pointer-events-none fixed inset-0 z-[95] opacity-0 transition-opacity duration-300 data-[visible=true]:opacity-100"
    >
      <div ref={ringRef} className="absolute left-0 top-0">
        <div
          className="flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-foreground/40 transition-[width,height,background-color,border-color,scale] duration-300 ease-rx group-data-[pressed=true]/cursor:scale-90 group-data-[state=button]/cursor:size-14 group-data-[state=button]/cursor:border-primary group-data-[state=button]/cursor:bg-primary/10 group-data-[state=drag]/cursor:size-16 group-data-[state=drag]/cursor:border-foreground/70 group-data-[state=gallery]/cursor:size-22 group-data-[state=gallery]/cursor:border-primary group-data-[state=gallery]/cursor:bg-primary group-data-[state=image]/cursor:size-16 group-data-[state=image]/cursor:border-foreground/60 group-data-[state=project]/cursor:size-22 group-data-[state=project]/cursor:border-primary group-data-[state=project]/cursor:bg-primary"
        >
          <span
            ref={labelRef}
            className="font-mono text-[10px] font-semibold tracking-[0.18em] opacity-0 transition-opacity duration-200 group-data-[state=drag]/cursor:text-foreground group-data-[state=drag]/cursor:opacity-100 group-data-[state=gallery]/cursor:text-background group-data-[state=gallery]/cursor:opacity-100 group-data-[state=image]/cursor:text-foreground group-data-[state=image]/cursor:opacity-100 group-data-[state=project]/cursor:text-background group-data-[state=project]/cursor:opacity-100"
          />
        </div>
      </div>
      <div ref={dotRef} className="absolute left-0 top-0">
        <div className="size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary transition-[scale] duration-200 group-data-[state=button]/cursor:scale-0 group-data-[state=gallery]/cursor:scale-0 group-data-[state=project]/cursor:scale-0" />
      </div>
    </div>
  )
}
