'use client'

import { useRef } from 'react'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'

interface AnimatedCounterProps {
  value: number
  pad?: number
  duration?: number
  className?: string
}

const format = (value: number, pad: number) => String(Math.round(value)).padStart(pad, '0')

export function AnimatedCounter({ value, pad = 2, duration = 1.4, className }: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el || prefersReducedMotion()) return
      const counter = { v: 0 }
      el.textContent = format(0, pad)
      gsap.to(counter, {
        v: value,
        duration,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: () => {
          el.textContent = format(counter.v, pad)
        },
      })
    },
    { scope: ref, dependencies: [value] },
  )

  return (
    <span ref={ref} className={className} aria-label={String(value)}>
      {format(value, pad)}
    </span>
  )
}
