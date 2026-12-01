import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

import { person, prompt } from '../content'
import { ARTS } from '../lib/ascii'
import { asset } from '../lib/assets'
import { BOOT_UI, ZOOM_MS } from '../lib/crtTiming'
import { readPalette } from '../lib/palette'
import { LOGO_PATTERN } from './Logo'

const MODEL_HEIGHT = 3
const FOV = 32
const SCREEN_W = 1024

// Screen boot timing, in seconds from the model's first frame. The intro starts
// its camera push at BOOT_MS (lib/crtTiming), with the UI already up.
const BOOT_BLACK = 0.16
const BOOT_LINE = 0.5
const BOOT_EXPAND = 0.84

type Props = {
  phase: 'boot' | 'zoom'
  /** Reduced motion: draw the finished screen, no boot or camera move. */
  staticMode?: boolean
  onReady: () => void
  onError: () => void
}

type ScreenSurface = {
  texture: THREE.CanvasTexture
  draw: (now: number, bootAt: number, staticMode: boolean, compact: boolean) => void
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const smoothstep = (from: number, to: number, value: number) => {
  const t = clamp01((value - from) / (to - from || 1))
  return t * t * (3 - 2 * t)
}
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3)
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * The portfolio on the model's glass. Everything is drawn into one canvas:
 * a CRT power-on, a short BIOS, then the identity, terminal art and prompt.
 * The shader in the screen material adds the gentle tube bulge, the edge
 * split and the stronger warp as the camera pushes through it.
 */
function makeScreen(aspect: number, uv: { x: number; y: number; w: number; h: number }): ScreenSurface {
  const colors = readPalette()
  // The model's screen UVs only cover part of the texture. Rasterise into
  // exactly that rectangle so the bezel and every line meet the real glass.
  const canvasW = SCREEN_W
  const canvasH = Math.round(canvasW / aspect)
  const viewX = uv.x * canvasW
  const viewY = uv.y * canvasH
  const W = Math.max(1, uv.w * canvasW)
  const H = Math.max(1, uv.h * canvasH)
  const canvas = document.createElement('canvas')
  canvas.width = canvasW
  canvas.height = canvasH
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas unavailable')

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.flipY = true
  texture.minFilter = THREE.LinearFilter
  texture.magFilter = THREE.LinearFilter

  const font = (size: number) => `${size}px VT323, ui-monospace, monospace`

  const drawScreenBackdrop = () => {
    const bg = ctx.createRadialGradient(W / 2, H * 0.42, H * 0.04, W / 2, H * 0.52, H * 0.86)
    bg.addColorStop(0, colors.glass2)
    bg.addColorStop(0.62, colors.glass)
    bg.addColorStop(1, '#010100')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)
  }

  const drawPowerOn = (t: number) => {
    ctx.fillStyle = '#020100'
    ctx.fillRect(0, 0, W, H)
    if (t < BOOT_BLACK) return

    const lineP = clamp01((t - BOOT_BLACK) / (BOOT_LINE - BOOT_BLACK))
    const expandP = clamp01((t - BOOT_LINE) / (BOOT_EXPAND - BOOT_LINE))
    const lineW = W * (0.03 + 0.97 * easeOut(lineP))
    const lineH = 2 + 4 * easeOut(lineP)

    ctx.save()
    ctx.shadowColor = colors.ph
    ctx.shadowBlur = 26
    if (expandP > 0) {
      const h = Math.max(lineH, H * easeInOut(expandP))
      const sheet = ctx.createLinearGradient(0, H / 2 - h / 2, 0, H / 2 + h / 2)
      sheet.addColorStop(0, 'rgba(255, 248, 226, 0)')
      sheet.addColorStop(0.18, 'rgba(255, 248, 226, 0.36)')
      sheet.addColorStop(0.5, 'rgba(255, 252, 240, 0.94)')
      sheet.addColorStop(0.82, 'rgba(255, 248, 226, 0.36)')
      sheet.addColorStop(1, 'rgba(255, 248, 226, 0)')
      ctx.fillStyle = sheet
      ctx.fillRect((W - lineW) / 2, H / 2 - h / 2, lineW, h)
    } else {
      ctx.fillStyle = '#fff8e2'
      ctx.fillRect((W - lineW) / 2, H / 2 - lineH / 2, lineW, lineH)
    }
    ctx.restore()

    const flash = easeOut(expandP) * 0.5
    if (flash > 0) {
      ctx.fillStyle = `rgba(255, 250, 235, ${flash})`
      ctx.fillRect(0, 0, W, H)
    }
  }

  // The raster already fills the glass's UV rectangle; these margins keep the
  // copy clear of the drawn bezel.
  const safeX = W * 0.075
  const safeTop = H * 0.1
  const safeBottom = H * 0.9

  const drawBios = (age: number, alpha: number) => {
    const lines = [
      'PHOSPHOR BIOS 1.04',
      'MEMORY CHECK ..... 640K OK',
      'TUBE WARM ........ OK',
      'SIGNAL ........... LOCKED',
      `LOADING ${person.domain}`,
    ]
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    lines.forEach((line, i) => {
      const at = 0.08 + i * 0.15
      if (age < at) return
      const full = line.length
      const typed = Math.min(full, Math.max(1, Math.floor((age - at) / 0.018)))
      ctx.font = font(i === 0 ? 32 : 27)
      ctx.fillStyle = i === 0 ? colors.ph : colors.dim
      ctx.shadowColor = colors.ph
      ctx.shadowBlur = i === 0 ? 10 : 5
      ctx.fillText(line.slice(0, typed), safeX, safeTop + 50 + i * 48)
    })
    ctx.shadowBlur = 0
    if (Math.floor(age / 0.42) % 2 === 0 && age > 0.1) {
      ctx.fillStyle = colors.ph
      ctx.fillRect(safeX, safeTop + 50 + 5 * 48 - 24, 15, 22)
    }
    ctx.restore()
  }

  const drawUi = (alpha: number, now: number, staticMode: boolean, compact: boolean) => {
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.textBaseline = 'alphabetic'

    // On phones the glass fills the viewport, so the tiny raster needs a
    // larger status and prompt. Desktop keeps its original sizes.
    const statusSize = compact ? 26 : 20
    const promptSize = compact ? 32 : 26
    const statusBaseline = safeTop + (compact ? 14 : 8)

    // Status line, the same one the rest of the site wears.
    ctx.textAlign = 'left'
    ctx.font = font(statusSize)
    ctx.fillStyle = colors.dim
    ctx.fillText('PHOSPHOR OS 1.04', safeX, statusBaseline)
    ctx.textAlign = 'right'
    ctx.fillStyle = colors.ph
    ctx.shadowColor = colors.ph
    ctx.shadowBlur = 8
    ctx.fillText('\u25cf LIVE', W - safeX, statusBaseline)
    ctx.shadowBlur = 0

    // Mark and identity, centred as one block.
    const cell = 7
    const logoSize = LOGO_PATTERN.length * cell
    const gap = 22
    const nameSize = 46
    const roleSize = 19
    ctx.font = font(nameSize)
    const nameW = ctx.measureText(person.name).width
    ctx.font = font(roleSize)
    const roleW = ctx.measureText(person.role).width
    const blockW = logoSize + gap + Math.max(nameW, roleW)
    const startX = Math.round((W - blockW) / 2)
    const startY = safeTop + 64

    ctx.fillStyle = colors.ph
    ctx.shadowColor = colors.ph
    ctx.shadowBlur = 9
    for (let y = 0; y < LOGO_PATTERN.length; y++) {
      const row = LOGO_PATTERN[y]
      for (let x = 0; x < row.length; x++) {
        if (row[x] === '#') {
          ctx.fillRect(startX + x * cell, startY + y * cell, cell * 0.98, cell * 0.98)
        }
      }
    }
    ctx.shadowBlur = 0
    ctx.textAlign = 'left'
    ctx.fillStyle = colors.ph
    ctx.font = font(nameSize)
    ctx.fillText(person.name, startX + logoSize + gap, startY + 36)
    ctx.fillStyle = colors.dim
    ctx.font = font(roleSize)
    ctx.fillText(person.role, startX + logoSize + gap, startY + 66)

    // The terminal art, centred.
    const art = ARTS.terminal.rows
    const artSize = compact ? 12 : 14
    ctx.font = font(artSize)
    const charW = ctx.measureText('M').width
    const columns = Math.max(...art.map((row) => row.length))
    const artX = Math.round((W - columns * charW) / 2)
    const artY = safeTop + 179
    ctx.fillStyle = colors.ph
    ctx.shadowColor = colors.ph
    ctx.shadowBlur = 6
    for (let i = 0; i < art.length; i++) {
      const row = art[i]
      const y = artY + i * artSize
      let x = artX
      for (const part of row.split(/(#+)/)) {
        if (!part) continue
        if (part[0] === '#') {
          ctx.fillRect(x, y - artSize * 0.78, charW * part.length, artSize * 0.78)
        } else {
          ctx.fillText(part, x, y)
        }
        x += charW * part.length
      }
    }
    ctx.shadowBlur = 0

    // Prompt at the foot of the glass.
    const promptY = safeBottom - 10
    ctx.font = font(promptSize)
    const label = `${prompt.label} \u203a`
    ctx.fillStyle = colors.dim
    ctx.textAlign = 'left'
    ctx.fillText(label, safeX, promptY)
    const labelW = ctx.measureText(label).width
    ctx.fillStyle = colors.ph
    ctx.fillText(prompt.placeholder, safeX + labelW + 14, promptY)
    if (!staticMode && Math.floor(now / 520) % 2 === 0) {
      const promptW = ctx.measureText(prompt.placeholder).width
      const cursorH = Math.round(promptSize * 0.9)
      ctx.fillRect(safeX + labelW + 14 + promptW + 10, promptY - cursorH, 14, cursorH - 2)
    }

    ctx.restore()
  }

  const drawGlass = () => {
    ctx.fillStyle = 'rgba(0,0,0,0.17)'
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1.4)

    const glare = ctx.createLinearGradient(0, 0, W, H)
    glare.addColorStop(0, 'rgba(255,255,255,0.08)')
    glare.addColorStop(0.3, 'rgba(255,255,255,0.015)')
    glare.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = glare
    ctx.fillRect(0, 0, W, H)

    const vignette = ctx.createRadialGradient(W / 2, H / 2, H * 0.24, W / 2, H / 2, H * 0.78)
    vignette.addColorStop(0, 'rgba(0,0,0,0)')
    vignette.addColorStop(1, 'rgba(0,0,0,0.55)')
    ctx.fillStyle = vignette
    ctx.fillRect(0, 0, W, H)
  }

  const roundedPath = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.moveTo(x + r, y)
    ctx.arcTo(x + w, y, x + w, y + h, r)
    ctx.arcTo(x + w, y + h, x, y + h, r)
    ctx.arcTo(x, y + h, x, y, r)
    ctx.arcTo(x, y, x + w, y, r)
    ctx.closePath()
  }

  // A physical-looking inner frame around the glass: the corners are masked
  // to black, then a dark bezel band and a warm inner edge sit just outside
  // the safe content area.
  const drawBezel = () => {
    const insetX = W * 0.035
    const insetY = H * 0.035
    const band = W * 0.024
    const radius = W * 0.05
    const x = insetX
    const y = insetY
    const w = W - insetX * 2
    const h = H - insetY * 2

    // Mask the rounded-off corners so the glass never looks like a flat sheet.
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, W, H)
    roundedPath(x, y, w, h, radius)
    ctx.fillStyle = '#020100'
    ctx.fill('evenodd')
    ctx.restore()

    ctx.save()
    // Dark bezel band.
    ctx.beginPath()
    roundedPath(x + band / 2, y + band / 2, w - band, h - band, Math.max(0, radius - band / 2))
    ctx.lineWidth = band
    ctx.strokeStyle = '#070403'
    ctx.stroke()

    // Warm inner rim, the part that catches the tube's light.
    ctx.beginPath()
    roundedPath(x + band, y + band, w - band * 2, h - band * 2, Math.max(0, radius - band))
    ctx.lineWidth = 3
    ctx.strokeStyle = 'rgba(255, 174, 88, 0.5)'
    ctx.stroke()

    // Faint outer highlight, so the frame reads against the glass.
    ctx.beginPath()
    roundedPath(x, y, w, h, radius)
    ctx.lineWidth = 2
    ctx.strokeStyle = 'rgba(255, 238, 214, 0.14)'
    ctx.stroke()
    ctx.restore()
  }

  const draw = (now: number, bootAt: number, staticMode: boolean, compact: boolean) => {
    const t = staticMode ? 99 : (now - bootAt) / 1000
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.fillStyle = '#020100'
    ctx.fillRect(0, 0, canvasW, canvasH)
    ctx.save()
    ctx.translate(viewX, viewY)

    if (!staticMode && t < BOOT_EXPAND) {
      drawPowerOn(t)
      drawBezel()
    } else {
      drawScreenBackdrop()

      const biosAlpha = staticMode ? 0 : 1 - smoothstep(BOOT_UI - 0.34, BOOT_UI - 0.02, t)
      if (biosAlpha > 0) drawBios(t - BOOT_EXPAND, biosAlpha)

      const uiAlpha = staticMode ? 1 : smoothstep(BOOT_UI - 0.16, BOOT_UI + 0.22, t)
      if (uiAlpha > 0) drawUi(uiAlpha, now, staticMode, compact)

      drawGlass()
      drawBezel()
    }

    ctx.restore()
    texture.needsUpdate = true
  }

  return { texture, draw }
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uWarp;
  uniform float uGlass;
  uniform float uAspect;
  varying vec2 vUv;

  void main() {
    vec2 c = vUv - 0.5;
    c.x *= uAspect;
    float r2 = dot(c, c);

    // Smooth tube bulge. The distortion only ever samples inward, so the
    // edges cannot fold, clamp, or bunch up like crumpled paper. uWarp
    // deepens it as the camera pushes through the glass.
    c *= 1.0 - (0.05 + 0.09 * uWarp) * uGlass * r2;
    c.x /= uAspect;

    vec2 uv = clamp(c + 0.5, vec2(0.002), vec2(0.998));
    vec3 col = texture2D(uMap, uv).rgb;

    // A little phosphor split, stronger toward the edge and during the push.
    float ca = (0.0007 + 0.0035 * uWarp) * uGlass * r2;
    col.r = texture2D(uMap, clamp(uv + vec2(ca, 0.0), vec2(0.002), vec2(0.998))).r;
    col.b = texture2D(uMap, clamp(uv - vec2(ca, 0.0), vec2(0.002), vec2(0.998))).b;

    float edge =
      smoothstep(0.0, 0.028, uv.x) * smoothstep(1.0, 0.972, uv.x) *
      smoothstep(0.0, 0.04, uv.y) * smoothstep(1.0, 0.96, uv.y);
    col *= 0.34 + 0.66 * edge;

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

/**
 * The real CRT. It loads the optimised glTF, finds the TVScreen surface, puts
 * the portfolio on it, and pushes the camera through that glass when the intro
 * enters its zoom phase. There is no CSS television behind this: if the model
 * cannot load, CrtIntro finishes straight to the site.
 */
export function CrtModel({ phase, staticMode = false, onReady, onError }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const phaseRef = useRef(phase)
  phaseRef.current = phase
  const readyRef = useRef(onReady)
  readyRef.current = onReady
  const errorRef = useRef(onError)
  errorRef.current = onError

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let disposed = false
    let raf = 0
    let renderer: THREE.WebGLRenderer

    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      errorRef.current()
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    renderer.setClearAlpha(0)

    const colors = readPalette()
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 100)
    const ambient = new THREE.AmbientLight(0xffe7d4, 0.78)
    const key = new THREE.DirectionalLight(0xffd9b4, 3.8)
    key.position.set(3.5, 5.5, 5.5)
    const fill = new THREE.DirectionalLight(0xffa45e, 1.15)
    fill.position.set(-4, 1.5, 3.5)
    const rim = new THREE.PointLight(new THREE.Color(colors.ph), 2.6, 12, 2)
    rim.position.set(-1.5, 2.4, -2.2)
    scene.add(ambient, key, fill, rim)

    let root: THREE.Group | null = null
    let surface: ScreenSurface | null = null
    let screenUniforms: { uWarp: { value: number }; uGlass: { value: number } } | null = null
    let bootAt = 0
    let booted = false
    let zoomAt: number | null = null
    let baseY = 0
    let lastScreen = 0
    const startCam = new THREE.Vector3(1, 1, 8)
    const endCam = new THREE.Vector3(0, 0, 4)
    let modelSize = new THREE.Vector3(3, 3, 2)
    let screenSize = new THREE.Vector3(3, 2.3, 0)

    // One predicate owns the close-up framing, the compact screen copy and
    // the warp disable, so a close-up can never show the zoom warp.
    const coarse = window.matchMedia('(pointer: coarse)')
    const isPhone = () => coarse.matches || Math.min(window.innerWidth, window.innerHeight) <= 500
    const isCloseUp = () => isPhone() || camera.aspect < 0.8

    const resize = () => {
      const parent = canvas.parentElement
      const w = Math.max(1, parent?.clientWidth || window.innerWidth)
      const h = Math.max(1, parent?.clientHeight || window.innerHeight)
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      if (!root) return
      const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
      const endD = Math.max(screenSize.y / 2 / tan, screenSize.x / 2 / (tan * camera.aspect)) * 1.02
      endCam.set(0, 0, endD)
      const closeUp = isCloseUp()
      if (closeUp) {
        // Phones: open on the glass itself so the bezel, status and prompt are
        // legible. Desktop keeps the full-television framing below.
        startCam.set(0.03, 0.015, 1).normalize().multiplyScalar(endD * 1.08)
      } else {
        const startD = Math.max((modelSize.y / 2 + 0.3) / tan, (modelSize.x / 2 + 0.2) / (tan * camera.aspect)) * 1.16
        startCam.set(0.24, 0.13, 1).normalize().multiplyScalar(startD)
      }
      // Follow the current framing through resizes and rotation.
      if (screenUniforms) screenUniforms.uGlass.value = closeUp ? 0 : 1
      if (zoomAt === null) {
        camera.position.copy(startCam)
        camera.lookAt(0, 0, 0)
      }
    }
    const observer = new ResizeObserver(resize)
    if (canvas.parentElement) observer.observe(canvas.parentElement)
    resize()

    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
    const frame = (now: number) => {
      if (disposed) return
      if (!booted) {
        // Start the power-on on the first frame the page actually paints: a tab
        // opened in the background still gets the whole boot when it is shown.
        booted = true
        bootAt = now
      }
      if (!staticMode && phaseRef.current === 'zoom' && zoomAt === null) zoomAt = now
      if (zoomAt !== null) {
        const t = Math.min(1, (now - zoomAt) / ZOOM_MS)
        camera.position.lerpVectors(startCam, endCam, ease(t))
      } else {
        camera.position.copy(startCam)
        if (root) root.position.y = baseY + Math.sin(now * 0.00055) * 0.02
      }
      camera.lookAt(0, 0, 0)

      if (screenUniforms) {
        screenUniforms.uWarp.value =
          zoomAt === null ? 0 : ease(Math.min(1, (now - zoomAt) / ZOOM_MS))
      }

      if (surface) {
        const age = (now - bootAt) / 1000
        const interval = !staticMode && age < 1.3 ? 70 : 220
        if (now - lastScreen > interval) {
          // The compact copy follows the live framing, so rotating a phone into
          // or out of the close-up rebuilds the status and prompt at the right size.
          surface.draw(now, bootAt, staticMode, isCloseUp())
          lastScreen = now
        }
      }

      renderer.render(scene, camera)
      raf = requestAnimationFrame(frame)
    }

    const loader = new GLTFLoader()
    loader.load(
      asset('models/crt-tv.glb'),
      (gltf) => {
        if (disposed) return
        try {
          const model = gltf.scene
          model.updateMatrixWorld(true)

          const found: THREE.Mesh[] = []
          model.traverse((obj) => {
            const mesh = obj as THREE.Mesh
            if (!mesh.isMesh) return
            const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
            if (materials.some((material) => material?.name === 'TVScreen')) found.push(mesh)
          })
          const screen = found[0]
          if (!screen) throw new Error('The CRT model has no screen surface')
          screen.updateWorldMatrix(true, false)

          // The glass only uses the middle band of the texture; read that UV
          // rectangle from the mesh instead of guessing where the edges are.
          const uvAttr = screen.geometry.getAttribute('uv')
          let uvMinX = 1
          let uvMinY = 1
          let uvMaxX = 0
          let uvMaxY = 0
          if (uvAttr) {
            for (let i = 0; i < uvAttr.count; i++) {
              const u = uvAttr.getX(i)
              const v = uvAttr.getY(i)
              uvMinX = Math.min(uvMinX, u)
              uvMinY = Math.min(uvMinY, v)
              uvMaxX = Math.max(uvMaxX, u)
              uvMaxY = Math.max(uvMaxY, v)
            }
          }
          const uvRect =
            uvAttr && uvMaxX > uvMinX && uvMaxY > uvMinY
              ? { x: uvMinX, y: uvMinY, w: uvMaxX - uvMinX, h: uvMaxY - uvMinY }
              : { x: 0, y: 0, w: 1, h: 1 }

          const box = new THREE.Box3().setFromObject(model)
          const screenBox = new THREE.Box3().setFromObject(screen)
          const modelCenter = box.getCenter(new THREE.Vector3())
          const screenCenter = screenBox.getCenter(new THREE.Vector3())
          const outward = screenCenter.clone().sub(modelCenter)
          outward.y = 0
          if (outward.lengthSq() < 1e-6) outward.set(0, 0, 1)
          outward.normalize()
          const orientation = new THREE.Quaternion().setFromUnitVectors(outward, new THREE.Vector3(0, 0, 1))

          const wrapper = new THREE.Group()
          wrapper.add(model)
          wrapper.quaternion.copy(orientation)
          wrapper.updateMatrixWorld(true)

          const orientedSize = new THREE.Box3().setFromObject(wrapper).getSize(new THREE.Vector3())
          const orientedCenter = new THREE.Box3().setFromObject(screen).getCenter(new THREE.Vector3())
          const scale = MODEL_HEIGHT / orientedSize.y
          wrapper.scale.setScalar(scale)
          wrapper.position.set(-orientedCenter.x * scale, -orientedCenter.y * scale, -orientedCenter.z * scale)
          wrapper.updateMatrixWorld(true)

          const placedBox = new THREE.Box3().setFromObject(wrapper)
          const placedScreen = new THREE.Box3().setFromObject(screen)
          modelSize = placedBox.getSize(new THREE.Vector3())
          screenSize = placedScreen.getSize(new THREE.Vector3())
          baseY = wrapper.position.y
          root = wrapper
          scene.add(wrapper)

          const shadowCanvas = document.createElement('canvas')
          shadowCanvas.width = 256
          shadowCanvas.height = 128
          const sctx = shadowCanvas.getContext('2d')
          if (sctx) {
            const g = sctx.createRadialGradient(128, 64, 4, 128, 64, 120)
            g.addColorStop(0, 'rgba(0,0,0,0.85)')
            g.addColorStop(0.55, 'rgba(0,0,0,0.45)')
            g.addColorStop(1, 'rgba(0,0,0,0)')
            sctx.fillStyle = g
            sctx.fillRect(0, 0, 256, 128)
          }
          const shadowTexture = new THREE.CanvasTexture(shadowCanvas)
          const shadow = new THREE.Mesh(
            new THREE.PlaneGeometry(modelSize.x * 1.45, modelSize.z * 1.25),
            new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false, opacity: 0.8 }),
          )
          shadow.rotation.x = -Math.PI / 2
          shadow.position.y = placedBox.min.y - 0.015
          shadow.renderOrder = -1
          scene.add(shadow)

          const closeUp = isCloseUp()
          surface = makeScreen(screenSize.x / screenSize.y, uvRect)
          surface.texture.anisotropy = renderer.capabilities.getMaxAnisotropy()

          const materials = Array.isArray(screen.material) ? screen.material : [screen.material]
          const original = materials.find((material) => material.name === 'TVScreen')
          if (!original) throw new Error('The CRT screen material is missing')

          // A custom shader instead of a lit material: the glass is a light
          // source, and the warp needs the screen's own UVs.
          const screenMaterial = new THREE.ShaderMaterial({
            uniforms: {
              uMap: { value: surface.texture },
              uWarp: { value: 0 },
              // A close-up frames the glass directly, so its zoom stays clean;
              // the desktop framing keeps the CRT glass warp.
              uGlass: { value: closeUp ? 0 : 1 },
              uAspect: { value: screenSize.x / screenSize.y },
            },
            vertexShader: VERTEX_SHADER,
            fragmentShader: FRAGMENT_SHADER,
            side: original.side,
            transparent: false,
            depthWrite: true,
          })
          screen.material = Array.isArray(screen.material)
            ? screen.material.map((material) => (material.name === 'TVScreen' ? screenMaterial : material))
            : screenMaterial
          screenUniforms = screenMaterial.uniforms as unknown as {
            uWarp: { value: number }
            uGlass: { value: number }
          }

          // A little phosphor spill so the bezel reads as lit by the tube.
          const screenLight = new THREE.PointLight(new THREE.Color(colors.ph), 0.7, 2.6, 2)
          screenLight.position.copy(placedScreen.getCenter(new THREE.Vector3()))
          screenLight.position.z += 0.16
          scene.add(screenLight)

          // The screen stays dark until the first painted frame sets bootAt;
          // drawing the finished screen into a hidden tab would waste it.
          surface.draw(0, 0, staticMode, isCloseUp())
          resize()
          camera.position.copy(startCam)
          camera.lookAt(0, 0, 0)
          // Paint one frame before announcing readiness, so the canvas fade-in
          // never reveals an empty tube. Waiting for the rAF loop instead would
          // strand the intro in a background tab, where rAF never runs.
          renderer.render(scene, camera)
          readyRef.current()
        } catch {
          errorRef.current()
        }
      },
      undefined,
      () => {
        if (!disposed) errorRef.current()
      },
    )

    raf = requestAnimationFrame(frame)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      observer.disconnect()
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh
        if (!mesh.isMesh) return
        mesh.geometry?.dispose()
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        for (const material of materials) {
          if (!material) continue
          const m = material as THREE.MeshStandardMaterial
          m.map?.dispose()
          m.emissiveMap?.dispose()
          m.normalMap?.dispose()
          m.aoMap?.dispose()
          material.dispose()
        }
      })
      surface?.texture.dispose()
      renderer.dispose()
    }
  }, [staticMode])

  return (
    <div className="crt-model" aria-hidden="true">
      <canvas ref={canvasRef} className="crt-model-canvas" />
    </div>
  )
}
