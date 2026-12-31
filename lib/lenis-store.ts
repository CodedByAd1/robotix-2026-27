import type Lenis from 'lenis'

let instance: Lenis | null = null

export function setLenis(lenis: Lenis | null) {
  instance = lenis
}

export function getLenis(): Lenis | null {
  return instance
}

interface ScrollOptions {
  offset?: number
  immediate?: boolean
  duration?: number
}

export function scrollToTarget(target: number | string | HTMLElement, options: ScrollOptions = {}) {
  const { offset = 0, immediate = false, duration = 1.4 } = options

  if (instance) {
    instance.scrollTo(target, { offset, immediate, duration, force: true })
    return
  }

  const behavior: ScrollBehavior = immediate ? 'auto' : 'smooth'
  if (typeof target === 'number') {
    window.scrollTo({ top: target + offset, behavior })
    return
  }
  const element = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
  if (!element) return
  const top = element.getBoundingClientRect().top + window.scrollY + offset
  window.scrollTo({ top, behavior })
}
