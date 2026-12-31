'use client'

import Image from 'next/image'
import { useRef, type ReactNode } from 'react'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/utils'

interface ImageRevealProps {
  src: string
  alt: string
  sizes?: string
  className?: string
  imageClassName?: string
  start?: string
  children?: ReactNode
}

export function ImageReveal({
  src,
  alt,
  sizes = '(min-width: 1024px) 45vw, 100vw',
  className,
  imageClassName,
  start = 'top 80%',
  children,
}: ImageRevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el || prefersReducedMotion()) return
      const img = el.querySelector('img')
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start, once: true } })
      tl.fromTo(
        el,
        { clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)' },
        { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 1.1, ease: 'expo.inOut' },
      )
      if (img) tl.from(img, { scale: 1.35, duration: 1.4, ease: 'power3.out' }, 0)
    },
    { scope: ref },
  )

  return (
    <div ref={ref} className={cn('relative overflow-hidden', className)} data-cursor="image" data-cursor-label="IMAGE">
      <Image src={src} alt={alt} fill sizes={sizes} className={cn('object-cover', imageClassName)} />
      {children}
    </div>
  )
}
