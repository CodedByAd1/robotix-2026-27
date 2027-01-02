'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { SITE } from '@/data/content'
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap'
import { getLenis } from '@/lib/lenis-store'
import {
  ASSET_READY_EVENT,
  CRITICAL_ASSETS,
  type CriticalAsset,
  isAssetReady,
  markAssetReady,
  markPreloaded,
} from '@/lib/loading'

const STATUS_LABELS: Record<CriticalAsset, string> = {
  fonts: 'TYPE.MATRIX',
  logo: 'VISUAL.IDENT',
  hexapod: 'HEXAPOD.CORE',
}

const MAX_WAIT_MS = 7000

export function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const pctRef = useRef<HTMLSpanElement>(null)
  const [ready, setReady] = useState<CriticalAsset[]>([])
  const [done, setDone] = useState(false)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const html = document.documentElement
    html.dataset.loading = 'true'
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    getLenis()?.stop()

    const reduced = prefersReducedMotion()
    const progress = { value: 0 }
    let finishing = false

    const render = () => {
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress.value})`
      if (pctRef.current) pctRef.current.textContent = String(Math.round(progress.value * 100)).padStart(3, '0')
    }

    const intro = gsap.timeline()
    if (!reduced) {
      intro
        .from(root.querySelector('[data-pre-logo]'), { autoAlpha: 0, scale: 0.85, duration: 0.7, ease: 'power3.out' })
        .from(root.querySelectorAll('[data-pre-line]'), { scaleX: 0, duration: 0.9, stagger: 0.08, ease: 'expo.inOut' }, 0.1)
        .from(root.querySelectorAll('[data-pre-fade]'), { autoAlpha: 0, y: 8, duration: 0.5, stagger: 0.05 }, 0.3)
    }

    const finish = () => {
      if (finishing) return
      finishing = true
      const complete = () => {
        delete html.dataset.loading
        getLenis()?.start()
        setDone(true)
        ScrollTrigger.refresh()
      }
      if (reduced) {
        markPreloaded()
        gsap.to(root, { autoAlpha: 0, duration: 0.3, onComplete: complete })
        return
      }
      gsap
        .timeline({ delay: 0.15, onComplete: complete })
        .to(root.querySelectorAll('[data-pre-fade], [data-pre-logo]'), { autoAlpha: 0, y: -10, duration: 0.4, stagger: 0.02, ease: 'power2.in' })
        .call(markPreloaded, [], 0.45)
        .to(
          root,
          { clipPath: 'polygon(0% 0%, 100% 0%, 100% -20%, 0% 0%)', duration: 1.05, ease: 'expo.inOut' },
          0.3,
        )
    }

    const update = () => {
      const readyNow = CRITICAL_ASSETS.filter(isAssetReady)
      setReady(readyNow)
      gsap.to(progress, {
        value: readyNow.length / CRITICAL_ASSETS.length,
        duration: reduced ? 0.1 : 0.7,
        ease: 'power2.out',
        overwrite: true,
        onUpdate: render,
        onComplete: () => {
          if (progress.value >= 1) finish()
        },
      })
    }

    window.addEventListener(ASSET_READY_EVENT, update)
    update()

    document.fonts?.ready.then(() => markAssetReady('fonts')).catch(() => markAssetReady('fonts'))
    const logo = new window.Image()
    logo.src = SITE.logo.light
    logo
      .decode()
      .catch(() => undefined)
      .finally(() => markAssetReady('logo'))

    const safety = window.setTimeout(() => CRITICAL_ASSETS.forEach(markAssetReady), MAX_WAIT_MS)

    return () => {
      window.removeEventListener(ASSET_READY_EVENT, update)
      window.clearTimeout(safety)
      intro.kill()
      delete html.dataset.loading
    }
  }, [])

  if (done) return null

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label="Loading ROBOTiX"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background tech-grid"
      style={{ clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' }}
    >
      <div aria-hidden="true" data-pre-line className="absolute inset-x-0 top-[18%] h-px origin-left bg-line" />
      <div aria-hidden="true" data-pre-line className="absolute inset-x-0 bottom-[18%] h-px origin-right bg-line" />

      <div className="flex w-[min(340px,78vw)] flex-col items-center gap-10">
        <div data-pre-logo className="relative size-24 md:size-28">
          <Image src={SITE.logo.light} alt="ROBOTiX logo" fill sizes="112px" priority className="object-contain" />
        </div>

        <div className="flex w-full flex-col gap-3">
          <div data-pre-fade className="text-meta flex items-end justify-between text-silver">
            <span>SYSTEM BOOT</span>
            <span className="font-mono text-2xl tracking-normal text-foreground">
              <span ref={pctRef}>000</span>
              <span className="text-primary">%</span>
            </span>
          </div>
          <div className="relative h-px w-full bg-line" data-pre-fade>
            <div ref={barRef} className="absolute inset-0 origin-left bg-primary" style={{ transform: 'scaleX(0)' }} />
          </div>
          <ul className="mt-2 flex flex-col gap-1.5">
            {CRITICAL_ASSETS.map((asset) => {
              const isReady = ready.includes(asset)
              return (
                <li key={asset} data-pre-fade className="text-meta flex items-center justify-between text-muted-foreground">
                  <span>{STATUS_LABELS[asset]}</span>
                  <span className={isReady ? 'text-primary' : 'text-muted-foreground'}>
                    {isReady ? '[ OK ]' : '[ .. ]'}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      <div data-pre-fade className="text-meta absolute bottom-6 left-gutter text-muted-foreground">
        ROBOTiX / NIT RAIPUR
      </div>
      <div data-pre-fade className="text-meta absolute bottom-6 right-gutter hidden text-muted-foreground sm:block">
        INNOVATE. CREATE. AUTOMATE.
      </div>
    </div>
  )
}
