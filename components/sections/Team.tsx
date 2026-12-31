'use client'

import { ArrowUpRight } from 'lucide-react'
import Image from 'next/image'
import { useRef, useState } from 'react'
import { TextReveal } from '@/components/animation/TextReveal'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { TEAM_MEMBERS } from '@/data/content'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/utils'

const ASYMMETRIC_OFFSETS = ['lg:mt-0', 'lg:mt-14', 'lg:mt-6', 'lg:mt-20'] as const

export function Team() {
  const sectionRef = useRef<HTMLElement>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const members = TEAM_MEMBERS.slice(0, 4)

  useGSAP(
    () => {
      const root = sectionRef.current
      if (!root || prefersReducedMotion()) return

      gsap.from(root.querySelectorAll('[data-team-card]'), {
        y: 40,
        autoAlpha: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 72%', once: true },
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      id="team"
      aria-labelledby="team-heading"
      className="relative z-20 border-t border-line bg-background py-24 md:py-32 lg:py-40"
    >
      <div className="mx-auto flex w-full flex-col gap-16 px-gutter lg:gap-20">
        <div className="flex flex-col justify-between gap-8 border-b border-line pb-8 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-6">
            <SectionLabel index="04" label="THE TEAM" />
            <TextReveal
              as="h2"
              id="team-heading"
              className="font-display text-section max-w-4xl font-bold uppercase tracking-[-0.035em] text-foreground"
            >
              THE MINDS BEHIND THE MACHINES.
            </TextReveal>
          </div>
          <div className="flex flex-col gap-1 lg:text-right">
            <span className="text-meta text-primary">04 CORE LEADS // FEATURED</span>
            <span className="text-meta text-muted-foreground">
              PLACEHOLDER PROFILES — UPDATE IN DATA/CONTENT
            </span>
          </div>
        </div>

        {/* Exactly four members in an asymmetric editorial grid */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:items-start lg:gap-6">
          {members.map((member, index) => {
            const isOpen = activeId === member.id
            return (
              <article
                key={member.id}
                data-team-card
                className={cn(
                  'group relative flex flex-col border border-line bg-ink transition-colors duration-500 ease-rx hover:border-primary',
                  isOpen && 'border-primary',
                  ASYMMETRIC_OFFSETS[index] ?? '',
                )}
              >
                <button
                  type="button"
                  onClick={() => setActiveId(isOpen ? null : member.id)}
                  aria-expanded={isOpen}
                  data-cursor="image"
                  data-cursor-label={isOpen ? 'CLOSE' : 'PROFILE'}
                  className="relative block w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-charcoal">
                    <Image
                      src={member.image}
                      alt={member.imageAlt}
                      fill
                      sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 100vw"
                      className="object-cover object-[50%_20%] grayscale contrast-120 transition-[transform,filter] duration-700 ease-rx group-hover:-translate-y-1.5 group-hover:scale-[1.06] group-hover:grayscale-0"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-65"
                    />

                    <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between">
                      <span className="text-meta border border-line bg-background/80 px-2 py-0.5 text-[10px] text-primary backdrop-blur-sm">
                        0{index + 1}
                      </span>
                      {member.isPlaceholder && (
                        <span className="text-meta border border-line bg-background/80 px-2 py-0.5 text-[10px] text-muted-foreground backdrop-blur-sm">
                          TBA
                        </span>
                      )}
                    </div>
                  </div>
                </button>

                {/* Orange activation bar */}
                <span
                  aria-hidden="true"
                  className={cn(
                    'block h-[2px] w-full origin-left bg-primary transition-transform duration-500 ease-rx',
                    isOpen ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100',
                  )}
                />

                <div className="flex flex-col gap-3 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-xl font-bold tracking-tight text-foreground transition-transform duration-300 ease-rx group-hover:translate-x-1.5 group-hover:text-primary">
                      {member.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveId(isOpen ? null : member.id)}
                      aria-label={isOpen ? `Hide bio for ${member.name}` : `Show bio for ${member.name}`}
                      data-cursor="button"
                      className="mt-1 text-silver transition-colors hover:text-primary"
                    >
                      <ArrowUpRight
                        aria-hidden="true"
                        className={cn('size-4 transition-transform duration-300', isOpen && 'rotate-90 text-primary')}
                      />
                    </button>
                  </div>

                  <div className="flex flex-col gap-1">
                    <p className="text-xs font-medium uppercase tracking-[0.12em] text-silver transition-colors duration-300 group-hover:text-foreground">
                      {member.designation}
                    </p>
                    <p className="text-meta text-[10px] text-muted-foreground">{member.department}</p>
                  </div>

                  {isOpen && (
                    <p className="border-t border-line pt-3 text-xs leading-relaxed text-soft/85">
                      {member.bio}
                    </p>
                  )}

                  <ul className="mt-1 flex flex-wrap gap-3 border-t border-line/70 pt-3">
                    {member.socials.map((social) => (
                      <li key={social.label} className="text-meta text-[10px]">
                        {social.href ? (
                          <a
                            href={social.href}
                            target="_blank"
                            rel="noreferrer"
                            data-cursor="button"
                            className="text-soft transition-colors hover:text-primary"
                          >
                            {social.label.toUpperCase()}
                          </a>
                        ) : (
                          <span className="text-muted-foreground">{social.label.toUpperCase()} — TBA</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
