'use client'

import { useId, useRef, useState } from 'react'
import { ImageReveal } from '@/components/animation/ImageReveal'
import { MagneticButton } from '@/components/animation/MagneticButton'
import { TextReveal } from '@/components/animation/TextReveal'
import { AnimatedCounter } from '@/components/ui/AnimatedCounter'
import { Button } from '@/components/ui/Button'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { ABOUT, SITE } from '@/data/content'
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
      gsap.from(drawer.querySelectorAll('[data-pillar]'), {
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
      className="relative border-t border-line bg-background py-24 tech-grid md:py-32 lg:py-40"
    >
      <div data-clip-next-inner className="mx-auto flex w-full flex-col gap-14 px-gutter lg:gap-20">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
          <SectionLabel index="01" label="ABOUT ROBOTiX" />
          <span className="text-meta text-muted-foreground">
            {SITE.club.toUpperCase()} — {SITE.institute.toUpperCase()}
          </span>
        </div>

        {/* Split Composition */}
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* LEFT: Editorial headline, description, Know More CTA */}
          <div className="flex flex-col gap-8 lg:col-span-6">
            <TextReveal
              as="h2"
              id="about-heading"
              className="font-display text-section font-bold uppercase tracking-[-0.035em] text-foreground"
            >
              {ABOUT.headline}
            </TextReveal>

            <span data-about-line aria-hidden="true" className="block h-px w-full origin-left bg-line" />

            <div className="flex flex-col gap-5">
              <p data-about-fade className="font-display text-sub font-medium text-soft">
                {ABOUT.description}
              </p>
              <p data-about-fade className="max-w-xl text-[15px] leading-relaxed text-silver md:text-[17px]">
                {ABOUT.supporting}
              </p>
            </div>

            {/* Technical indicators */}
            <div
              data-about-fade
              className="grid grid-cols-3 gap-4 border-y border-line py-5"
            >
              {ABOUT.disciplines.map((discipline, idx) => (
                <div key={discipline} className="flex flex-col gap-1">
                  <span className="text-meta text-primary">
                    <AnimatedCounter value={idx + 1} pad={2} />
                  </span>
                  <span className="text-meta text-[10px] text-soft">{discipline}</span>
                </div>
              ))}
            </div>

            <div data-about-cta className="flex flex-wrap items-center gap-4 pt-2">
              <MagneticButton>
                <Button
                  variant="primary"
                  icon={expanded ? 'close' : 'arrow'}
                  aria-expanded={expanded}
                  aria-controls={drawerId}
                  onClick={toggleExpanded}
                >
                  {expanded ? 'CLOSE BRIEF' : 'KNOW MORE'}
                </Button>
              </MagneticButton>
              <Button href="#projects" variant="ghost" icon="arrow">
                VIEW PROJECTS
              </Button>
            </div>

            {/* Expandable About subsection (revealed on KNOW MORE click) */}
            <div
              ref={drawerRef}
              id={drawerId}
              aria-hidden={!expanded}
              className="overflow-hidden"
              style={{ height: expanded ? 'auto' : 0, opacity: expanded ? 1 : 0 }}
            >
              <div className="mt-2 border border-line bg-charcoal/70 p-6 md:p-8">
                <div className="mb-6 flex items-center justify-between border-b border-line pb-4">
                  <span className="text-meta text-primary">LAB MANIFESTO // CORE PILLARS</span>
                  <span className="text-meta text-muted-foreground">INNOVATE. CREATE. AUTOMATE.</span>
                </div>
                <div className="grid grid-cols-1 gap-6">
                  {ABOUT.pillars.map((pillar, i) => (
                    <div
                      key={pillar.key}
                      data-pillar
                      className="grid grid-cols-1 gap-2 border-b border-line/60 pb-5 last:border-b-0 last:pb-0 sm:grid-cols-12 sm:gap-4"
                    >
                      <div className="flex items-baseline gap-3 sm:col-span-4">
                        <span className="text-meta text-primary">0{i + 1}</span>
                        <h3 className="font-display text-lg font-bold tracking-tight text-foreground">
                          {pillar.key}
                        </h3>
                      </div>
                      <p className="text-sm leading-relaxed text-silver sm:col-span-8">{pillar.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Workshop image reveal + technical schematic overlay */}
          <div className="relative flex flex-col gap-4 lg:col-span-6">
            <div className="relative border border-line bg-ink p-3">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-meta text-[10px] text-primary">FIG. 01 // LABORATORY FLOOR</span>
                <span className="text-meta text-[10px] text-muted-foreground">NIT-RR // CHHATTISGARH</span>
              </div>

              <div className="relative aspect-[4/3] w-full overflow-hidden bg-charcoal">
                <ImageReveal
                  src="/assets/images/about/workshop.png"
                  alt="ROBOTiX laboratory workbench and prototype assembly"
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  className="size-full"
                  imageClassName="grayscale contrast-125 transition-transform duration-700 ease-rx hover:scale-105"
                >
                  {/* Subtle schematic reticle overlay */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent"
                  />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 400 300"
                    className="pointer-events-none absolute inset-0 size-full opacity-40"
                  >
                    <line x1="20" y1="20" x2="54" y2="20" stroke="#FF5A1F" strokeWidth="1" />
                    <line x1="20" y1="20" x2="20" y2="54" stroke="#FF5A1F" strokeWidth="1" />
                    <line x1="380" y1="280" x2="346" y2="280" stroke="#FF5A1F" strokeWidth="1" />
                    <line x1="380" y1="280" x2="380" y2="246" stroke="#FF5A1F" strokeWidth="1" />
                    <circle cx="200" cy="150" r="46" fill="none" stroke="#E5E5E5" strokeWidth="0.6" strokeDasharray="3 4" />
                    <line x1="186" y1="150" x2="214" y2="150" stroke="#FF5A1F" strokeWidth="0.8" />
                    <line x1="200" y1="136" x2="200" y2="164" stroke="#FF5A1F" strokeWidth="0.8" />
                  </svg>
                </ImageReveal>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                <span className="text-meta text-[10px] text-silver">
                  PROTOTYPE FABRICATION &amp; AUTONOMY BENCH
                </span>
                <span className="text-meta text-[10px] text-primary">
                  {SITE.coordinates.latitude} / {SITE.coordinates.longitude}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
