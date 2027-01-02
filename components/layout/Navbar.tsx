'use client'

import { X } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { NAV_ITEMS, SITE } from '@/data/content'
import { getLenis } from '@/lib/lenis-store'
import { cn } from '@/lib/utils'
import { FullscreenMenu } from './FullscreenMenu'

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [activeId, setActiveId] = useState('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [loginOpen, setLoginOpen] = useState(false)
  const loginCloseRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let frame = 0
    const measure = () => {
      frame = 0
      setScrolled(window.scrollY > 40)
      const line = window.innerHeight * 0.45
      let current = NAV_ITEMS[0].id
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id)
        if (el && el.getBoundingClientRect().top <= line) current = item.id
      }
      setActiveId(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    if (!loginOpen) return
    getLenis()?.stop()
    loginCloseRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLoginOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      getLenis()?.start()
    }
  }, [loginOpen])

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-[70]">
        {/* Stepped black backdrop + industrial orange chamfered border (desktop/tablet) */}
        <div
          aria-hidden="true"
          className="relative hidden h-[92px] w-full md:block"
        >
          <div
            className={cn(
              'absolute inset-0 transition-colors duration-500 ease-rx',
              scrolled ? 'bg-[#050505]/92 backdrop-blur-md' : 'bg-[#050505]/75 backdrop-blur-sm',
            )}
            style={{
              clipPath: 'polygon(0 0, 100% 0, 100% 62px, 47% 62px, 36% 90px, 0 90px)',
            }}
          />
          <svg
            viewBox="0 0 1000 92"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full"
          >
            <path
              d="M 0 90 L 360 90 L 470 62 L 1000 62"
              fill="none"
              stroke="#FF5A1F"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
              opacity={scrolled ? 0.95 : 0.75}
            />
          </svg>
        </div>

        {/* Mobile flat bar */}
        <div
          aria-hidden="true"
          className={cn(
            'absolute inset-x-0 top-0 h-[72px] border-b transition-colors duration-500 ease-rx md:hidden',
            scrolled ? 'border-primary/80 bg-[#050505]/95 backdrop-blur-md' : 'border-primary/50 bg-[#050505]/80 backdrop-blur-sm',
          )}
        />

        {/* Navbar Content */}
        <div className="pointer-events-auto absolute inset-x-0 top-0 flex items-start justify-between gap-4 px-gutter">
          {/* Left stepped brand + tagline block */}
          <a
            href="#home"
            aria-label="ROBOTiX — back to top"
            data-cursor="button"
            className="group flex flex-col justify-center py-2.5 md:h-[90px] md:py-0"
          >
            <span className="flex items-center gap-3">
              <span className="relative size-8 shrink-0 md:size-9">
                <Image src={SITE.logo.light} alt="" fill sizes="36px" priority className="object-contain" />
              </span>
              <span className="font-corpta text-lg font-bold tracking-tight text-foreground md:text-xl">
                ROBOTiX <span className="text-primary">Club</span>
              </span>
            </span>
            <span className="mt-1 hidden font-mono text-[11px] tracking-[0.12em] text-soft/90 md:inline-flex md:items-center md:gap-2">
              <span>Innovate</span>
              <span className="text-primary" aria-hidden="true">.</span>
              <span>Create</span>
              <span className="text-primary" aria-hidden="true">.</span>
              <span>Automate</span>
            </span>
          </a>

          {/* Right upper nav links + LOGIN button (and mobile menu toggle) */}
          <div className="flex h-[72px] items-center gap-3 md:h-[62px] md:gap-5 lg:gap-8">
            <nav aria-label="Primary" className="hidden md:block">
              <ul className="flex items-center gap-5 lg:gap-7">
                {NAV_ITEMS.map((item) => {
                  const active = activeId === item.id
                  return (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        aria-current={active ? 'true' : undefined}
                        data-cursor="button"
                        className={cn(
                          'group relative flex items-center gap-1.5 py-1.5 font-mono text-[11px] font-medium tracking-[0.16em] transition-colors duration-300 lg:text-[12px]',
                          active ? 'text-primary' : 'text-soft hover:text-primary',
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            'size-1.5 bg-primary transition-transform duration-300 ease-rx',
                            active ? 'scale-100' : 'scale-0 group-hover:scale-100',
                          )}
                        />
                        {item.label}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>

            <Button
              variant="secondary"
              size="sm"
              icon="none"
              onClick={() => setLoginOpen(true)}
              className="h-9 px-5 tracking-[0.2em]"
            >
              LOGIN
            </Button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="fullscreen-menu"
              aria-label="Open navigation menu"
              data-cursor="button"
              className="group flex h-9 items-center justify-center border border-foreground/20 px-2.5 md:hidden"
            >
              <span aria-hidden="true" className="flex w-4 flex-col gap-1">
                <span className="h-[1.5px] w-full bg-foreground" />
                <span className="h-[1.5px] w-full bg-primary" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <FullscreenMenu open={menuOpen} onClose={() => setMenuOpen(false)} activeId={activeId} />

      {loginOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-portal-title"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-background/85 p-4 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLoginOpen(false)
          }}
        >
          <div className="relative w-full max-w-md border border-line bg-[#050505] p-6 tech-grid md:p-8">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <span className="text-meta text-primary">ROBOTiX // MEMBER ACCESS</span>
              <button
                ref={loginCloseRef}
                type="button"
                onClick={() => setLoginOpen(false)}
                data-cursor="button"
                aria-label="Close login modal"
                className="group flex h-8 items-center gap-2 border border-foreground/20 px-3 font-mono text-[10px] tracking-[0.18em] transition-colors hover:border-primary"
              >
                CLOSE
                <X aria-hidden="true" className="size-3.5 transition-transform duration-300 group-hover:rotate-90" />
              </button>
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <h2 id="login-portal-title" className="font-display text-2xl font-bold tracking-tight text-foreground">
                MEMBER PORTAL
              </h2>
              <p className="text-sm leading-relaxed text-silver">
                Club member login and internal lab portal access will be available soon.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
              <span className="text-meta text-[10px] text-muted-foreground">NIT RAIPUR · EST. 2015</span>
              <a
                href="https://robotix.nitrr.ac.in/"
                target="_blank"
                rel="noreferrer"
                data-cursor="button"
                className="text-meta text-[10px] text-primary transition-colors hover:text-foreground"
              >
                ROBOTIX.NITRR.AC.IN →
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
