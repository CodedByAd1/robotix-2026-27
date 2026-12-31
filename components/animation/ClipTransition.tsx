'use client'

import { useRef, type ReactNode } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'

interface ClipTransitionProps {
  /** Must contain `[data-clip-hero]`, `[data-clip-visual]` and `[data-clip-content]`. */
  hero: ReactNode
  /** Panel that slides up over the hero. May contain `[data-clip-next-inner]`. */
  next: ReactNode
}

const FULL = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)'

export function ClipTransition({ hero, next }: ClipTransitionProps) {
  const rootRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      const heroEl = root.querySelector<HTMLElement>('[data-clip-hero]')
      const visual = root.querySelector<HTMLElement>('[data-clip-visual]')
      const content = root.querySelector<HTMLElement>('[data-clip-content]')
      const nextEl = root.querySelector<HTMLElement>('[data-clip-next]')
      const nextInner = root.querySelector<HTMLElement>('[data-clip-next-inner]')
      if (!heroEl || !visual || !nextEl) return

      const mm = gsap.matchMedia()
      mm.add(
        {
          desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
          mobile: '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
        },
        (ctx) => {
          const { desktop } = ctx.conditions as { desktop: boolean; mobile: boolean }

          ScrollTrigger.create({
            trigger: heroEl,
            start: 'top top',
            end: () => `+=${window.innerHeight}`,
            pin: true,
            pinSpacing: false,
          })

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: nextEl,
              start: 'top bottom',
              end: 'top top',
              scrub: desktop ? 0.6 : 0.3,
            },
            defaults: { ease: 'none' },
          })

          tl.fromTo(
            visual,
            { clipPath: FULL },
            {
              clipPath: desktop
                ? 'polygon(18% 10%, 88% 4%, 94% 58%, 34% 70%)'
                : 'polygon(8% 8%, 92% 8%, 92% 52%, 8% 52%)',
            },
            0,
          ).to(visual, { yPercent: desktop ? -14 : -8, scale: desktop ? 0.9 : 0.95 }, 0)

          if (content) tl.to(content, { yPercent: desktop ? -22 : -10, autoAlpha: 0.15 }, 0)

          tl.fromTo(
            nextEl,
            { clipPath: desktop ? 'polygon(0% 7%, 100% 0%, 100% 100%, 0% 100%)' : 'polygon(0% 3%, 100% 0%, 100% 100%, 0% 100%)' },
            { clipPath: FULL },
            0,
          )
          if (nextInner) tl.fromTo(nextInner, { yPercent: desktop ? 10 : 4 }, { yPercent: 0 }, 0)
        },
      )

      return () => mm.revert()
    },
    { scope: rootRef },
  )

  return (
    <div ref={rootRef} className="relative">
      {hero}
      <div data-clip-next className="relative z-20">
        {next}
      </div>
    </div>
  )
}
