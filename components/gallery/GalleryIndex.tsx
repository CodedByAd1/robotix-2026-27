'use client'

import type { GalleryItem } from '@/data/content'
import { cn } from '@/lib/utils'

interface GalleryIndexProps {
  items: GalleryItem[]
  activeIndex: number
  selectedIndex: number | null
  onJump: (index: number) => void
}

export function GalleryIndex({
  items,
  activeIndex,
  selectedIndex,
  onJump,
}: GalleryIndexProps) {
  if (selectedIndex !== null) return null

  return (
    <nav
      aria-label="Gallery index"
      className="pointer-events-auto absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-1 sm:flex lg:right-9"
    >
      {items.map((item, idx) => {
        const active = activeIndex === idx
        const num = String(idx + 1).padStart(2, '0')
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onJump(idx)}
            data-cursor="button"
            aria-label={`Walk to ${num} ${item.title}`}
            aria-current={active ? 'true' : undefined}
            className="group flex h-6 items-center gap-2.5 text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span
              className={cn(
                'text-meta text-[10px] font-bold tracking-[0.08em] whitespace-nowrap transition-all duration-300 max-md:hidden',
                active
                  ? 'translate-x-0 text-foreground opacity-100'
                  : 'translate-x-2 text-silver opacity-0 group-hover:translate-x-0 group-hover:opacity-70',
              )}
            >
              {item.title.toUpperCase()}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                'h-px transition-all duration-500 ease-rx',
                active ? 'w-8 bg-primary' : 'w-3.5 bg-line group-hover:w-5 group-hover:bg-silver',
              )}
            />
            <span
              className={cn(
                'text-meta text-[10px] transition-colors duration-200',
                active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground',
              )}
            >
              {num}
            </span>
          </button>
        )
      })}
    </nav>
  )
}
