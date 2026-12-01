// Shared canvas plumbing for the arcade cabinets. The games are drawn at a
// fixed internal size and stretched by CSS, so they stay crisp and cheap.

import { readPalette } from './palette'
import type { ThemeColors } from './palette'

// The cabinets only need the phosphor and the glass; the 3D screen reads the
// same helper (and two more shades), so there is one source for both.
export type Palette = Pick<ThemeColors, 'ph' | 'dim' | 'faint' | 'glass' | 'ink'>

export { readPalette }

/** Size the backing store for the device pixel ratio and return a scaled 2D context. */
export function setupCanvas(canvas: HTMLCanvasElement, width: number, height: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  return ctx
}

export function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  palette: Palette,
  grid = 24,
) {
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = palette.glass
  ctx.fillRect(0, 0, width, height)

  ctx.strokeStyle = palette.faint
  ctx.globalAlpha = 0.16
  ctx.lineWidth = 1
  for (let x = grid; x < width; x += grid) {
    ctx.beginPath()
    ctx.moveTo(x + 0.5, 0)
    ctx.lineTo(x + 0.5, height)
    ctx.stroke()
  }
  for (let y = grid; y < height; y += grid) {
    ctx.beginPath()
    ctx.moveTo(0, y + 0.5)
    ctx.lineTo(width, y + 0.5)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  ctx.strokeStyle = palette.faint
  ctx.lineWidth = 2
  ctx.strokeRect(1, 1, width - 2, height - 2)
}

export function drawMessage(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  palette: Palette,
  title: string,
  detail: string,
) {
  ctx.save()
  ctx.fillStyle = 'rgb(0 0 0 / 0.62)'
  ctx.fillRect(0, 0, width, height)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = palette.ph
  ctx.shadowColor = palette.ph
  ctx.shadowBlur = 14
  ctx.font = '30px VT323, monospace'
  ctx.fillText(title, width / 2, height / 2 - 12)
  ctx.shadowBlur = 0
  ctx.fillStyle = palette.dim
  ctx.font = '16px VT323, monospace'
  ctx.fillText(detail, width / 2, height / 2 + 22)
  ctx.restore()
}

export function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}
