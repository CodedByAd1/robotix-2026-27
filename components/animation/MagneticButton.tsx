'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { gsap, isFinePointer, prefersReducedMotion } from '@/lib/gsap'
import { cn } from '@/lib/utils'

interface MagneticButtonProps {
  children: ReactNode
  strength?: number
  maxOffset?: number
  className?: string
}

export function MagneticButton({ children, strength = 0.3, maxOffset = 12, className }: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !isFinePointer() || prefersReducedMotion()) return

    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' })
    const clamp = gsap.utils.clamp(-maxOffset, maxOffset)

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      xTo(clamp((event.clientX - (rect.left + rect.width / 2)) * strength))
      yTo(clamp((event.clientY - (rect.top + rect.height / 2)) * strength))
    }
    const onLeave = () => {
      xTo(0)
      yTo(0)
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      gsap.killTweensOf(el)
    }
  }, [strength, maxOffset])

  return (
    <div ref={ref} className={cn('inline-flex will-change-transform', className)}>
      {children}
    </div>
  )
}
