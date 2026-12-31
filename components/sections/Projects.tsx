'use client'

import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ImageReveal } from '@/components/animation/ImageReveal'
import { TextReveal } from '@/components/animation/TextReveal'
import { Button } from '@/components/ui/Button'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { PROJECTS, type Project } from '@/data/content'
import { gsap, isFinePointer, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { getLenis } from '@/lib/lenis-store'
import { refreshCursor } from '@/lib/loading'
import { cn } from '@/lib/utils'

function ProjectCard({
  project,
  featured = false,
  aspectClass,
  onSelect,
}: {
  project: Project
  featured?: boolean
  aspectClass: string
  onSelect: (project: Project) => void
}) {
  const mediaRef = useRef<HTMLDivElement>(null)
  const moveRef = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null)

  useEffect(() => {
    const el = mediaRef.current
    if (!el || !isFinePointer() || prefersReducedMotion()) return
    moveRef.current = {
      x: gsap.quickTo(el, 'x', { duration: 0.55, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 0.55, ease: 'power3.out' }),
    }
    return () => {
      gsap.killTweensOf(el)
      moveRef.current = null
    }
  }, [])

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!moveRef.current || e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * -18
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * -14
    moveRef.current.x(nx)
    moveRef.current.y(ny)
  }

  const handlePointerLeave = () => {
    moveRef.current?.x(0)
    moveRef.current?.y(0)
  }

  return (
    <article
      data-project-card
      className={cn(
        'group relative border border-line bg-ink/85 transition-colors duration-500 ease-rx hover:border-primary/80',
        featured ? 'grid grid-cols-1 lg:grid-cols-12' : 'flex flex-col',
      )}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <button
        type="button"
        onClick={() => onSelect(project)}
        data-cursor="project"
        data-cursor-label="EXPLORE"
        aria-label={`Inspect ${project.title}`}
        className={cn(
          'relative block w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          featured ? 'lg:col-span-7' : '',
        )}
      >
        <div className={cn('relative w-full overflow-hidden bg-charcoal', aspectClass)}>
          <div ref={mediaRef} className="absolute inset-0 scale-[1.06] will-change-transform">
            <ImageReveal
              src={project.image}
              alt={project.imageAlt}
              sizes={featured ? '(min-width: 1024px) 55vw, 100vw' : '(min-width: 1024px) 33vw, 100vw'}
              className="size-full"
              imageClassName="grayscale contrast-115 transition-transform duration-700 ease-rx group-hover:scale-105 group-hover:grayscale-0"
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/80 via-background/10 to-transparent"
          />

          <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 border border-line bg-background/80 px-2.5 py-1 backdrop-blur-sm">
            <span className="text-meta text-[10px] text-primary">{project.index}</span>
            {project.isPlaceholder && (
              <span className="text-meta text-[10px] text-muted-foreground">PLACEHOLDER</span>
            )}
          </div>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 right-4 flex size-10 items-center justify-center border border-foreground/20 bg-background/80 text-foreground transition-[border-color,background-color,color,transform] duration-300 ease-rx group-hover:scale-105 group-hover:border-primary group-hover:bg-primary group-hover:text-background"
          >
            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </button>

      <div
        className={cn(
          'flex flex-1 flex-col justify-between gap-6 p-6 md:p-8',
          featured && 'lg:col-span-5 lg:border-l lg:border-line lg:p-10',
        )}
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-meta text-[10px] text-silver">{project.category.toUpperCase()}</span>
            <span
              aria-hidden="true"
              className="h-px w-8 origin-right bg-primary/50 transition-all duration-500 ease-rx group-hover:w-14 group-hover:bg-primary"
            />
          </div>

          <h3
            className={cn(
              'font-display font-bold tracking-tight text-foreground transition-transform duration-300 ease-rx group-hover:translate-x-1.5',
              featured ? 'text-3xl md:text-4xl' : 'text-2xl',
            )}
          >
            <button
              type="button"
              onClick={() => onSelect(project)}
              data-cursor="project"
              data-cursor-label="EXPLORE"
              className="text-left transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              {project.title}
            </button>
          </h3>

          <p className="text-sm leading-relaxed text-silver md:text-[15px]">{project.summary}</p>
        </div>

        <div className="flex flex-col gap-5 border-t border-line/70 pt-5">
          <ul className="flex flex-wrap gap-2">
            {project.technologies.map((tech, idx) => (
              <li
                key={`${project.id}-tech-${idx}`}
                className="text-meta border border-line bg-charcoal/80 px-2.5 py-1 text-[10px] text-soft"
              >
                {tech}
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => onSelect(project)}
              data-cursor="project"
              data-cursor-label="EXPLORE"
              className="group/link inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-foreground transition-colors hover:text-primary"
            >
              <span>INSPECT SPECIFICATION</span>
              <ArrowRight
                aria-hidden="true"
                className="size-3.5 text-primary transition-transform duration-300 group-hover/link:translate-x-1"
              />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

export function Projects() {
  const sectionRef = useRef<HTMLElement>(null)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)

  const selected = selectedIndex !== null ? PROJECTS[selectedIndex] : null

  const openProject = useCallback((project: Project) => {
    const idx = PROJECTS.findIndex((p) => p.id === project.id)
    setSelectedIndex(idx >= 0 ? idx : 0)
    getLenis()?.stop()
    refreshCursor()
  }, [])

  const closeProject = useCallback(() => {
    setSelectedIndex(null)
    getLenis()?.start()
    refreshCursor()
  }, [])

  const stepProject = useCallback((delta: number) => {
    setSelectedIndex((prev) => {
      if (prev === null) return 0
      return (prev + delta + PROJECTS.length) % PROJECTS.length
    })
  }, [])

  useEffect(() => {
    if (selectedIndex === null) return
    closeBtnRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeProject()
      if (e.key === 'ArrowRight') stepProject(1)
      if (e.key === 'ArrowLeft') stepProject(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
    }
  }, [selectedIndex, closeProject, stepProject])

  useEffect(() => {
    return () => {
      getLenis()?.start()
    }
  }, [])

  useGSAP(
    () => {
      const root = sectionRef.current
      if (!root || prefersReducedMotion()) return

      gsap.from(root.querySelectorAll('[data-project-card]'), {
        y: 36,
        autoAlpha: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 70%', once: true },
      })
    },
    { scope: sectionRef },
  )

  const [featured, second, third, fourth] = PROJECTS

  return (
    <section
      ref={sectionRef}
      id="projects"
      aria-labelledby="projects-heading"
      className="relative z-20 border-t border-line bg-background/95 py-24 md:py-32 lg:py-40"
    >
      <div className="mx-auto flex w-full flex-col gap-14 px-gutter lg:gap-20">
        <div className="flex flex-col justify-between gap-8 border-b border-line pb-8 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-6">
            <SectionLabel index="02" label="PROJECTS" />
            <TextReveal
              as="h2"
              id="projects-heading"
              className="font-display text-section max-w-4xl font-bold uppercase tracking-[-0.035em] text-foreground"
            >
              IDEAS ENGINEERED INTO REALITY.
            </TextReveal>
          </div>
          <p className="text-meta max-w-sm text-muted-foreground lg:text-right">
            PROJECT SLOTS SHOWN AS PLACEHOLDERS UNTIL OFFICIAL ROBOTiX BUILDS &amp; SPECS ARE SUPPLIED.
          </p>
        </div>

        {/* Asymmetric editorial project showcase */}
        <div className="flex flex-col gap-8">
          {featured && (
            <ProjectCard
              project={featured}
              featured
              aspectClass="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[460px]"
              onSelect={openProject}
            />
          )}

          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            {second && (
              <div className="md:col-span-5">
                <ProjectCard
                  project={second}
                  aspectClass="aspect-[4/3]"
                  onSelect={openProject}
                />
              </div>
            )}
            {third && (
              <div className="md:col-span-7">
                <ProjectCard
                  project={third}
                  aspectClass="aspect-[16/10]"
                  onSelect={openProject}
                />
              </div>
            )}
          </div>

          {fourth && (
            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-8 md:col-start-5">
                <ProjectCard
                  project={fourth}
                  featured
                  aspectClass="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[340px]"
                  onSelect={openProject}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Expandable Project Preview Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-[85] flex items-center justify-center bg-background/85 p-4 backdrop-blur-md md:p-8"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeProject()
          }}
        >
          <div className="relative flex max-h-[90dvh] w-full max-w-5xl flex-col overflow-y-auto border border-line bg-ink tech-grid">
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="text-meta text-primary">{selected.index}</span>
                <span className="text-meta text-muted-foreground">
                  {selected.isPlaceholder ? 'PLACEHOLDER ENTRY // TBA' : selected.category.toUpperCase()}
                </span>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeProject}
                data-cursor="button"
                className="group flex h-9 items-center gap-2 border border-foreground/20 px-3 font-mono text-[11px] tracking-[0.18em] transition-colors hover:border-primary"
              >
                CLOSE
                <X aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:rotate-90" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-8 p-6 md:grid-cols-12 md:p-10">
              <div className="relative aspect-[4/3] w-full overflow-hidden border border-line bg-charcoal md:col-span-7">
                <Image
                  src={selected.image}
                  alt={selected.imageAlt}
                  fill
                  sizes="(min-width: 768px) 55vw, 100vw"
                  className="object-cover"
                />
              </div>

              <div className="flex flex-col justify-between gap-6 md:col-span-5">
                <div className="flex flex-col gap-4">
                  <span className="text-meta text-primary">{selected.category.toUpperCase()}</span>
                  <h3 id="project-modal-title" className="font-display text-3xl font-bold tracking-tight">
                    {selected.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-soft">{selected.description}</p>
                  <p className="text-sm leading-relaxed text-silver">{selected.summary}</p>

                  <div className="mt-2 flex flex-col gap-2 border-t border-line pt-4">
                    <span className="text-meta text-[10px] text-muted-foreground">TECHNOLOGIES</span>
                    <ul className="flex flex-wrap gap-2">
                      {selected.technologies.map((tech, idx) => (
                        <li
                          key={`${selected.id}-modal-tech-${idx}`}
                          className="text-meta border border-line bg-charcoal px-2.5 py-1 text-[10px] text-soft"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-line pt-5">
                  <Button variant="secondary" size="sm" icon="none" onClick={() => stepProject(-1)}>
                    <span className="inline-flex items-center gap-2">
                      <ArrowLeft aria-hidden="true" className="size-3.5" /> PREV
                    </span>
                  </Button>
                  <span className="text-meta text-muted-foreground">
                    0{(selectedIndex ?? 0) + 1} / 0{PROJECTS.length}
                  </span>
                  <Button variant="primary" size="sm" icon="none" onClick={() => stepProject(1)}>
                    <span className="inline-flex items-center gap-2">
                      NEXT <ArrowRight aria-hidden="true" className="size-3.5" />
                    </span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
