'use client'

import { TextReveal } from '@/components/animation/TextReveal'
import { GalleryEngine } from '@/components/gallery/GalleryEngine'
import { SectionLabel } from '@/components/ui/SectionLabel'

export function Gallery() {
  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="relative z-20 border-t border-line bg-background pt-20 md:pt-28"
    >
      <div className="mx-auto flex w-full flex-col gap-8 px-gutter pb-12">
        <div className="flex flex-col justify-between gap-6 border-b border-line pb-8 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-6">
            <SectionLabel index="03" label="GALLERY" />
            <TextReveal
              as="h2"
              id="gallery-heading"
              className="font-display text-section max-w-4xl font-bold uppercase tracking-[-0.035em] text-foreground"
            >
              INSIDE THE ROBOTICS ARCHIVE.
            </TextReveal>
          </div>
          <p className="text-meta max-w-sm text-muted-foreground lg:text-right">
            CURVED 3D EXHIBITION CORRIDOR — SCROLL, DRAG OR SELECT FRAMES TO INSPECT.
          </p>
        </div>
      </div>

      <GalleryEngine />
    </section>
  )
}
