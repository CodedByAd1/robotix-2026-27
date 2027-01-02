'use client'

import { useId, useRef, useState } from 'react'
import { TextReveal } from '@/components/animation/TextReveal'
import { AnimatedCounter } from '@/components/ui/AnimatedCounter'
import { Button } from '@/components/ui/Button'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { ABOUT, FLAGSHIP_EVENTS, SITE } from '@/data/content'
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '@/lib/gsap'

export function About() {
  const sectionRef = useRef<HTMLElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)
  const drawerId = useId()

  useGSAP(
    () => {
      const root = sectionRef.current
      if (!root || prefersReducedMotion()) return

      const tl = gsap.timeline({
        scrollTrigger: { trigger: root, start: 'top 72%', once: true },
      })

      tl.from(root.querySelectorAll('[data-about-line]'), {
        scaleX: 0,
        duration: 1.0,
        stagger: 0.1,
        ease: 'expo.inOut',
      })
        .from(
          root.querySelectorAll('[data-about-fade]'),
          { autoAlpha: 0, y: 22, duration: 0.8, stagger: 0.08, ease: 'power3.out' },
          0.15,
        )
        .from(
          root.querySelectorAll('[data-about-cta]'),
          { autoAlpha: 0, y: 14, duration: 0.6, ease: 'power3.out' },
          0.45,
        )
    },
    { scope: sectionRef },
  )

  const toggleExpanded = () => {
    const next = !expanded
    setExpanded(next)
    const drawer = drawerRef.current
    if (!drawer) return

    if (prefersReducedMotion()) {
      window.requestAnimationFrame(() => ScrollTrigger.refresh())
      return
    }

    if (next) {
      gsap.fromTo(
        drawer,
        { height: 0, autoAlpha: 0 },
        {
          height: 'auto',
          autoAlpha: 1,
          duration: 0.65,
          ease: 'expo.out',
          onComplete: () => ScrollTrigger.refresh(),
        },
      )
      gsap.from(drawer.querySelectorAll('[data-event-item]'), {
        y: 18,
        autoAlpha: 0,
        duration: 0.55,
        stagger: 0.08,
        delay: 0.15,
        ease: 'power3.out',
      })
    } else {
      gsap.to(drawer, {
        height: 0,
        autoAlpha: 0,
        duration: 0.45,
        ease: 'power3.inOut',
        onComplete: () => ScrollTrigger.refresh(),
      })
    }
  }

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="relative border-t border-line bg-[#111827] py-24 tech-grid md:py-32 lg:py-40"
    >
      <div data-clip-next-inner className="mx-auto flex w-full flex-col gap-12 px-gutter lg:gap-16">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
          <SectionLabel index="01" label="ABOUT ROBOTiX" />
          <span className="text-meta text-muted-foreground">
            {SITE.club.toUpperCase()} — {SITE.institute.toUpperCase()}
          </span>
        </div>

        {/* Editorial Split Composition (no images) */}
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* LEFT: Reduced heading, description, buttons */}
          <div className="flex flex-col gap-7 lg:col-span-7">
            <TextReveal
              as="h2"
              id="about-heading"
              className="font-display text-[clamp(1.85rem,3.6vw,3.35rem)] font-bold uppercase leading-[0.98] tracking-[-0.03em] text-foreground"
            >
              {ABOUT.headline}
            </TextReveal>

            <span data-about-line aria-hidden="true" className="block h-px w-full origin-left bg-line" />

            <div className="flex flex-col gap-4">
              <p
                data-about-fade
                className="font-display text-[clamp(1.15rem,1.7vw,1.5rem)] font-medium leading-snug text-soft"
              >
                {ABOUT.description}
              </p>
              <p data-about-fade className="max-w-xl text-[15px] leading-relaxed text-silver md:text-[16px]">
                {ABOUT.supporting}
              </p>
            </div>

            <div data-about-cta className="flex flex-wrap items-center gap-4 pt-2">
              <Button
                variant="primary"
                icon={expanded ? 'close' : 'arrow'}
                aria-expanded={expanded}
                aria-controls={drawerId}
                onClick={toggleExpanded}
              >
                {expanded ? 'HIDE FLAGSHIP EVENTS' : 'SHOW FLAGSHIP EVENTS'}
              </Button>
              <Button href="#projects" variant="secondary" icon="arrow">
                VIEW PROJECTS
              </Button>
            </div>

            {/* Expandable Flagship Events Panel */}
            <div
              ref={drawerRef}
              id={drawerId}
              aria-hidden={!expanded}
              className="overflow-hidden"
              style={{ height: expanded ? 'auto' : 0, opacity: expanded ? 1 : 0 }}
            >
              <div className="mt-2 border border-line bg-[#050505] p-6 md:p-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
                  <span className="text-meta text-primary">FLAGSHIP EVENTS // ROBOFEST &amp; ANANTYA</span>
                  <span className="text-meta text-muted-foreground">EST. {ABOUT.founded} · NIT RAIPUR</span>
                </div>
                <div className="grid grid-cols-1 gap-6">
                  {FLAGSHIP_EVENTS.map((event) => (
                    <div
                      key={event.id}
                      data-event-item
                      className="grid grid-cols-1 gap-2 border-b border-line/60 pb-5 last:border-b-0 last:pb-0 sm:grid-cols-12 sm:gap-4"
                    >
                      <div className="flex flex-col gap-1 sm:col-span-5">
                        <span className="text-meta text-[10px] text-primary">
                          {event.index} · {event.category.toUpperCase()}
                        </span>
                        <h3 className="font-display text-lg font-bold tracking-tight text-foreground">
                          {event.title}
                        </h3>
                      </div>
                      <p className="text-sm leading-relaxed text-silver sm:col-span-7">
                        {event.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Mechanical, Electronics, Software wrapped in black blocks */}
          <div data-about-fade className="flex flex-col gap-4 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="text-meta text-[10px] text-primary">CORE DISCIPLINES</span>
              <span className="text-meta text-[10px] text-muted-foreground">INNOVATE. CREATE. AUTOMATE.</span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-1">
              {ABOUT.disciplines.map((discipline, idx) => (
                <div
                  key={discipline}
                  className="group flex items-center justify-between border border-line bg-[#050505] p-5 transition-colors duration-300 ease-rx hover:border-primary/80"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-meta text-sm text-primary">
                      <AnimatedCounter value={idx + 1} pad={2} />
                    </span>
                    <span className="font-display text-lg font-bold tracking-[0.06em] text-foreground transition-transform duration-300 ease-rx group-hover:translate-x-1">
                      {discipline}
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className="h-px w-6 bg-line transition-all duration-300 ease-rx group-hover:w-10 group-hover:bg-primary"
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-1 gap-4 border border-line bg-[#050505] p-5 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <span className="text-meta text-[10px] text-primary">FOUNDED</span>
                <span className="font-display text-base font-bold text-foreground">{ABOUT.founded}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-meta text-[10px] text-primary">PROFESSOR-IN-CHARGE</span>
                <span className="font-display text-base font-bold text-foreground">{ABOUT.facultyInCharge}</span>
                <a
                  href={`mailto:${ABOUT.facultyEmail}`}
                  data-cursor="button"
                  className="text-meta text-[10px] text-silver transition-colors hover:text-primary"
                >
                  {ABOUT.facultyEmail}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
