'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import Typed from 'typed.js'
import { Button } from '@/components/ui/Button'
import { SITE } from '@/data/content'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { onPreloaded } from '@/lib/loading'
import { cn } from '@/lib/utils'

const HexapodScene = dynamic(() => import('@/components/effects/HexapodScene'), {
  ssr: false,
  loading: () => <div className="size-full" aria-hidden="true" />,
})

const TYPED_STRINGS = [
  'INNOVATE.',
  'CREATE.',
  'BUILD THE FUTURE.',
  'PUSH BOUNDARIES.',
  'ENGINEER POSSIBILITIES.',
  'REDEFINE TECHNOLOGY.',
]

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const typedRef = useRef<HTMLSpanElement>(null)
  const [powered, setPowered] = useState(false)
  const [sceneActive, setSceneActive] = useState(true)
  const [robotEngaged, setRobotEngaged] = useState(false)

  useEffect(() => {
    return onPreloaded(() => setPowered(true))
  }, [])

  useEffect(() => {
    const el = typedRef.current
    if (!el || !powered) return

    if (prefersReducedMotion()) {
      el.textContent = TYPED_STRINGS[0]
      return
    }

    const typed = new Typed(el, {
      strings: TYPED_STRINGS,
      typeSpeed: 55,
      backSpeed: 40,
      backDelay: 1600,
      startDelay: 250,
      smartBackspace: true,
      loop: true,
      showCursor: true,
      cursorChar: "",
    })

    return () => {
      typed.destroy()
    }
  }, [powered])

  useEffect(() => {
    const el = sectionRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setSceneActive(entry.isIntersecting)
      },
      { threshold: 0.05 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useGSAP(
    () => {
      const root = sectionRef.current
      if (!root || !powered || prefersReducedMotion()) return

      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })
      tl.from(root.querySelectorAll('[data-hero-word]'), {
        yPercent: 112,
        duration: 1.05,
        stagger: 0.1,
      })
        .from(
          root.querySelectorAll('[data-hero-fade]'),
          { autoAlpha: 0, y: 18, duration: 0.75, stagger: 0.07 },
          0.25,
        )
        .from(
          root.querySelectorAll('[data-hero-line]'),
          { scaleX: 0, duration: 0.9, stagger: 0.08, ease: 'expo.inOut' },
          0.2,
        )
        .from(
          root.querySelectorAll('[data-hero-line-y]'),
          { scaleY: 0, duration: 1.0, ease: 'expo.inOut' },
          0.2,
        )
    },
    { scope: sectionRef, dependencies: [powered] },
  )

  return (
    <section
      ref={sectionRef}
      id="home"
      data-clip-hero
      aria-label="ROBOTiX Hero"
      className="relative z-10 flex min-h-dvh w-full flex-col justify-between overflow-hidden pt-[var(--rx-nav-height)]"
    >
      {/* Subtle architectural schematic rings behind robot */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-12%] top-[14%] size-[min(78vw,780px)] rounded-full border border-line/40 opacity-50 lg:right-[-4%] lg:top-[8%]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-4%] top-[22%] size-[min(56vw,560px)] rounded-full border border-dashed border-primary/15 lg:right-[4%] lg:top-[16%]"
      />

      {/* Left-edge vertical NIT Raipur Coordinates Rail (centered between gradient lines) */}
      <aside
        aria-label="Institute coordinates"
        data-hero-fade
        className="pointer-events-none absolute bottom-12 left-3 top-[calc(var(--rx-nav-height)+2rem)] z-20 hidden flex-col items-center justify-center overflow-hidden border-r border-line/60 pr-2.5 md:flex xl:left-5"
      >
        <span
          data-hero-line-y
          aria-hidden="true"
          className="mb-3 min-h-4 w-px flex-1 origin-top bg-gradient-to-b from-transparent via-line to-primary"
        />

        <div className="flex shrink-0 flex-col items-center gap-3">
          <span className="text-meta [writing-mode:vertical-rl] rotate-180 whitespace-nowrap text-[10px] tracking-[0.14em] text-primary">
            {SITE.coordinates.latitude} · {SITE.coordinates.longitude}
          </span>
          <span className="text-meta hidden [writing-mode:vertical-rl] rotate-180 whitespace-nowrap text-[10px] tracking-[0.14em] text-muted-foreground [@media(min-height:820px)]:block">
            {SITE.coordinates.decimal}
          </span>
        </div>

        <span
          data-hero-line-y
          aria-hidden="true"
          className="mt-3 min-h-4 w-px flex-1 origin-bottom bg-gradient-to-t from-transparent via-line to-primary"
        />
      </aside>

      <div className="relative mx-auto grid w-full flex-1 grid-cols-1 items-center gap-6 px-gutter pb-6 pt-4 md:pl-16 lg:grid-cols-12 lg:gap-4 lg:pb-10 lg:pl-20 lg:pt-6">
        {/* LEFT COLUMN: Editorial typography, CTAs, NIT Raipur coordinates */}
        <div
          data-clip-content
          className="relative z-20 order-2 flex flex-col justify-between gap-6 lg:order-1 lg:col-span-6 lg:gap-8"
        >
          <div className="flex flex-col gap-5 lg:gap-6">

            <h1 className="font-display text-hero font-bold tracking-[-0.035em] text-foreground">
              <span className="block overflow-hidden">
                <span data-hero-word className="block">
                  We are here to
                </span>
              </span>
              <span className="sr-only">INNOVATE.</span>
              <span
                aria-hidden="true"
                data-hero-fade
                className="mt-1 block min-h-[2.05em] uppercase text-primary"
              >
                <span ref={typedRef} />
              </span>
            </h1>

            <p data-hero-fade className="max-w-lg text-[15px] leading-relaxed text-soft/85 md:text-[17px]">
              Pioneering the next generation of robotics through artificial intelligence, cutting-edge engineering, and collaborative innovation
            </p>

            <div data-hero-fade className="flex flex-wrap items-center gap-4 pt-1">
              <Button href="#about" variant="primary" icon="arrow">
                EXPLORE ROBOTiX
              </Button>
              <Button href="#projects" variant="secondary" icon="arrow-down">
                DISCOVER OUR WORK
              </Button>
            </div>
          </div>

          {/* NIT Raipur Coordinates HUD (mobile fallback; desktop uses left vertical rail) */}
          <div data-hero-fade className="mt-2 border-t border-line pt-4 md:hidden">
            <span
              data-hero-line
              aria-hidden="true"
              className="mb-3 block h-px w-14 origin-left bg-primary"
            />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-6">
              <div className="flex flex-col gap-0.5">
                <span className="text-meta text-foreground">{SITE.institute.toUpperCase()}</span>
                <span className="text-meta text-muted-foreground">{SITE.region.toUpperCase()}</span>
              </div>
              <div className="flex flex-col gap-0.5 sm:text-right">
                <span className="text-meta text-primary">
                  {SITE.coordinates.latitude} &nbsp; {SITE.coordinates.longitude}
                </span>
                <span className="text-meta text-muted-foreground">{SITE.coordinates.decimal}</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Six-legged Autonomous Hexapod Robot (45–60% hero composition) */}
        <div
          data-clip-visual
          className="relative z-10 order-1 h-[44vh] min-h-[320px] w-full lg:order-2 lg:col-span-6 lg:h-[calc(100dvh-var(--rx-nav-height)-5.5rem)] lg:min-h-[520px]"
        >
          {/* Corner HUD reticles */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
            <span className="absolute left-0 top-0 h-4 w-4 border-l border-t border-primary/70" />
            <span className="absolute right-0 top-0 h-4 w-4 border-r border-t border-line" />
            <span className="absolute bottom-0 left-0 h-4 w-4 border-b border-l border-line" />
            <span className="absolute bottom-0 right-0 h-4 w-4 border-b border-r border-primary/70" />
          </div>

          {/* Top HUD label */}
          <div
            data-hero-fade
            className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 border border-line bg-background/75 px-2.5 py-1 backdrop-blur-sm">
              <span
                aria-hidden="true"
                className={cn(
                  'size-1.5 rounded-full transition-colors duration-300',
                  robotEngaged ? 'bg-primary shadow-[0_0_10px_#ff5a1f]' : 'bg-silver/60',
                )}
              />
              <span className="text-meta text-[10px] text-soft">
                {robotEngaged ? 'HEXAPOD // ENGAGED' : 'HEXAPOD // STANDBY'}
              </span>
            </div>
            <span className="text-meta hidden border border-line bg-background/75 px-2.5 py-1 text-[10px] text-muted-foreground backdrop-blur-sm sm:inline-block">
              6-DOF AUTONOMOUS UNIT
            </span>
          </div>

          {/* 3D Canvas */}
          <div className="relative size-full">
            <HexapodScene
              active={sceneActive}
              powered={powered}
              onActiveChange={setRobotEngaged}
            />
          </div>

          {/* Bottom HUD interaction cue */}
          <div
            data-hero-fade
            className="pointer-events-none absolute bottom-3 right-3 z-20 border border-line bg-background/75 px-2.5 py-1 backdrop-blur-sm"
          >
            <span className="text-meta text-[10px] text-silver">
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Technical Strip */}
      <div
        data-hero-fade
        className="relative z-20 flex items-center justify-between border-t border-line/70 px-gutter py-3"
      >
        <span className="text-meta text-[10px] text-muted-foreground">
          SYS.00 // LAB INTERFACE — NIT RAIPUR
        </span>
        <a
          href="#about"
          data-cursor="button"
          className="group flex items-center gap-3 font-mono text-[10px] tracking-[0.2em] text-silver transition-colors hover:text-primary"
        >
          <span>SCROLL TO ENTER</span>
          <span aria-hidden="true" className="relative block h-px w-8 overflow-hidden bg-line">
            <span className="absolute inset-0 origin-left bg-primary transition-transform duration-300 group-hover:scale-x-100" />
          </span>
        </a>
      </div>
    </section>
  )
}
