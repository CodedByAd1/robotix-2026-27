export const CRITICAL_ASSETS = ['fonts', 'logo', 'hexapod'] as const
export type CriticalAsset = (typeof CRITICAL_ASSETS)[number]

export const ASSET_READY_EVENT = 'robotix:asset-ready'
export const PRELOADED_EVENT = 'robotix:preloaded'
export const CURSOR_REFRESH_EVENT = 'robotix:cursor'

const readyAssets = new Set<CriticalAsset>()
let preloaded = false

export function markAssetReady(asset: CriticalAsset) {
  if (readyAssets.has(asset)) return
  readyAssets.add(asset)
  window.dispatchEvent(new CustomEvent(ASSET_READY_EVENT, { detail: asset }))
}

export function isAssetReady(asset: CriticalAsset) {
  return readyAssets.has(asset)
}

export function markPreloaded() {
  if (preloaded) return
  preloaded = true
  window.dispatchEvent(new Event(PRELOADED_EVENT))
}

export function onPreloaded(callback: () => void): () => void {
  if (preloaded) {
    callback()
    return () => {}
  }
  const handler = () => callback()
  window.addEventListener(PRELOADED_EVENT, handler, { once: true })
  return () => window.removeEventListener(PRELOADED_EVENT, handler)
}

export function refreshCursor() {
  window.dispatchEvent(new Event(CURSOR_REFRESH_EVENT))
}
