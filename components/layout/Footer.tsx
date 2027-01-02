'use client'

import { ArrowUp } from 'lucide-react'
import Image from 'next/image'
import { useRef, useSyncExternalStore } from 'react'
import { CONTACT, NAV_ITEMS, SITE, SOCIAL_LINKS } from '@/data/content'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { scrollToTarget } from '@/lib/lenis-store'

const emptySubscribe = () => () => {}

export function Footer() {
  const rootRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root || prefersReducedMotion()) return
      const tl = gsap.timeline({ scrollTrigger: { trigger: root, start: 'top 80%', once: true } })
      tl.from(root.querySelector('[data-footer-line]'), { scaleX: 0, duration: 1.2, ease: 'expo.inOut' })
        .from(root.querySelectorAll('[data-footer-word]'), { yPercent: 110, duration: 1, stagger: 0.1, ease: 'power4.out' }, 0.2)
        .from(root.querySelectorAll('[data-footer-fade]'), { autoAlpha: 0, y: 20, duration: 0.8, stagger: 0.06 }, 0.5)
    },
    { scope: rootRef },
  )

  const year = useSyncExternalStore(
    emptySubscribe,
    () => new Date().getFullYear(),
    () => 2026,
  )

  return (
    <footer ref={rootRef} className="relative z-10 overflow-hidden border-t border-line bg-[#111827] tech-grid">
      <span aria-hidden="true" data-footer-line className="absolute inset-x-0 top-0 h-px origin-left bg-primary" />

      <div className="flex flex-col gap-16 px-gutter pb-8 pt-20 md:pt-28">
        <div data-footer-fade className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <span className="relative size-14 shrink-0">
              <Image src={SITE.logo.light} alt="ROBOTiX logo" fill sizes="56px" className="object-contain" />
            </span>
            <div className="flex flex-col gap-1">
              <span className="font-display text-2xl font-bold tracking-tight">ROBOTiX</span>
              <span className="text-sm text-silver">
                {SITE.club} · {SITE.institute}
              </span>
            </div>
          </div>
          <p className="text-meta text-muted-foreground md:text-right">
            {SITE.coordinates.latitude} / {SITE.coordinates.longitude}
            <br />
            {SITE.coordinates.decimal}
          </p>
        </div>

        <p className="font-display text-[clamp(3rem,11vw,11rem)] font-bold leading-[0.85] tracking-[-0.05em]" aria-label="Innovate. Create. Automate.">
          {SITE.tagline.map((word) => (
            <span key={word} className="block overflow-hidden" aria-hidden="true">
              <span data-footer-word className="block">
                {word.slice(0, -1)}
                <span className="text-primary">.</span>
              </span>
            </span>
          ))}
        </p>

        <div className="grid grid-cols-2 gap-10 border-t border-line pt-10 md:grid-cols-4">
          <nav data-footer-fade aria-label="Footer" className="flex flex-col gap-4">
            <h2 className="text-meta text-primary">NAVIGATE</h2>
            <ul className="flex flex-col gap-2">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a href={item.href} data-cursor="button" className="font-display text-sm font-medium tracking-[0.1em] text-soft transition-colors hover:text-primary">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div data-footer-fade className="flex flex-col gap-4">
            <h2 className="text-meta text-primary">SOCIAL</h2>
            <ul className="flex flex-col gap-2">
              {SOCIAL_LINKS.map((link) => (
                <li key={link.label} className="text-sm">
                  {link.href ? (
                    <a href={link.href} target="_blank" rel="noreferrer" data-cursor="button" className="text-soft transition-colors hover:text-primary">
                      {link.label}
                    </a>
                  ) : (
                    <span className="text-muted-foreground">
                      {link.label} <span className="font-mono text-[11px]">— link TBA</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div data-footer-fade className="flex flex-col gap-4">
            <h2 className="text-meta text-primary">CONTACT</h2>
            <dl className="flex flex-col gap-2 text-sm">
              <div>
                <dt className="sr-only">Email</dt>
                <dd>
                  {CONTACT.email ? (
                    <a href={`mailto:${CONTACT.email}`} className="text-soft hover:text-primary">
                      {CONTACT.email}
                    </a>
                  ) : (
                    <span className="text-muted-foreground">Email — TBA</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="sr-only">Phone</dt>
                <dd className="text-muted-foreground">{CONTACT.phone ?? 'Phone — TBA'}</dd>
              </div>
              <div>
                <dt className="sr-only">Location</dt>
                <dd className="text-soft">{CONTACT.location}</dd>
              </div>
            </dl>
          </div>

          <div data-footer-fade className="flex flex-col items-start gap-4">
            <h2 className="text-meta text-primary">SYSTEM</h2>
            <p className="text-sm leading-relaxed text-silver">{SITE.club}, {SITE.institute}, {SITE.region}.</p>
            <button
              type="button"
              onClick={() => scrollToTarget(0, { duration: 2 })}
              data-cursor="button"
              className="group mt-2 flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-foreground transition-colors hover:text-primary"
            >
              <span className="flex size-10 items-center justify-center border border-foreground/20 transition-colors group-hover:border-primary">
                <ArrowUp aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:-translate-y-1" />
              </span>
              BACK TO TOP
            </button>
          </div>
        </div>

        <div data-footer-fade className="text-meta flex flex-col justify-between gap-2 border-t border-line pt-6 text-muted-foreground sm:flex-row">
          <span>© {year} ROBOTiX — Robotics Club, NIT Raipur. All rights reserved.</span>
          <span>INNOVATE. CREATE. AUTOMATE.</span>
        </div>
      </div>
    </footer>
  )
}
