'use client'

import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/Button'
import type { GalleryItem } from '@/data/content'
import { gsap, prefersReducedMotion } from '@/lib/gsap'

interface GalleryOverlayProps {
  item: GalleryItem | null
  nextItem: GalleryItem | null
  index: number
  total: number
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}

export function GalleryOverlay({
  item,
  nextItem,
  index,
  total,
  onClose,
  onPrev,
  onNext,
}: GalleryOverlayProps) {
  const cardRef = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!item) return
    closeRef.current?.focus()
    const el = cardRef.current
    if (!el || prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      gsap.from(el.querySelectorAll('[data-detail-fade]'), {
        autoAlpha: 0,
        y: 16,
        duration: 0.45,
        stagger: 0.05,
        delay: 0.16,
        ease: 'power3.out',
      })
    }, cardRef)

    return () => ctx.revert()
  }, [item])

  if (!item) return null

  const formattedIndex = String(index + 1).padStart(2, '0')
  const formattedTotal = String(total).padStart(2, '0')

  return (
    <section
      ref={cardRef}
      role="dialog"
      aria-modal="false"
      aria-label={item.title}
      className="pointer-events-auto absolute z-30 flex flex-col overflow-y-auto border border-line bg-background/90 p-5 backdrop-blur-md max-[819px]:inset-x-4 max-[819px]:bottom-4 max-[819px]:top-[calc(36%+104px)] min-[820px]:right-10 min-[820px]:top-1/2 min-[820px]:max-h-[calc(100%-120px)] min-[820px]:w-[min(426px,42vw)] min-[820px]:-translate-y-1/2 min-[820px]:p-7"
    >
      <div data-detail-fade className="flex items-center justify-between border-b border-line pb-4">
        <div className="flex items-center gap-3">
          <span className="size-2 bg-primary" aria-hidden="true" />
          <span className="text-meta text-primary">
            {formattedIndex} / {formattedTotal}
          </span>
          {item.isPlaceholder && (
            <span className="text-meta border border-line px-2 py-0.5 text-[10px] text-muted-foreground">
              PLACEHOLDER
            </span>
          )}
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          data-cursor="button"
          aria-label="Close gallery detail"
          className="group flex h-8 items-center gap-2 border border-foreground/20 px-3 font-mono text-[10px] tracking-[0.18em] transition-colors hover:border-primary"
        >
          CLOSE
          <X aria-hidden="true" className="size-3.5 transition-transform duration-300 group-hover:rotate-90" />
        </button>
      </div>

      <p data-detail-fade className="text-meta mt-5 text-[10px] text-primary">
        {item.category.toUpperCase()} · {item.date ?? 'DATE TBA'}
      </p>

      <h3
        data-detail-fade
        className="font-display mt-2 text-3xl font-bold leading-[1.02] tracking-tight text-foreground md:text-4xl"
      >
        {item.title}
      </h3>

      <p data-detail-fade className="mt-4 text-sm leading-relaxed text-silver">
        {item.description}
      </p>

      <dl data-detail-fade className="mt-6 shrink-0">
        <div className="flex h-10 items-center justify-between border-t border-line">
          <dt className="text-meta text-[10px] text-muted-foreground">CATEGORY</dt>
          <dd className="text-xs font-medium text-soft">{item.category}</dd>
        </div>
        <div className="flex h-10 items-center justify-between border-t border-line">
          <dt className="text-meta text-[10px] text-muted-foreground">DATE</dt>
          <dd className="text-xs font-medium text-soft">{item.date ?? 'TBA'}</dd>
        </div>
        <div className="flex h-10 items-center justify-between border-t border-b border-line">
          <dt className="text-meta text-[10px] text-muted-foreground">ARCHIVE</dt>
          <dd className="text-xs font-medium text-soft">ROBOTiX · NIT Raipur</dd>
        </div>
      </dl>

      <div data-detail-fade className="mt-6 flex shrink-0 items-center justify-between gap-4">
        <Button variant="secondary" size="sm" icon="none" onClick={onPrev}>
          <span className="inline-flex items-center gap-2">
            <ArrowLeft aria-hidden="true" className="size-3.5" /> PREV
          </span>
        </Button>

        {nextItem && (
          <button
            type="button"
            onClick={onNext}
            data-cursor="button"
            className="group text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span className="text-meta block text-[9px] text-muted-foreground">NEXT FRAME</span>
            <span className="inline-flex items-center gap-1.5 font-display text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
              {nextItem.title}
              <ArrowRight aria-hidden="true" className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          </button>
        )}
      </div>
    </section>
  )
}
