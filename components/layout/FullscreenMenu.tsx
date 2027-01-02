'use client'

import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { NAV_ITEMS, SITE, SOCIAL_LINKS } from '@/data/content'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { getLenis } from '@/lib/lenis-store'
import { cn } from '@/lib/utils'

interface FullscreenMenuProps {
  open: boolean
  onClose: () => void
  activeId: string
}

const CLOSED_TOP = 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)'
const OPEN = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)'
const CLOSED_BOTTOM = 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)'

export function FullscreenMenu({ open, onClose, activeId }: FullscreenMenuProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const firstRun = useRef(true)

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      if (firstRun.current) {
        firstRun.current = false
        gsap.set(root, { clipPath: CLOSED_TOP, visibility: 'hidden' })
        return
      }
      const reduced = prefersReducedMotion()
      const links = root.querySelectorAll('[data-menu-link]')
      const fades = root.querySelectorAll('[data-menu-fade]')

      if (open) {
        getLenis()?.stop()
        gsap
          .timeline()
          .set(root, { visibility: 'visible', clipPath: CLOSED_TOP })
          .to(root, { clipPath: OPEN, duration: reduced ? 0.01 : 0.8, ease: 'expo.inOut' })
          .from(links, { yPercent: 110, duration: 0.7, stagger: 0.06, ease: 'power4.out' }, reduced ? 0 : '-=0.35')
          .from(fades, { autoAlpha: 0, y: 12, duration: 0.5, stagger: 0.04 }, '<0.1')
          .call(() => root.querySelector<HTMLElement>('[data-menu-close]')?.focus())
      } else {
        getLenis()?.start()
        gsap
          .timeline()
          .to(root, { clipPath: CLOSED_BOTTOM, duration: reduced ? 0.01 : 0.7, ease: 'expo.inOut' })
          .set(root, { visibility: 'hidden', clipPath: CLOSED_TOP })
      }
    },
    { scope: rootRef, dependencies: [open] },
  )

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <div
      ref={rootRef}
      id="fullscreen-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      inert={!open}
      className="fixed inset-0 z-[75] flex flex-col bg-ink tech-grid"
      style={{ visibility: 'hidden' }}
    >
      <div className="flex h-[var(--rx-nav-height)] items-center justify-between px-gutter">
        <span data-menu-fade className="text-meta text-muted-foreground">
          NAVIGATION / {NAV_ITEMS.length.toString().padStart(2, '0')} SECTIONS
        </span>
        <button
          type="button"
          data-menu-close
          onClick={onClose}
          data-cursor="button"
          className="group flex h-10 items-center gap-3 border border-foreground/20 px-4 font-mono text-[11px] tracking-[0.2em] transition-colors duration-300 hover:border-primary"
        >
          CLOSE
          <X aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:rotate-90" />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-10 px-gutter pb-10 pt-6 lg:flex-row lg:items-end">
        <nav aria-label="Menu">
          <ul className="flex flex-col">
            {NAV_ITEMS.map((item) => {
              const active = activeId === item.id
              return (
                <li key={item.id} className="overflow-hidden border-b border-line/60 last:border-b-0">
                  <a
                    href={item.href}
                    onClick={onClose}
                    data-menu-link
                    data-cursor="button"
                    aria-current={active ? 'true' : undefined}
                    className="group flex items-baseline gap-5 py-2 md:gap-8"
                  >
                    <span className={cn('text-meta w-8', active ? 'text-primary' : 'text-muted-foreground')}>
                      {item.index}
                    </span>
                    <span
                      className={cn(
                        'font-display text-[clamp(2.75rem,8vw,6.5rem)] font-bold leading-[0.95] tracking-tight transition-[color,transform] duration-300 ease-rx group-hover:translate-x-3 group-hover:text-primary',
                        active ? 'text-foreground' : 'text-foreground/70',
                      )}
                    >
                      {item.label}
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex flex-col gap-8 lg:max-w-xs lg:text-right">
          <div data-menu-fade className="flex flex-col gap-1">
            <span className="text-meta text-primary">{SITE.institute.toUpperCase()}</span>
            <span className="text-meta text-muted-foreground">
              {SITE.coordinates.latitude} {SITE.coordinates.longitude}
            </span>
          </div>
          <ul data-menu-fade className="flex flex-wrap gap-x-5 gap-y-2 lg:justify-end">
            {SOCIAL_LINKS.map((link) => (
              <li key={link.label} className="text-meta">
                {link.href ? (
                  <a href={link.href} target="_blank" rel="noreferrer" className="text-soft hover:text-primary">
                    {link.label.toUpperCase()}
                  </a>
                ) : (
                  <span className="text-muted-foreground">{link.label.toUpperCase()} — TBA</span>
                )}
              </li>
            ))}
          </ul>
          <p data-menu-fade className="font-display text-xl font-semibold tracking-tight">
            INNOVATE<span className="text-primary">.</span> CREATE<span className="text-primary">.</span> AUTOMATE
            <span className="text-primary">.</span>
          </p>
        </div>
      </div>
    </div>
  )
}
