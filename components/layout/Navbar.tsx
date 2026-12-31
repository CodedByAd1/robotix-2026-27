'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'
import { NAV_ITEMS, SITE } from '@/data/content'
import { cn } from '@/lib/utils'
import { FullscreenMenu } from './FullscreenMenu'

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [activeId, setActiveId] = useState('home')
  const [menuOpen, setMenuOpen] = useState(false)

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

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-[70] border-b transition-[background-color,border-color,backdrop-filter] duration-500 ease-rx',
          scrolled ? 'border-line bg-background/80 backdrop-blur-md' : 'border-transparent bg-transparent',
        )}
      >
        <div className="flex h-[var(--rx-nav-height)] items-center justify-between gap-6 px-gutter">
          <a href="#home" className="group flex items-center gap-3" aria-label="ROBOTiX — back to top" data-cursor="button">
            <span className="relative size-10 shrink-0">
              <Image src={SITE.logo.light} alt="" fill sizes="40px" priority className="object-contain" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-lg font-bold tracking-tight">ROBOTiX</span>
              <span className="text-meta mt-1 text-[10px] text-muted-foreground transition-colors group-hover:text-primary">
                NIT RAIPUR
              </span>
            </span>
          </a>

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-8">
              {NAV_ITEMS.map((item) => {
                const active = activeId === item.id
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      aria-current={active ? 'true' : undefined}
                      data-cursor="button"
                      className={cn(
                        'group relative flex items-center gap-2 py-2 font-display text-[13px] font-medium tracking-[0.12em] transition-colors duration-300',
                        active ? 'text-foreground' : 'text-silver hover:text-foreground',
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

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-controls="fullscreen-menu"
            data-cursor="button"
            className="group flex h-10 items-center gap-3 border border-foreground/20 px-4 font-mono text-[11px] tracking-[0.2em] transition-colors duration-300 hover:border-primary"
          >
            MENU
            <span aria-hidden="true" className="flex w-5 flex-col gap-1">
              <span className="h-px w-full bg-foreground transition-transform duration-300 ease-rx group-hover:scale-x-75" />
              <span className="h-px w-full origin-right bg-primary transition-transform duration-300 ease-rx group-hover:scale-x-50" />
            </span>
          </button>
        </div>
      </header>
      <FullscreenMenu open={menuOpen} onClose={() => setMenuOpen(false)} activeId={activeId} />
    </>
  )
}
