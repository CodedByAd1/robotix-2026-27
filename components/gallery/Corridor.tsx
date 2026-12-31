import * as THREE from 'three'
import corridorFrag from './shaders/corridor.frag'
import corridorVert from './shaders/corridor.vert'

export const CORRIDOR_HW = 6
export const CORRIDOR_HH = 4
export const CORRIDOR_SPACING = 10
export const CORRIDOR_AHEAD = 8.4
export const CORRIDOR_FAR = 100

const curve = (s: number): [number, number] => [
  3.2 * Math.sin(s * 0.043),
  1.1 * Math.sin(s * 0.031),
]

const slope = (s: number): [number, number] => [
  3.2 * 0.043 * Math.cos(s * 0.043),
  1.1 * 0.031 * Math.cos(s * 0.031),
]

export function bend(cam: number, d: number): [number, number] {
  const a = curve(cam + d)
  const b = curve(cam)
  const m = slope(cam)
  return [a[0] - b[0] - m[0] * d, a[1] - b[1] - m[1] * d]
}

function buildWallGeometry(coarse: boolean): THREE.BufferGeometry {
  const pos: number[] = []
  const face: number[] = []
  const idx: number[] = []

  const depthSteps = coarse ? 72 : 120
  const depths = Array.from(
    { length: depthSteps + 1 },
    (_, i) => -3 + Math.pow(i / depthSteps, 1.5) * (CORRIDOR_FAR + 3),
  )

  const faces: Array<[(t: number) => [number, number], number, number]> = [
    [(t) => [-CORRIDOR_HW, -CORRIDOR_HH + t * 2 * CORRIDOR_HH], 2 * CORRIDOR_HH, 1],
    [(t) => [CORRIDOR_HW, -CORRIDOR_HH + t * 2 * CORRIDOR_HH], 2 * CORRIDOR_HH, 1],
    [(t) => [-CORRIDOR_HW + t * 2 * CORRIDOR_HW, -CORRIDOR_HH], 2 * CORRIDOR_HW, 0],
    [(t) => [-CORRIDOR_HW + t * 2 * CORRIDOR_HW, CORRIDOR_HH], 2 * CORRIDOR_HW, 0],
  ]

  const N = coarse ? 10 : 16
  for (const [at, len, axis] of faces) {
    const start = pos.length / 3
    for (const d of depths) {
      for (let i = 0; i <= N; i++) {
        const [x, y] = at(i / N)
        pos.push(x, y, d)
        face.push((i / N) * len, axis)
      }
    }
    for (let j = 0; j < depths.length - 1; j++) {
      for (let i = 0; i < N; i++) {
        const a = start + j * (N + 1) + i
        const b = a + N + 1
        idx.push(a, b, a + 1, b, b + 1, a + 1)
      }
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('face', new THREE.Float32BufferAttribute(face, 2))
  geo.setIndex(idx)
  return geo
}

export interface CorridorHandle {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  glow: THREE.Vector4[]
  update: (
    cam: number,
    dpr: number,
    mouseNdcX: number,
    mouseNdcY: number,
    hover: number,
    aspect: number,
  ) => void
  dispose: () => void
}

export function createCorridor(dpr: number, coarse: boolean): CorridorHandle {
  const glow = Array.from({ length: 10 }, () => new THREE.Vector4())
  const geometry = buildWallGeometry(coarse)

  const material = new THREE.ShaderMaterial({
    vertexShader: corridorVert,
    fragmentShader: corridorFrag,
    side: THREE.DoubleSide,
    uniforms: {
      uCam: { value: -5 },
      uDpr: { value: dpr },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uHover: { value: 0 },
      uAspect: { value: new THREE.Vector2(1, 1) },
      uGlow: { value: glow },
    },
  })

  const mesh = new THREE.Mesh(geometry, material)
  mesh.frustumCulled = false

  return {
    mesh,
    glow,
    update(cam, nextDpr, mouseNdcX, mouseNdcY, hover, aspect) {
      material.uniforms.uCam.value = cam
      material.uniforms.uDpr.value = nextDpr
      ;(material.uniforms.uMouse.value as THREE.Vector2).set(mouseNdcX, mouseNdcY)
      material.uniforms.uHover.value = hover
      ;(material.uniforms.uAspect.value as THREE.Vector2).set(aspect, 1)
    },
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}
