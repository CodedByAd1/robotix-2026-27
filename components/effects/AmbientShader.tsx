'use client'

import { useEffect, useRef, useState } from 'react'

const VERTEX = `
attribute vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }
`

const FRAGMENT = `
precision mediump float;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uHover;
uniform float uTime;
uniform float uScroll;
uniform float uDpr;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 px = gl_FragCoord.xy / uDpr;
  vec2 uv = gl_FragCoord.xy / uResolution;
  float cell = 64.0;

  vec2 g = px + vec2(0.0, uScroll * 0.12 - uTime * 3.0);
  vec2 gv = mod(g, cell);
  vec2 id = floor(g / cell);

  float grid = clamp(step(gv.x, 1.0) + step(gv.y, 1.0), 0.0, 1.0);

  vec2 major = mod(g, cell * 4.0);
  vec2 dm = min(major, cell * 4.0 - major);
  float cross = clamp(step(dm.x, 0.75) * step(dm.y, 7.0) + step(dm.y, 0.75) * step(dm.x, 7.0), 0.0, 1.0);

  float h = hash(id);
  float sq = abs(sdRoundBox(gv - cell * 0.5, vec2(cell * 0.3), 9.0));
  float squircle = (1.0 - smoothstep(0.0, 1.0, sq)) * step(0.94, h);

  // Radial falloff peaking right at the cursor tip and decaying with distance
  float dist = length(px - uMouse);
  float outer = exp(-(dist * dist) / (2.0 * 210.0 * 210.0));
  float core = exp(-(dist * dist) / (2.0 * 72.0 * 72.0));
  float radial = (outer * 0.65 + core * 0.55) * uHover;

  vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
  float pool = exp(-length((uv - vec2(0.82, 0.18)) * aspect) * 3.2);

  vec3 base = vec3(0.0196);
  vec3 orange = vec3(1.0, 0.353, 0.122);

  // Faint base grid that intensifies radially under cursor hover
  float baseGrid = grid * 0.024 + cross * 0.065 + squircle * 0.035;
  float hoverGrid = grid * 0.16 + cross * 0.32 + squircle * 0.22;

  vec3 col = base + vec3(baseGrid) + vec3(hoverGrid) * radial;
  col += orange * (outer * uHover * 0.045 + pool * 0.028);
  col += orange * (grid * 0.28 + cross * 0.55 + squircle * 0.4) * radial;

  float n = hash(px + fract(uTime) * 91.7);
  col += (n - 0.5) * 0.02;
  col *= 1.0 - smoothstep(0.45, 1.25, length(uv - 0.5)) * 0.5;

  gl_FragColor = vec4(col, 1.0);
}
`

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

export function AmbientShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!gl) {
      queueMicrotask(() => setFailed(true))
      return
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
    const program = gl.createProgram()
    if (!vs || !fs || !program) {
      queueMicrotask(() => setFailed(true))
      return
    }
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      queueMicrotask(() => setFailed(true))
      return
    }
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'aPosition')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const uResolution = gl.getUniformLocation(program, 'uResolution')
    const uMouse = gl.getUniformLocation(program, 'uMouse')
    const uHover = gl.getUniformLocation(program, 'uHover')
    const uTime = gl.getUniformLocation(program, 'uTime')
    const uScroll = gl.getUniformLocation(program, 'uScroll')
    const uDpr = gl.getUniformLocation(program, 'uDpr')

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const mouse = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 }
    const smooth = { ...mouse }
    let hoverTarget = 0
    let hoverCurrent = 0

    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uResolution, canvas.width, canvas.height)
      gl.uniform1f(uDpr, dpr)
      if (reduced) draw(0)
    }

    const draw = (time: number) => {
      smooth.x += (mouse.x - smooth.x) * 0.24
      smooth.y += (mouse.y - smooth.y) * 0.24
      hoverCurrent += (hoverTarget - hoverCurrent) * 0.14
      gl.uniform2f(uMouse, smooth.x, window.innerHeight - smooth.y)
      gl.uniform1f(uHover, hoverCurrent)
      gl.uniform1f(uTime, reduced ? 0 : time / 1000)
      gl.uniform1f(uScroll, window.scrollY)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    let frame = 0
    const loop = (time: number) => {
      frame = requestAnimationFrame(loop)
      if (document.hidden) return
      draw(time)
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') hoverTarget = 1
      mouse.x = event.clientX
      mouse.y = event.clientY
      if (reduced) draw(0)
    }

    const onLeave = () => {
      hoverTarget = 0
      if (reduced) draw(0)
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    if (!reduced) frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      {failed ? (
        <div className="absolute inset-0 bg-background tech-grid" />
      ) : (
        <canvas ref={canvasRef} className="block size-full" />
      )}
    </div>
  )
}
