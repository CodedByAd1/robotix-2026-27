import * as THREE from 'three'
import type { GalleryItem } from '@/data/content'
import { bend, CORRIDOR_HH, CORRIDOR_HW } from './Corridor'
import panelFrag from './shaders/panel.frag'
import panelVert from './shaders/panel.vert'

export type PanelSide = 'right' | 'left' | 'floor' | 'ceiling'

const SIDE_IDS: Record<PanelSide, number> = {
  right: 0,
  left: 1,
  floor: 2,
  ceiling: 3,
}

const LAYOUT_SIDES: PanelSide[] = [
  'right',
  'left',
  'ceiling',
  'floor',
  'right',
  'left',
  'floor',
  'right',
  'left',
  'ceiling',
]

function surface(side: PanelSide, ratio: number) {
  if (side === 'left' || side === 'right') {
    const w = Math.min(5.2 * ratio, 6.2)
    return {
      size: [w, w / ratio] as [number, number],
      at: [side === 'left' ? -CORRIDOR_HW + 0.03 : CORRIDOR_HW - 0.03, 0] as [number, number],
    }
  }
  const w = ratio < 1 ? 3.6 : 5.2
  return {
    size: [w, w / ratio] as [number, number],
    at: [0, side === 'floor' ? -CORRIDOR_HH + 0.03 : CORRIDOR_HH - 0.03] as [number, number],
  }
}

export interface PanelPiece {
  i: number
  item: GalleryItem
  side: PanelSide
  ratio: number
  offset: number
  decor: boolean
  size: [number, number]
  at: [number, number]
  fly: number
  to: number
  mat: THREE.ShaderMaterial
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  dispose: () => void
}

export function createPanelPiece(
  item: GalleryItem,
  index: number,
  offset: number,
  sharedGeo: THREE.PlaneGeometry,
  loader: THREE.TextureLoader,
  maxAnisotropy: number,
  options?: { side?: PanelSide; ratio?: number; decor?: boolean },
): PanelPiece {
  const side = options?.side ?? LAYOUT_SIDES[index % LAYOUT_SIDES.length]
  const ratio = options?.ratio ?? item.aspect
  const decor = Boolean(options?.decor)
  const s = surface(side, ratio)

  const mat = new THREE.ShaderMaterial({
    vertexShader: panelVert,
    fragmentShader: panelFrag,
    side: THREE.DoubleSide,
    transparent: true,
    uniforms: {
      uCam: { value: -5 },
      uMap: { value: null },
      uHasMap: { value: 0 },
      uCenter: { value: new THREE.Vector3(s.at[0], s.at[1], 0) },
      uSize: { value: new THREE.Vector2(s.size[0], s.size[1]) },
      uRect: { value: new THREE.Vector4(0, 0, 1, 1) },
      uSide: { value: SIDE_IDS[side] },
      uFly: { value: 0 },
      uHover: { value: 0 },
      uAspect: { value: ratio },
    },
  })

  let disposed = false
  let loadedTex: THREE.Texture | null = null

  loader.load(
    item.image,
    (tex) => {
      if (disposed) {
        tex.dispose()
        return
      }
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = Math.min(4, maxAnisotropy)
      tex.minFilter = THREE.LinearMipmapLinearFilter
      tex.magFilter = THREE.LinearFilter
      loadedTex = tex
      mat.uniforms.uMap.value = tex
      mat.uniforms.uHasMap.value = 1
    },
    undefined,
    () => {
      // Keep architectural dark frame fallback if texture fails to load
    },
  )

  const mesh = new THREE.Mesh(sharedGeo, mat)
  mesh.frustumCulled = false
  mesh.renderOrder = 1

  return {
    i: index,
    item,
    side,
    ratio,
    offset,
    decor,
    size: s.size,
    at: s.at,
    fly: 0,
    to: 0,
    mat,
    mesh,
    dispose() {
      disposed = true
      mat.dispose()
      loadedTex?.dispose()
    },
  }
}

export function placePiece(
  piece: PanelPiece,
  W: number,
  H: number,
  fov: number,
) {
  const narrow = W < 820
  const boxW = narrow ? W - 40 : (W - 466) * 0.8
  const boxH = narrow ? H * 0.36 : H * 0.7
  let h = boxH
  let w = h * piece.ratio
  if (w > boxW) {
    w = boxW
    h = w / piece.ratio
  }
  const cx = narrow ? W / 2 : (W - 466) / 2
  const cy = narrow ? 88 + boxH / 2 : H / 2 + 12
  const unit = (2 * 4 * Math.tan((fov * Math.PI) / 360)) / H
  piece.mat.uniforms.uRect.value.set(
    (cx - W / 2) * unit,
    (H / 2 - cy) * unit,
    w * unit,
    h * unit,
  )
}

const _v3 = new THREE.Vector3()
const EDGE_SAMPLES = [0, 0.25, 0.5, 0.75, 1]
const RING: [number, number][] = [
  ...EDGE_SAMPLES.map((t): [number, number] => [t, 0]),
  ...EDGE_SAMPLES.map((t): [number, number] => [1, t]),
  ...EDGE_SAMPLES.map((t): [number, number] => [1 - t, 1]),
  ...EDGE_SAMPLES.map((t): [number, number] => [0, 1 - t]),
]

export function projectPieceOutline(
  piece: PanelPiece,
  cam: number,
  W: number,
  H: number,
  camera: THREE.PerspectiveCamera,
): [number, number][] {
  const { size, at, side, mat } = piece
  const dc = (mat.uniforms.uCenter.value as THREE.Vector3).z
  const pts: [number, number][] = []

  for (const [a, b] of RING) {
    const u = a - 0.5
    const v = b - 0.5
    let x = at[0]
    let y = at[1]
    let d = dc

    if (side === 'left' || side === 'right') {
      y += v * size[1]
      d += side === 'right' ? -u * size[0] : u * size[0]
    } else {
      x += u * size[0]
      d += side === 'floor' ? v * size[1] : -v * size[1]
    }

    const o = bend(cam, d)
    _v3.set(x + o[0], y + o[1], -d).applyMatrix4(camera.matrixWorldInverse)
    if (_v3.z > -0.2) _v3.z = -0.2
    _v3.applyMatrix4(camera.projectionMatrix)
    pts.push([((_v3.x + 1) * W) / 2, ((1 - _v3.y) * H) / 2])
  }

  return pts
}

export function pointInPolygon(x: number, y: number, pts: [number, number][]): boolean {
  let hit = false
  for (let k = 0; k < pts.length; k++) {
    const [ax, ay] = pts[k]
    const [bx, by] = pts[(k + 1) % pts.length]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) {
      hit = !hit
    }
  }
  return hit
}
