'use client'

import { useRef, type ReactNode } from 'react'
import { gsap, prefersReducedMotion, SplitText, useGSAP } from '@/lib/gsap'

type Tag = 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div'

interface TextRevealProps {
  as?: Tag
  children: ReactNode
  id?: string
  className?: string
  delay?: number
  start?: string
  stagger?: number
}

export function TextReveal({
  as = 'h2',
  children,
  id,
  className,
  delay = 0,
  start = 'top 82%',
  stagger = 0.08,
}: TextRevealProps) {
  const ref = useRef<HTMLHeadingElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el || prefersReducedMotion()) return

      const split = SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 115,
            duration: 0.95,
            stagger,
            delay,
            ease: 'power4.out',
            scrollTrigger: { trigger: el, start, once: true },
          })
        },
      })

      return () => split.revert()
    },
    { scope: ref },
  )

  switch (as) {
    case 'h1':
      return <h1 ref={ref} id={id} className={className}>{children}</h1>
    case 'h2':
      return <h2 ref={ref} id={id} className={className}>{children}</h2>
    case 'h3':
      return <h3 ref={ref} id={id} className={className}>{children}</h3>
    case 'p':
      return <p ref={ref as React.RefObject<HTMLParagraphElement | null>} id={id} className={className}>{children}</p>
    case 'span':
      return <span ref={ref as React.RefObject<HTMLSpanElement | null>} id={id} className={className}>{children}</span>
    default:
      return <div ref={ref as React.RefObject<HTMLDivElement | null>} id={id} className={className}>{children}</div>
  }
}
