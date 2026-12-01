import { useCallback, useEffect, useRef, useState } from 'react'

import { load, save } from '../../lib/storage'
import { drawBackdrop, drawMessage, readPalette, setupCanvas, type Palette } from '../../lib/games'
import { Button } from '../Button'

const COLS = 24
const ROWS = 16
const CELL = 20
const W = COLS * CELL
const H = ROWS * CELL
const TICK = 110
const BEST_KEY = 'phosphor.snake.best'

type Point = { x: number; y: number }
type Dir = 'up' | 'down' | 'left' | 'right'

const VECTORS: Record<Dir, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
}

const KEY_DIRS: Record<string, Dir> = {
  arrowup: 'up',
  w: 'up',
  arrowdown: 'down',
  s: 'down',
  arrowleft: 'left',
  a: 'left',
  arrowright: 'right',
  d: 'right',
}

type Game = {
  body: Point[]
  dir: Point
  next: Point
  food: Point
  score: number
  started: boolean
  dead: boolean
  paused: boolean
  saved: boolean
}

const initial = (): Game => ({
  body: [
    { x: 8, y: 8 },
    { x: 7, y: 8 },
    { x: 6, y: 8 },
  ],
  dir: VECTORS.right,
  next: VECTORS.right,
  food: { x: 15, y: 8 },
  score: 0,
  started: false,
  dead: false,
  paused: false,
  saved: false,
})

function freeFood(body: Point[]): Point {
  const free: Point[] = []
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (!body.some((p) => p.x === x && p.y === y)) free.push({ x, y })
    }
  }
  return free.length ? free[Math.floor(Math.random() * free.length)] : { x: 0, y: 0 }
}

function step(game: Game) {
  if (!game.started || game.dead || game.paused) return
  game.dir = game.next
  const head = { x: game.body[0].x + game.dir.x, y: game.body[0].y + game.dir.y }
  const eating = head.x === game.food.x && head.y === game.food.y
  // The tail moves away on a normal step, so it is not an obstacle then.
  const occupied = eating ? game.body : game.body.slice(0, -1)
  if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS || occupied.some((p) => p.x === head.x && p.y === head.y)) {
    game.dead = true
    return
  }
  game.body = [head, ...(eating ? game.body : game.body.slice(0, -1))]
  if (eating) {
    game.score += 1
    game.food = freeFood(game.body)
  }
}

export function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gameRef = useRef<Game>(initial())
  const paletteRef = useRef<Palette | null>(null)
  const bestRef = useRef(0)
  const [best, setBest] = useState(() => Number(load<number>(BEST_KEY, 0)) || 0)
  const [status, setStatus] = useState({ score: 0, started: false, dead: false, paused: false })
  bestRef.current = best

  const sync = useCallback(() => {
    const game = gameRef.current
    setStatus((prev) =>
      prev.score === game.score && prev.started === game.started && prev.dead === game.dead && prev.paused === game.paused
        ? prev
        : { score: game.score, started: game.started, dead: game.dead, paused: game.paused },
    )
  }, [])

  const reset = useCallback(
    (start: boolean) => {
      const game = initial()
      game.started = start
      gameRef.current = game
      setStatus({ score: 0, started: start, dead: false, paused: false })
    },
    [],
  )

  const toggle = useCallback(() => {
    const game = gameRef.current
    if (game.dead) {
      reset(true)
      return
    }
    if (!game.started) {
      game.started = true
      game.paused = false
    } else {
      game.paused = !game.paused
    }
    sync()
  }, [reset, sync])

  const move = useCallback(
    (dir: Dir) => {
      if (gameRef.current.dead) reset(true)
      const game = gameRef.current
      game.started = true
      game.paused = false
      const v = VECTORS[dir]
      if (game.next.x + v.x !== 0 || game.next.y + v.y !== 0) game.next = v
      sync()
    },
    [reset, sync],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Tab') return
      const key = e.key.toLowerCase()
      const dir = KEY_DIRS[key]
      // Space belongs to a focused button; arrows still steer the game.
      const onControl =
        (e.target as HTMLElement | null)?.closest?.('button, a, input, textarea, select, [contenteditable="true"]') != null
      if (dir) {
        e.preventDefault()
        move(dir)
      } else if (key === ' ' && !onControl) {
        e.preventDefault()
        toggle()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [move, toggle])

  useEffect(() => {
    // The cabinet is the point; don't leave focus on the close button, where
    // Space would close the arcade instead of starting the game.
    const id = window.setTimeout(() => canvasRef.current?.focus({ preventScroll: true }), 0)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = setupCanvas(canvas, W, H)
    if (!ctx) return
    paletteRef.current = readPalette()

    let raf = 0
    let last = performance.now()
    let acc = 0
    let signature = ''

    const draw = (now: number) => {
      const p = paletteRef.current
      if (!p) return
      const game = gameRef.current
      drawBackdrop(ctx, W, H, p, CELL)

      // Food: a small blinking block, inset so it reads as a pick-up.
      ctx.save()
      ctx.globalAlpha = 0.55 + 0.45 * Math.sin(now / 150)
      ctx.fillStyle = p.ph
      ctx.shadowColor = p.ph
      ctx.shadowBlur = 12
      ctx.fillRect(game.food.x * CELL + 5, game.food.y * CELL + 5, CELL - 10, CELL - 10)
      ctx.restore()

      // Body: a solid head, dimmer segments, all with a little phosphor glow.
      game.body.forEach((segment, i) => {
        ctx.save()
        ctx.fillStyle = i === 0 ? p.ph : p.dim
        ctx.shadowColor = p.ph
        ctx.shadowBlur = i === 0 ? 14 : 3
        const inset = i === 0 ? 2 : 3
        ctx.fillRect(segment.x * CELL + inset, segment.y * CELL + inset, CELL - inset * 2, CELL - inset * 2)
        ctx.restore()
      })

      if (!game.started) drawMessage(ctx, W, H, p, 'SNAKE', 'SPACE OR AN ARROW TO START')
      else if (game.paused) drawMessage(ctx, W, H, p, 'PAUSED', 'SPACE TO RESUME')
      else if (game.dead) drawMessage(ctx, W, H, p, 'GAME OVER', `SCORE ${game.score} / BEST ${bestRef.current}`)
    }

    const frame = (now: number) => {
      const dt = Math.min(now - last, 120)
      last = now
      const game = gameRef.current
      if (game.started && !game.dead && !game.paused) {
        acc += dt
        while (acc >= TICK) {
          step(game)
          acc -= TICK
          if (game.dead) break
        }
      } else {
        acc = 0
      }

      if (game.dead && !game.saved) {
        game.saved = true
        setBest((current) => {
          const next = Math.max(current, game.score)
          if (next > current) save(BEST_KEY, next)
          return next
        })
      }

      const nextSignature = `${game.score}|${game.started}|${game.dead}|${game.paused}`
      if (nextSignature !== signature) {
        signature = nextSignature
        sync()
      }
      draw(now)
      raf = requestAnimationFrame(frame)
    }

    // Draw the ready board before the first frame: a hidden tab pauses rAF,
    // and an empty canvas behind the modal reads as a broken cabinet.
    draw(performance.now())
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [sync])

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-body">
        <span aria-live="polite">
          SCORE {String(status.score).padStart(3, '0')}{' '}
          <span className="text-ph-dim">/ BEST {String(best).padStart(3, '0')}</span>
        </span>
        <span className="text-ph-dim">
          {status.dead ? 'GAME OVER' : status.paused ? 'PAUSED' : status.started ? 'RUNNING' : 'READY'}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        tabIndex={0}
        data-autofocus=""
        role="img"
        aria-label={`Snake. Score ${status.score}. ${
          status.dead ? 'Game over, press space to restart.' : status.started ? 'Playing.' : 'Ready to start.'
        } Use arrow keys or W A S D.`}
        className="game-canvas focus-ring"
      />

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="game-pad" role="group" aria-label="Movement controls">
          <button type="button" onClick={() => move('up')} aria-label="Move up" className="game-key game-key-up">
            {'↑'}
          </button>
          <button type="button" onClick={() => move('left')} aria-label="Move left" className="game-key game-key-left">
            {'←'}
          </button>
          <button type="button" onClick={() => move('down')} aria-label="Move down" className="game-key game-key-down">
            {'↓'}
          </button>
          <button type="button" onClick={() => move('right')} aria-label="Move right" className="game-key game-key-right">
            {'→'}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="line" onClick={toggle}>
            {status.dead ? 'RESTART' : status.started ? (status.paused ? 'RESUME' : 'PAUSE') : 'START'}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => reset(false)}>
            RESET
          </Button>
        </div>
      </div>
    </div>
  )
}
